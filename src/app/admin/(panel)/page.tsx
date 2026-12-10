"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { deleteProject, listProjectsAdmin, reorderProjects, setPublished } from "@/app/admin/actions";
import { btnCls, btnGhost } from "@/components/admin/ui";
import type { Category, Project } from "@/lib/types";

export default function ProjectsAdmin() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-medium tracking-tight">Proyectos</h1>
        <Link href="/admin/projects/new" className={btnCls}>
          + Nuevo proyecto
        </Link>
      </div>

      {loading ? (
        <p className="text-neutral-500">Cargando…</p>
      ) : projects.length === 0 ? (
        <p className="text-neutral-500">Todavía no hay proyectos.</p>
      ) : (
        <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
          {projects.map((p, i) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                {p.cover_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover_url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-medium">{p.featured && <span title="Destacado en el slider">★ </span>}{p.title}</p>
                <p className="text-sm text-neutral-500">
                  {cats.find((c) => c.id === p.category_id)?.name ?? "Sin categoría"} ·{" "}
                  {p.published ? "Publicado" : "Borrador"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className={btnGhost} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir">↑</button>
                <button className={btnGhost} onClick={() => move(i, 1)} disabled={i === projects.length - 1} aria-label="Bajar">↓</button>
                <button className={btnGhost} onClick={() => togglePublished(p)}>{p.published ? "Ocultar" : "Publicar"}</button>
                <Link href={`/admin/projects/${p.id}`} className={btnGhost}>Editar</Link>
                <button className={`${btnGhost} text-red-600`} onClick={() => remove(p)}>Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
