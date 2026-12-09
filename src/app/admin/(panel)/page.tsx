"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { btnCls, btnGhost } from "@/components/admin/ui";
import type { Category, Project } from "@/lib/types";

export default function ProjectsAdmin() {
  const supabase = createClient();
  const [projects, setProjects] = useState<Project[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      supabase.from("projects").select("*").order("position").order("created_at", { ascending: false }),
      supabase.from("categories").select("*"),
    ]);
    setProjects((p.data as Project[]) ?? []);
    setCats((c.data as Category[]) ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function remove(p: Project) {
    if (!confirm(`¿Eliminar "${p.title}"? No se puede deshacer.`)) return;
    await supabase.from("projects").delete().eq("id", p.id);
    load();
  }

  async function togglePublished(p: Project) {
    await supabase.from("projects").update({ published: !p.published }).eq("id", p.id);
    load();
  }

  // Intercambia la posición con el vecino para reordenar el portfolio
  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= projects.length) return;
    const list = [...projects];
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((p, idx) => supabase.from("projects").update({ position: idx }).eq("id", p.id)));
    load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Proyectos</h1>
        <Link href="/admin/projects/new" className={btnCls}>
          + Nuevo proyecto
        </Link>
      </div>

      {loading ? (
        <p className="text-neutral-500">Cargando…</p>
      ) : projects.length === 0 ? (
        <p className="text-neutral-500">Todavía no hay proyectos.</p>
      ) : (
        <ul className="divide-y divide-neutral-200 border border-neutral-200 bg-white">
          {projects.map((p, i) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-3">
              <div className="h-16 w-16 shrink-0 bg-neutral-100">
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
