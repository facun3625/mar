import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { DEMO_ABOUT, DEMO_CATEGORIES, DEMO_PROJECTS } from "./demo";
import { EMPTY_ABOUT, type About, type Category, type Project } from "./types";

const LIFE = { stale: 30, revalidate: 30, expire: 3600 };

// Cliente público (sin cookies) para que las páginas se puedan cachear.
function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife(LIFE);
  const c = db();
  if (!c) return DEMO_CATEGORIES;
  const { data } = await c.from("categories").select("*").order("position").order("name");
  return (data as Category[]) ?? [];
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife(LIFE);
  const c = db();
  if (!c) return DEMO_PROJECTS;
  const { data } = await c
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("position")
    .order("created_at", { ascending: false });
  return (data as Project[]) ?? [];
}

export async function getProject(slug: string): Promise<Project | null> {
  "use cache";
  cacheLife(LIFE);
  const c = db();
  if (!c) return DEMO_PROJECTS.find((p) => p.slug === slug) ?? null;
  const { data } = await c
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return (data as Project) ?? null;
}

export async function getAbout(): Promise<About> {
  "use cache";
  cacheLife(LIFE);
  const c = db();
  if (!c) return DEMO_ABOUT;
  const { data } = await c.from("about").select("*").eq("id", 1).maybeSingle();
  return (data as About) ?? EMPTY_ABOUT;
}
