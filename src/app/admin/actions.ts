"use server";

import bcrypt from "bcryptjs";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CONTENT_TAG } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { toAbout, toCategory, toProject } from "@/lib/mappers";
import { createSession, deleteSession, getSession } from "@/lib/session";
import { ownMedia, getR2Config, clearStorageCache } from "@/lib/storage-config";
import { s3For } from "@/lib/storage";
import { encryptSecret } from "@/lib/crypto";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { cleanRich } from "@/lib/richtext";
import { toEmbedUrl, slugify } from "@/lib/video";
import { SYSTEM_FONTS, isSystemFont, type FontOption } from "@/lib/fonts";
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

/* ---------- Cuenta (email y contraseña del admin) ---------- */

export type AccountState = { ok: boolean; message: string } | null;

export async function changeAccount(_prev: AccountState, form: FormData): Promise<AccountState> {
  const s = await getSession();
  if (!s?.adminId) return { ok: false, message: "La sesión venció. Volvé a entrar." };

  const current = String(form.get("current") ?? "");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const next = String(form.get("next") ?? "");
  const repeat = String(form.get("repeat") ?? "");

  const admin = await prisma.adminUser.findUnique({ where: { id: s.adminId } });
  if (!admin || !(await bcrypt.compare(current, admin.passwordHash))) {
    return { ok: false, message: "La contraseña actual no es correcta." };
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, message: "El email no es válido." };
  if (next) {
    if (next.length < 8) return { ok: false, message: "La contraseña nueva debe tener al menos 8 caracteres." };
    if (next !== repeat) return { ok: false, message: "Las contraseñas nuevas no coinciden." };
  }
  try {
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { email, ...(next ? { passwordHash: await bcrypt.hash(next, 10) } : {}) },
    });
  } catch (e) {
    return { ok: false, message: isUnique(e) ? "Ese email ya está en uso." : "No se pudo guardar." };
  }
  await createSession(admin.id, email); // la sesión toma el email nuevo
  return { ok: true, message: next ? "Listo: email y contraseña actualizados." : "Listo: email actualizado." };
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

// Slider de la Home: agregar/quitar un proyecto y/o cambiar su imagen horizontal.
export async function setSlider(id: string, featured: boolean, heroUrl?: string | null): Promise<Result> {
  await requireAdmin();
  const own = await ownMedia();
  const uploadUrl = (u: string | null) => (own(u) ? u : null);
  if (featured) {
    const n = await prisma.project.count({ where: { featured: true, NOT: { id } } });
    if (n >= 15) return { ok: false, error: "El slider admite hasta 15 proyectos." };
  }
  await prisma.project.update({
    where: { id },
    data: { featured, ...(!featured ? { heroUrl: null, heroMobileUrl: null, heroFocusX: 50, heroFocusY: 50 } : heroUrl !== undefined ? { heroUrl: uploadUrl(heroUrl) } : {}) },
  });
  done();
  return { ok: true };
}

// Cómo se ve el slider en celular: imagen vertical propia (url) o encuadre de la imagen horizontal (x, y en %).
export async function setSliderMobile(id: string, v: { url: string | null; x: number; y: number }): Promise<Result> {
  await requireAdmin();
  const own = await ownMedia();
  const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(Number(n)) || 50));
  await prisma.project.update({
    where: { id },
    data: { heroMobileUrl: own(v.url) ? v.url : null, heroFocusX: clamp(v.x), heroFocusY: clamp(v.y) },
  });
  done();
  return { ok: true };
}

export async function getProjectAdmin(id: string): Promise<Project | null> {
  await requireAdmin();
  const p = await prisma.project.findUnique({ where: { id } });
  return p ? toProject(p) : null;
}

export type ProjectInput = Omit<Project, "id" | "created_at" | "position">;

type Own = Awaited<ReturnType<typeof ownMedia>>;
function cleanBlocks(blocks: Block[], own: Own): Block[] {
  return (blocks ?? [])
    .filter((b) => (b.type === "image" && own(b.url)) || (b.type === "video" && !!toEmbedUrl(b.url)))
    .map((b) => ({ id: String(b.id), type: b.type, url: String(b.url).trim() }));
}

