"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CONTENT_TAG } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { toAbout, toCategory, toProject } from "@/lib/mappers";
import { deleteSession, getSession } from "@/lib/session";
import { toEmbedUrl, slugify } from "@/lib/video";
import type { About, Block, Category, Project, Social } from "@/lib/types";

// Cada acción verifica la sesión: no se puede llamar sin estar logueada.
async function requireAdmin() {
  const s = await getSession();
  if (!s?.adminId) throw new Error("No autorizado");
}
const done = () => updateTag(CONTENT_TAG); // el sitio público se actualiza al instante
const isUnique = (e: unknown) => (e as { code?: string })?.code === "P2002";

type Result = { ok: true } | { ok: false; error: string };

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}

/* ---------- Proyectos ---------- */

export async function listProjectsAdmin(): Promise<{ projects: Project[]; categories: Category[] }> {
  await requireAdmin();
  const [p, c] = await Promise.all([
    prisma.project.findMany({ orderBy: [{ position: "asc" }, { createdAt: "desc" }] }),
    prisma.category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }] }),
  ]);
  return { projects: p.map(toProject), categories: c.map(toCategory) };
}

export async function getProjectAdmin(id: string): Promise<Project | null> {
  await requireAdmin();
  const p = await prisma.project.findUnique({ where: { id } });
  return p ? toProject(p) : null;
}

export type ProjectInput = Omit<Project, "id" | "created_at" | "position">;

function cleanBlocks(blocks: Block[]): Block[] {
  return (blocks ?? [])
    .filter((b) => (b.type === "image" && b.url?.startsWith("/uploads/")) || (b.type === "video" && !!toEmbedUrl(b.url)))
    .map((b) => ({ id: String(b.id), type: b.type, url: String(b.url).trim() }));
}
const uploadUrl = (u: string | null) => (u && u.startsWith("/uploads/") ? u : null);

export async function saveProject(id: string | null, input: ProjectInput): Promise<Result> {
  await requireAdmin();
  const title = input.title?.trim();
  if (!title) return { ok: false, error: "Poné un título." };
  const data = {
    title,
    slug: slugify(input.slug || title) || "proyecto",
    categoryId: input.category_id || null,
    disciplines: input.disciplines?.trim() ?? "",
    description: input.description ?? "",
    coverUrl: uploadUrl(input.cover_url),
    heroUrl: input.featured ? uploadUrl(input.hero_url) : null,
    blocks: cleanBlocks(input.blocks) as unknown as object,
    published: !!input.published,
    featured: !!input.featured,
  };
  try {
    if (id) await prisma.project.update({ where: { id }, data });
    else await prisma.project.create({ data: { ...data, position: -1 } });
  } catch (e) {
    return { ok: false, error: isUnique(e) ? "Ya existe un proyecto con ese slug." : "No se pudo guardar." };
  }
  done();
  return { ok: true };
}

export async function deleteProject(id: string) {
  await requireAdmin();
  await prisma.project.delete({ where: { id } });
  done();
}

export async function setPublished(id: string, published: boolean) {
  await requireAdmin();
  await prisma.project.update({ where: { id }, data: { published } });
  done();
}

export async function reorderProjects(ids: string[]) {
  await requireAdmin();
  await prisma.$transaction(ids.map((id, i) => prisma.project.update({ where: { id }, data: { position: i } })));
  done();
}

/* ---------- Categorías ---------- */

export async function listCategoriesAdmin(): Promise<Category[]> {
  await requireAdmin();
  const c = await prisma.category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }] });
  return c.map(toCategory);
}

export async function createCategory(name: string): Promise<Result> {
  await requireAdmin();
  const n = name.trim();
  if (!n) return { ok: false, error: "Poné un nombre." };
  try {
    const count = await prisma.category.count();
    await prisma.category.create({ data: { name: n, slug: slugify(n) || "categoria", position: count } });
  } catch (e) {
    return { ok: false, error: isUnique(e) ? "Ya existe una categoría con ese nombre." : "No se pudo crear." };
  }
  done();
  return { ok: true };
}

export async function renameCategory(id: string, name: string): Promise<Result> {
  await requireAdmin();
  const n = name.trim();
  if (!n) return { ok: false, error: "Poné un nombre." };
  try {
    await prisma.category.update({ where: { id }, data: { name: n, slug: slugify(n) || "categoria" } });
  } catch (e) {
    return { ok: false, error: isUnique(e) ? "Ya existe una categoría con ese nombre." : "No se pudo renombrar." };
  }
  done();
  return { ok: true };
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  await prisma.category.delete({ where: { id } });
  done();
}

export async function reorderCategories(ids: string[]) {
  await requireAdmin();
  await prisma.$transaction(ids.map((id, i) => prisma.category.update({ where: { id }, data: { position: i } })));
  done();
}

/* ---------- Home y About ---------- */

export async function getAboutAdmin(): Promise<About> {
  await requireAdmin();
  return toAbout(await prisma.about.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } }));
}

export async function saveAbout(a: About): Promise<Result> {
  await requireAdmin();
  const list = (v: string[]) => (v ?? []).map((s) => s.trim()).filter(Boolean);
  const socials: Social[] = (a.socials ?? [])
    .map((s) => ({ label: s.label.trim(), url: s.url.trim() }))
    .filter((s) => s.label && /^https?:\/\//i.test(s.url));
  const data = {
    intro: a.intro ?? "",
    services: list(a.services),
    clients: list(a.clients),
    images: (a.images ?? []).filter((u) => u.startsWith("/uploads/")),
    email: a.email?.trim() ?? "",
    whatsapp: (a.whatsapp ?? "").replace(/\D/g, ""),
    whatsappMessage: a.whatsapp_message ?? "",
    socials: socials as unknown as object,
    gridColumns: Math.min(5, Math.max(3, Math.round(a.grid_columns) || 4)),
  };
  await prisma.about.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  done();
  return { ok: true };
}
