"use client";

import { useCallback, useEffect, useState } from "react";
import { getAboutAdmin, listProjectsAdmin, saveAbout, setSlider } from "@/app/admin/actions";
import MobileFraming from "@/components/admin/MobileFraming";
import { btnCls, btnGhost, Field, inputCls, UploadButton } from "@/components/admin/ui";
import { EMPTY_ABOUT, type About, type Project } from "@/lib/types";

const MAX = 15;

export default function HomeAdmin() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [a, setA] = useState<About>(EMPTY_ABOUT);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [gridMsg, setGridMsg] = useState("");
  const [framing, setFraming] = useState<Project | null>(null);

  const load = useCallback(async () => {
    const [r, about] = await Promise.all([listProjectsAdmin(), getAboutAdmin()]);
    setProjects(r.projects);
    setA(about);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const inSlider = projects.filter((p) => p.featured);
  const others = projects.filter((p) => !p.featured);

  async function change(id: string, featured: boolean, hero?: string | null) {
    setMsg("");
    const r = await setSlider(id, featured, hero);
    if (!r.ok) setMsg(r.error);
    load();
  }

  async function saveGrid(e: React.FormEvent) {
    e.preventDefault();
    setGridMsg("Guardando…");
    const r = await saveAbout(a);
    setGridMsg(r.ok ? "Guardado ✓" : `Error: ${r.error}`);
  }

  if (loading) return <p className="text-neutral-500">Cargando…</p>;

  const thumb = (p: Project) => p.hero_url || p.cover_url;

  return (
    <div className="max-w-4xl space-y-12">
      <h1 className="font-display text-4xl font-medium tracking-tight">Home</h1>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-medium">Slider inicial</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Los proyectos marcados acá aparecen en la portada del sitio, en orden aleatorio en cada visita. Cada uno puede
            tener una imagen horizontal propia (mín. 2000 px de ancho); si no subís ninguna se usa su portada.
          </p>
          <p className="mt-2 text-sm font-medium">
            {inSlider.length} de {MAX} en el slider
          </p>
        </div>
        {msg && <p className="text-sm text-red-600">{msg}</p>}

        {inSlider.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-300 p-6 text-sm text-neutral-500">
            Todavía no hay proyectos en el slider. Agregá algunos de la lista de abajo.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {inSlider.map((p) => (
              <li key={p.id} className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
                <div className="aspect-video bg-neutral-100">
                  {thumb(p) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb(p)!} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="space-y-3 p-3">
                  <div>
                    <p className="font-medium">{p.title}</p>
                    <p className="text-xs text-neutral-500">
                      {p.hero_url ? "Con imagen horizontal propia" : "Usa la portada del proyecto"}
                      {!p.published && " · ⚠ sin publicar: no se ve en el sitio"}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      📱 Celular:{" "}
                      {p.hero_mobile_url
                        ? "imagen vertical propia"
                        : p.hero_focus_x !== 50 || p.hero_focus_y !== 50
                          ? "encuadre personalizado"
                          : "centrado (sin ajustar)"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-start gap-2">
                    <UploadButton label={p.hero_url ? "Cambiar imagen" : "Subir imagen horizontal"} onUploaded={([u]) => change(p.id, true, u)} />
                    {p.hero_url && (
                      <button type="button" className={btnGhost} onClick={() => change(p.id, true, null)}>Usar portada</button>
                    )}
                    <button type="button" className={btnGhost} onClick={() => setFraming(p)}>📱 Ajustar en celular</button>
                    <button type="button" className={`${btnGhost} text-red-600`} onClick={() => change(p.id, false)}>Quitar del slider</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {others.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-sm font-medium">Agregar al slider</h3>
            <ul className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
              {others.map((p) => (
                <li key={p.id} className="flex items-center gap-3 p-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.cover_url ? <img src={p.cover_url} alt="" className="h-12 w-16 rounded-lg object-cover" /> : <span className="h-12 w-16 rounded-lg bg-neutral-100" />}
                  <span className="flex-1 truncate text-sm">{p.title}</span>
                  <button type="button" className={btnGhost} disabled={inSlider.length >= MAX} onClick={() => change(p.id, true)}>
                    + Agregar
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {framing && (
        <MobileFraming
          project={framing}
          onClose={() => setFraming(null)}
          onSaved={() => {
            setFraming(null);
            load();
          }}
        />
      )}

      <form onSubmit={saveGrid} className="max-w-xl space-y-4">
        <h2 className="font-display text-2xl font-medium">Grilla de trabajos</h2>
        <Field label="Cards por fila (en pantallas grandes)" hint="En tablet se ven 3 y en celular 1 o 2, automáticamente.">
          <select className={inputCls} value={a.grid_columns ?? 4} onChange={(e) => setA((x) => ({ ...x, grid_columns: Number(e.target.value) }))}>
            {[3, 4, 5].map((n) => (
              <option key={n} value={n}>{n} por fila</option>
            ))}
          </select>
        </Field>
        <div className="flex items-center gap-4">
          <button className={btnCls}>Guardar</button>
          <span className="text-sm text-neutral-600">{gridMsg}</span>
        </div>
      </form>
    </div>
  );
}
