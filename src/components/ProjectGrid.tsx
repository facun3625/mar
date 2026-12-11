"use client";

import { useState, useSyncExternalStore } from "react";
import type { Category, Project } from "@/lib/types";
import ProjectCard from "./ProjectCard";

// Clases estáticas (Tailwind no detecta clases armadas dinámicamente)
// Ancho de cada card (la fila se centra con flex, así la última fila incompleta queda centrada)
const COLS: Record<number, string> = {
  3: "lg:w-[calc((100%-2*var(--gap))/3)]",
  4: "lg:w-[calc((100%-3*var(--gap))/4)]",
  5: "lg:w-[calc((100%-4*var(--gap))/5)]",
};
const CARD_W = "w-full sm:w-[calc((100%-var(--gap))/2)] md:w-[calc((100%-2*var(--gap))/3)]";

const ROWS = 2; // filas que se ven al inicio y que se suman con "Load more"

// Columnas reales según el ancho de pantalla (mismos cortes que las clases de la grilla)
function useVisibleColumns(desktop: number) {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("resize", cb);
      return () => window.removeEventListener("resize", cb);
    },
    () => {
      const w = window.innerWidth;
      return w >= 1024 ? desktop : w >= 768 ? 3 : w >= 640 ? 2 : 1;
    },
    () => desktop,
  );
}

export default function ProjectGrid({
  projects,
  categories,
  filterable = true,
  columns = 4,
}: {
  projects: Project[];
  categories: Category[];
  filterable?: boolean;
  columns?: number;
}) {
  const cols = COLS[columns] ? columns : 4;
  const visibleCols = useVisibleColumns(cols);
  const [cat, setCat] = useState<string>("all");
  const [rows, setRows] = useState(ROWS);
  const shown = visibleCols * rows;

  const used = categories.filter((c) => projects.some((p) => p.category_id === c.id));
  const list = cat === "all" ? projects : projects.filter((p) => p.category_id === cat);
  const byId = new Map(categories.map((c) => [c.id, c]));

  const pick = (id: string) => {
    setCat(id);
    setRows(ROWS);
  };

  return (
    <div>
      {filterable && used.length > 1 && (
        <div className="mb-10 md:mb-14 flex flex-wrap justify-center gap-x-7 gap-y-3" role="tablist">
          {[{ id: "all", name: "All" }, ...used].map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => pick(c.id)}
              className={`eyebrow border-b pb-1 transition-opacity ${
                cat === c.id ? "border-current" : "border-transparent opacity-50 hover:opacity-100"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {list.length === 0 ? (
        <p className="py-20 text-center opacity-60">Todavía no hay proyectos.</p>
      ) : (
        <div className="flex flex-wrap justify-center [--gap:0.75rem] md:[--gap:1.25rem] gap-x-[var(--gap)] gap-y-8 md:gap-y-12">
          {list.slice(0, shown).map((p) => (
            <ProjectCard key={p.id} className={`${CARD_W} ${COLS[cols]}`} project={p} category={p.category_id ? byId.get(p.category_id) : undefined} />
          ))}
        </div>
      )}

      {shown < list.length && (
        <div className="mt-14 text-center">
          <button className="btn" onClick={() => setRows((r) => r + ROWS)}>
            Load more
          </button>
        </div>
      )}
    </div>
  );
}
