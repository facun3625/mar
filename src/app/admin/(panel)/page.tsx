"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteProject, listProjectsAdmin, reorderProjects, setPublished } from "@/app/admin/actions";
import { btnCls, btnGhost } from "@/components/admin/ui";
import type { Category, Project } from "@/lib/types";

// Sin tildes ni mayúsculas, para que "cafe" encuentre "Café"
const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// Resalta lo que coincide con lo escrito
function Highlight({ text, words }: { text: string; words: string[] }) {
  const n = norm(text);
  if (!words.length || n.length !== text.length) return <>{text}</>;
  const mark = new Array<boolean>(text.length).fill(false);
  for (const w of words) {
    for (let i = n.indexOf(w); i !== -1 && w; i = n.indexOf(w, i + w.length)) for (let k = i; k < i + w.length; k++) mark[k] = true;
  }
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < text.length) {
    let j = i;
    while (j < text.length && mark[j] === mark[i]) j++;
    out.push(mark[i] ? <mark key={i} className="rounded bg-amber-200/70 px-0.5 text-inherit">{text.slice(i, j)}</mark> : text.slice(i, j));
    i = j;
  }
  return <>{out}</>;
}

export default function ProjectsAdmin() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const r = await listProjectsAdmin();
    setProjects(r.projects);
    setCats(r.categories);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function remove(p: Project) {
    if (!confirm(`¿Eliminar "${p.title}"? No se puede deshacer.`)) return;
    await deleteProject(p.id);
    load();
  }

  async function togglePublished(p: Project) {
    await setPublished(p.id, !p.published);
    load();
  }

  // Intercambia la posición con el vecino para reordenar los trabajos
  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= projects.length) return;
    const list = [...projects];
    [list[i], list[j]] = [list[j], list[i]];
    await reorderProjects(list.map((p) => p.id));
    load();
  }

  // Búsqueda en vivo: todas las palabras escritas deben aparecer en título, categoría, disciplinas o estado
  const words = useMemo(() => norm(q).split(/\s+/).filter(Boolean), [q]);
  const catName = (p: Project) => cats.find((c) => c.id === p.category_id)?.name ?? "Sin categoría";
  const visible = useMemo(() => {
    if (!words.length) return projects;
    return projects.filter((p) => {
      const hay = norm([p.title, catName(p), p.disciplines, p.published ? "publicado" : "borrador", p.featured ? "destacado" : ""].join(" "));
      return words.every((w) => hay.includes(w));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects, cats, words]);
  const searching = words.length > 0;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-medium tracking-tight">Proyectos</h1>
        <Link href="/admin/projects/new" className={btnCls}>
          + Nuevo proyecto
        </Link>
      </div>

      {!loading && projects.length > 0 && (
        <div className="mb-5">
          <div className="relative">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setQ("")}
              placeholder="Buscar por título, categoría o disciplina…"
              aria-label="Buscar proyectos"
              className="w-full rounded-full border border-neutral-200 bg-white py-3 pl-11 pr-11 text-base transition focus:border-neutral-400 focus:outline-none focus:ring-4 focus:ring-black/5 [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Borrar búsqueda" className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100">
                ✕
              </button>
            )}
          </div>
          <p className="mt-2 px-4 text-xs text-neutral-500" aria-live="polite">
            {searching
              ? `${visible.length} de ${projects.length} proyectos · para reordenar, borra la búsqueda`
              : `${projects.length} proyectos`}
          </p>
        </div>
      )}

      {loading ? (
        <p className="text-neutral-500">Cargando…</p>
      ) : projects.length === 0 ? (
        <p className="text-neutral-500">Todavía no hay proyectos.</p>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-500">
          <p>Ningún proyecto coincide con «{q.trim()}».</p>
          <button type="button" className={`${btnGhost} mt-4`} onClick={() => setQ("")}>Borrar búsqueda</button>
        </div>
      ) : (
        <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
          {visible.map((p) => {
            const i = projects.indexOf(p); // posición real (el orden no cambia al filtrar)
            return (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                {p.cover_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover_url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-medium">{p.featured && <span title="Destacado en el slider">★ </span>}<Highlight text={p.title} words={words} /></p>
                <p className="text-sm text-neutral-500">
                  <Highlight text={catName(p)} words={words} /> · {p.published ? "Publicado" : "Borrador"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className={btnGhost} onClick={() => move(i, -1)} disabled={searching || i === 0} aria-label="Subir">↑</button>
                <button className={btnGhost} onClick={() => move(i, 1)} disabled={searching || i === projects.length - 1} aria-label="Bajar">↓</button>
                <button className={btnGhost} onClick={() => togglePublished(p)}>{p.published ? "Ocultar" : "Publicar"}</button>
                <Link href={`/admin/projects/${p.id}`} className={btnGhost}>Editar</Link>
                <button className={`${btnGhost} text-red-600`} onClick={() => remove(p)}>Eliminar</button>
              </div>
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
