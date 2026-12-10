"use client";

import { useCallback, useEffect, useState } from "react";
import { createCategory, deleteCategory, listCategoriesAdmin, renameCategory, reorderCategories } from "@/app/admin/actions";
import { btnCls, btnGhost, inputCls } from "@/components/admin/ui";
import type { Category } from "@/lib/types";

export default function CategoriesAdmin() {
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setCats(await listCategoriesAdmin());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const r = await createCategory(name);
    if (!r.ok) return setError(r.error);
    setError("");
    setName("");
    load();
  }

  async function rename(c: Category) {
    const n = prompt("Nuevo nombre", c.name)?.trim();
    if (!n || n === c.name) return;
    const r = await renameCategory(c.id, n);
    if (!r.ok) setError(r.error);
    load();
  }

  async function remove(c: Category) {
    if (!confirm(`¿Eliminar "${c.name}"? Los proyectos quedan sin categoría.`)) return;
    await deleteCategory(c.id);
    load();
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= cats.length) return;
    const list = [...cats];
    [list[i], list[j]] = [list[j], list[i]];
    await reorderCategories(list.map((c) => c.id));
    load();
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-6 font-display text-4xl font-medium tracking-tight">Categorías</h1>
      <form onSubmit={add} className="mb-6 flex gap-2">
        <input className={inputCls} placeholder="Nueva categoría (ej. Branding)" value={name} onChange={(e) => setName(e.target.value)} />
        <button className={btnCls}>Agregar</button>
      </form>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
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
