import { cacheLife, cacheTag } from "next/cache";
import { DEMO_ABOUT, DEMO_CATEGORIES, DEMO_PROJECTS } from "./demo";
import { prisma } from "./prisma";
import { toAbout, toCategory, toProject } from "./mappers";
import type { About, Category, Project } from "./types";

// Todo el contenido público se cachea y se invalida al instante desde el panel
// (los server actions llaman a updateTag(CONTENT_TAG)).
export const CONTENT_TAG = "content";
const LIFE = { stale: 300, revalidate: 3600, expire: 86400 };

// Sin base de datos configurada se muestran datos de ejemplo.
const hasDb = () => !!process.env.DATABASE_URL;

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife(LIFE);
  cacheTag(CONTENT_TAG);
  if (!hasDb()) return DEMO_CATEGORIES;
  const rows = await prisma.category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }] });
  return rows.map(toCategory);
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife(LIFE);
  cacheTag(CONTENT_TAG);
  if (!hasDb()) return DEMO_PROJECTS;
  const rows = await prisma.project.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
  });
  return rows.map(toProject);
}

export async function getProject(slug: string): Promise<Project | null> {
  "use cache";
  cacheLife(LIFE);
  cacheTag(CONTENT_TAG);
  if (!hasDb()) return DEMO_PROJECTS.find((p) => p.slug === slug) ?? null;
  const row = await prisma.project.findFirst({ where: { slug, published: true } });
  return row ? toProject(row) : null;
}

export async function getAbout(): Promise<About> {
  "use cache";
  cacheLife(LIFE);
  cacheTag(CONTENT_TAG);
  if (!hasDb()) return DEMO_ABOUT;
  return toAbout(await prisma.about.findUnique({ where: { id: 1 } }));
}
