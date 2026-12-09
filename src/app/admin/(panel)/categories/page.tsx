"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { btnCls, btnGhost, inputCls } from "@/components/admin/ui";
import { slugify } from "@/lib/video";
import type { Category } from "@/lib/types";

export default function CategoriesAdmin() {
  const supabase = createClient();
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase.from("categories").select("*").order("position").order("name");
    setCats((data as Category[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    const { error } = await supabase
      .from("categories")
      .insert({ name: n, slug: slugify(n), position: cats.length });
    if (error) return setError("No se pudo crear (¿ya existe una con ese nombre?).");
    setError("");
    setName("");
    load();
  }

  async function rename(c: Category) {
    const n = prompt("Nuevo nombre", c.name)?.trim();
    if (!n || n === c.name) return;
    await supabase.from("categories").update({ name: n, slug: slugify(n) }).eq("id", c.id);
    load();
  }

  async function remove(c: Category) {
    if (!confirm(`¿Eliminar "${c.name}"? Los proyectos quedan sin categoría.`)) return;
    await supabase.from("categories").delete().eq("id", c.id);
    load();
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= cats.length) return;
    const list = [...cats];
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((c, idx) => supabase.from("categories").update({ position: idx }).eq("id", c.id)));
    load();
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-6 text-2xl font-semibold">Categorías</h1>
      <form onSubmit={add} className="mb-6 flex gap-2">
        <input className={inputCls} placeholder="Nueva categoría (ej. Branding)" value={name} onChange={(e) => setName(e.target.value)} />
        <button className={btnCls}>Agregar</button>
      </form>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-neutral-200 border border-neutral-200 bg-white">
        {cats.map((c, i) => (
          <li key={c.id} className="flex flex-wrap items-center gap-2 p-3">
            <span className="flex-1 basis-32">{c.name}</span>
            <button className={btnGhost} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir">↑</button>
            <button className={btnGhost} onClick={() => move(i, 1)} disabled={i === cats.length - 1} aria-label="Bajar">↓</button>
            <button className={btnGhost} onClick={() => rename(c)}>Renombrar</button>
            <button className={`${btnGhost} text-red-600`} onClick={() => remove(c)}>Eliminar</button>
          </li>
        ))}
        {cats.length === 0 && <li className="p-4 text-neutral-500">No hay categorías.</li>}
      </ul>
    </div>
  );
}