export async function saveProject(id: string | null, input: ProjectInput): Promise<Result> {
  await requireAdmin();
  const own = await ownMedia();
  const uploadUrl = (u: string | null) => (own(u) ? u : null);
  const title = input.title?.trim();
  if (!title) return { ok: false, error: "Poné un título." };
  const data = {
    title,
    slug: slugify(input.slug || title) || "proyecto",
    categoryId: input.category_id || null,
    disciplines: input.disciplines?.trim() ?? "",
    description: cleanRich(input.description ?? ""),
    coverUrl: uploadUrl(input.cover_url),
    heroUrl: input.featured ? uploadUrl(input.hero_url) : null,
    ...(input.featured ? {} : { heroMobileUrl: null, heroFocusX: 50, heroFocusY: 50 }),
    blocks: cleanBlocks(input.blocks, own) as unknown as object,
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

let fontListCache: { at: number; list: FontOption[] } | null = null;

// Catálogo completo de Google Fonts (ordenado por popularidad) + tipografías del sistema
export async function getFontList(): Promise<FontOption[]> {
  await requireAdmin();
  const system: FontOption[] = SYSTEM_FONTS.map((name) => ({ name, cat: "Sistema" }));
  if (fontListCache && Date.now() - fontListCache.at < 24 * 3600_000) return [...system, ...fontListCache.list];
  try {
    const r = await fetch("https://fonts.google.com/metadata/fonts", { signal: AbortSignal.timeout(8000) });
    const t = await r.text();
    const d = JSON.parse(t.slice(t.indexOf("{"))) as { familyMetadataList: { family: string; category: string; popularity: number }[] };
    const list = d.familyMetadataList
      .sort((a, b) => a.popularity - b.popularity)
      .map((f) => ({ name: f.family, cat: f.category }));
    fontListCache = { at: Date.now(), list };
    return [...system, ...list];
  } catch {
    return system;
  }
}

const FONT_NAME = /^[A-Za-z0-9][A-Za-z0-9 ]{1,40}$/;
const FONT_VARIANTS = [":ital,wght@0,400;0,700;1,400;1,700", ":wght@400;700", ""];

// Busca la tipografía en Google Fonts y devuelve el pedacito de URL que funciona (o null si no existe)
async function fontSpec(name: string): Promise<string | null> {
  const fam = name.trim().replace(/\s+/g, "+");
  for (const v of FONT_VARIANTS) {
    try {
      const r = await fetch(`https://fonts.googleapis.com/css2?family=${fam}${v}&display=swap`, { signal: AbortSignal.timeout(6000) });
      if (r.ok) return `family=${fam}${v}`;
    } catch {
      return null;
    }
  }
  return null;
}

export async function saveSite(a: Pick<About, "site_title" | "site_description" | "logo_text" | "favicon_url" | "font_display" | "font_body" | "font_logo" | "menu_size" | "title_scale" | "project_nav_size" | "grid_title_size" | "project_title_size" | "home_title_size" | "desc_size" | "accent_color" | "text_scale" | "bg_color" | "text_color">): Promise<Result> {
  await requireAdmin();
  const own = await ownMedia();
  const names = { display: (a.font_display ?? "").trim(), body: (a.font_body ?? "").trim(), logo: (a.font_logo ?? "").trim() };
  const specs: string[] = [];
  for (const n of new Set(Object.values(names).filter(Boolean))) {
    if (isSystemFont(n)) continue; // del sistema: no se pide a Google
    if (!FONT_NAME.test(n)) return { ok: false, error: `«${n}» no es un nombre de tipografía válido.` };
    const spec = await fontSpec(n);
    if (!spec) return { ok: false, error: `No encontré «${n}» en Google Fonts. Revisá que esté escrito igual que en fonts.google.com.` };
    specs.push(spec);
  }
  const data = {
    bgColor: /^#[0-9a-fA-F]{6}$/.test(a.bg_color ?? "") ? a.bg_color.toLowerCase() : "#000000",
    textColor: /^#[0-9a-fA-F]{6}$/.test(a.text_color ?? "") ? a.text_color.toLowerCase() : "#ffffff",
    accentColor: /^#[0-9a-fA-F]{6}$/.test(a.accent_color ?? "") ? a.accent_color.toLowerCase() : "#4a7cff",
    projectTitleSize: Math.min(160, Math.max(12, Math.round(Number(a.project_title_size)) || 40)),
    descSize: Math.min(60, Math.max(8, Math.round(Number(a.desc_size)) || 17)),
    homeTitleSize: Math.min(160, Math.max(12, Math.round(Number(a.home_title_size)) || 32)),
    gridTitleSize: Math.min(60, Math.max(6, Math.round(Number(a.grid_title_size)) || 13)),
    projectNavSize: Math.min(60, Math.max(6, Math.round(Number(a.project_nav_size)) || 13)),
    titleScale: Math.min(250, Math.max(20, Math.round(Number(a.title_scale)) || 100)),
    textScale: Math.min(200, Math.max(40, Math.round(Number(a.text_scale)) || 100)),
    menuSize: Math.min(60, Math.max(6, Math.round(Number(a.menu_size)) || 18)),
    fontDisplay: names.display,
    fontBody: names.body,
    fontLogo: names.logo,
    fontsHref: specs.length ? `https://fonts.googleapis.com/css2?${specs.join("&")}&display=swap` : "",
    siteTitle: (a.site_title ?? "").trim() || "Mar Mendez",
    siteDescription: (a.site_description ?? "").trim(),
    logoText: (a.logo_text ?? "").trim() || "Mar Mendez",
    faviconUrl: own(a.favicon_url) ? a.favicon_url : null,
  };
  await prisma.about.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  done();
  return { ok: true };
}

export async function saveAbout(a: About): Promise<Result> {
  await requireAdmin();
  const own = await ownMedia();
  const list = (v: string[]) => (v ?? []).map((s) => s.trim()).filter(Boolean);
  const socials: Social[] = (a.socials ?? [])
    .map((s) => ({ label: s.label.trim(), url: s.url.trim() }))
    .filter((s) => s.label && /^https?:\/\//i.test(s.url));
  const data = {
    intro: cleanRich(a.intro ?? ""),
    services: list(a.services),
    clients: list(a.clients),
    titleTop: (a.title_top ?? "").trim(),
    titleMain: (a.title_main ?? "").trim(),
    roles: list(a.roles),
    skills: list(a.skills),
    skillGroups: (a.skill_groups ?? [])
      .map((g) => ({ title: g.title.trim(), text: g.text.trim() }))
      .filter((g) => g.title || g.text) as unknown as object,
    skillsLabel: (a.skills_label ?? "").trim(),
    projectsLabel: (a.projects_label ?? "").trim(),
    sideLabel: (a.side_label ?? "").trim(),
    phone: (a.phone ?? "").trim().slice(0, 40),
    contactTitle: (a.contact_title ?? "").trim().slice(0, 80),
    contactText: (a.contact_text ?? "").trim().slice(0, 300),
    contactNote: (a.contact_note ?? "").trim().slice(0, 200),
    images: (a.images ?? []).filter((u) => own(u)),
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

/* ---------- Almacenamiento (Cloudflare R2) ---------- */

export type StorageForm = { account_id: string; access_key_id: string; bucket: string; public_url: string; has_secret: boolean; source: "panel" | "env" | "none" };

export async function getStorageAdmin(): Promise<StorageForm> {
  await requireAdmin();
  const s = await prisma.storage.findUnique({ where: { id: 1 } });
  const fromPanel = !!(s && s.accountId && s.accessKeyId && s.secretEnc && s.bucket && s.publicUrl);
  const active = await getR2Config();
  return {
    account_id: s?.accountId ?? "",
    access_key_id: s?.accessKeyId ?? "",
    bucket: s?.bucket ?? "",
    public_url: s?.publicUrl ?? "",
    has_secret: !!s?.secretEnc,
    source: fromPanel ? "panel" : active ? "env" : "none",
  };
}

type StorageInput = { account_id: string; access_key_id: string; secret?: string; bucket: string; public_url: string };

export async function saveStorage(input: StorageInput): Promise<Result> {
  await requireAdmin();
  const data = {
    accountId: input.account_id.trim(),
    accessKeyId: input.access_key_id.trim(),
    bucket: input.bucket.trim(),
    publicUrl: input.public_url.trim().replace(/\/+$/, ""),
  };
  if (data.publicUrl && !/^https:\/\/[^\s]+$/i.test(data.publicUrl)) return { ok: false, error: "La URL pública debe empezar con https://" };
  const secretEnc = input.secret?.trim() ? encryptSecret(input.secret.trim()) : undefined; // vacío = conservar el guardado
  await prisma.storage.upsert({
    where: { id: 1 },
    update: { ...data, ...(secretEnc ? { secretEnc } : {}) },
    create: { id: 1, ...data, secretEnc: secretEnc ?? "" },
  });
  clearStorageCache();
  return { ok: true };
}

export async function disconnectStorage(): Promise<Result> {
  await requireAdmin();
  await prisma.storage.deleteMany({});
  clearStorageCache();
  return { ok: true };
}

// Sube y borra un archivito de prueba para confirmar que las credenciales y el bucket funcionan.
export async function testStorage(): Promise<Result> {
  await requireAdmin();
  const cfg = await getR2Config();
  if (!cfg) return { ok: false, error: "Falta completar y guardar la configuración." };
  const Key = `_test/${crypto.randomUUID()}.txt`;
  try {
    const c = s3For(cfg);
    await c.send(new PutObjectCommand({ Bucket: cfg.bucket, Key, Body: "ok", ContentType: "text/plain" }));
    await c.send(new DeleteObjectCommand({ Bucket: cfg.bucket, Key }));
  } catch (e) {
    const m = (e as Error).message || "";
    return { ok: false, error: /Access ?Denied|Forbidden|InvalidAccessKeyId|SignatureDoesNotMatch|Unauthorized/i.test(m) ? "Cloudflare rechazó el acceso. Revisá que el token tenga permiso «Object Read & Write» sobre este bucket y que pegaste el Secret Access Key (no el «Token value»)." : /NoSuchBucket/i.test(m) ? "No existe un bucket con ese nombre." : /EPROTO|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|ssl|certificate/i.test(m) ? "No se pudo llegar a Cloudflare: revisá que el Account ID sea correcto." : `No se pudo conectar: ${m.slice(0, 120)}` };
  }
  return { ok: true };
}
