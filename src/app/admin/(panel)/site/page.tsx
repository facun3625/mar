"use client";

import { useEffect, useState } from "react";
import { getAboutAdmin, saveSite } from "@/app/admin/actions";
import FontPicker from "@/components/admin/FontPicker";
import { btnCls, btnGhost, Field, inputCls, UploadButton } from "@/components/admin/ui";
import { EMPTY_ABOUT, type About } from "@/lib/types";

type S = Pick<About, "site_title" | "site_description" | "logo_text" | "favicon_url" | "font_display" | "font_body" | "font_logo">;

export default function SiteAdmin() {
  const [s, setS] = useState<S>(EMPTY_ABOUT);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  useEffect(() => {
    getAboutAdmin().then((a) => {
      setS({ site_title: a.site_title, site_description: a.site_description, logo_text: a.logo_text, favicon_url: a.favicon_url, font_display: a.font_display, font_body: a.font_body, font_logo: a.font_logo });
      setLoading(false);
    });
  }, []);

  const set = <K extends keyof S>(k: K, v: S[K]) => setS((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Guardando…");
    const r = await saveSite(s);
    setStatus(r.ok ? "Guardado ✓ (el favicon puede tardar en actualizarse en el navegador)" : `Error: ${r.error}`);
  }

  if (loading) return <p className="text-neutral-500">Cargando…</p>;

  return (
    <form onSubmit={save} className="max-w-2xl space-y-8">
      <h1 className="font-display text-4xl font-medium tracking-tight">Sitio</h1>

      <section className="space-y-3">
        <h2 className="border-b border-neutral-200/70 pb-2 text-[0.95rem] font-medium">Logo</h2>
        <Field label="Texto del logo" hint="Se muestra arriba a la izquierda, en el pie de página y en el login.">
          <input className={inputCls} value={s.logo_text} onChange={(e) => set("logo_text", e.target.value)} />
        </Field>
        <div className="rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)] px-5 py-4">
          <p className="eyebrow mb-2 opacity-50">Vista previa</p>
          <span className="font-display text-2xl font-bold tracking-[0.18em] uppercase">{s.logo_text || "…"}</span>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="border-b border-neutral-200/70 pb-2 text-[0.95rem] font-medium">Tipografías</h2>
        <p className="text-sm text-neutral-600">
          Elegí de la lista o escribí el nombre de cualquier tipografía de <a href="https://fonts.google.com" target="_blank" rel="noreferrer" className="underline">fonts.google.com</a> (tal cual aparece ahí). Dejá vacío para usar la de por defecto.
        </p>
        <FontPicker label="Títulos" hint="Títulos grandes y destacados (por defecto: Cormorant Garamond)." value={s.font_display} onChange={(v) => set("font_display", v)} />
        <FontPicker label="Textos" hint="Párrafos, menú y botones (por defecto: Average)." value={s.font_body} onChange={(v) => set("font_body", v)} />
        <FontPicker label="Logo" hint="Vacío = usa la de los títulos." value={s.font_logo} onChange={(v) => set("font_logo", v)} uppercase />
      </section>

      <section className="space-y-3">
        <h2 className="border-b border-neutral-200/70 pb-2 text-[0.95rem] font-medium">Título y descripción</h2>
        <Field label="Título del sitio" hint="Es lo que se ve en la pestaña del navegador y en Google.">
          <input className={inputCls} value={s.site_title} onChange={(e) => set("site_title", e.target.value)} />
        </Field>
        <Field label="Descripción" hint="Texto corto que aparece en los resultados de búsqueda y al compartir el link.">
          <textarea className={`${inputCls} min-h-24`} value={s.site_description} onChange={(e) => set("site_description", e.target.value)} />
        </Field>
      </section>

      <section className="space-y-3">
        <h2 className="border-b border-neutral-200/70 pb-2 text-[0.95rem] font-medium">Favicon</h2>
        <p className="text-sm text-neutral-600">El ícono chico de la pestaña. Mejor una imagen cuadrada (PNG, mín. 256 × 256 px).</p>
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
            {s.favicon_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.favicon_url} alt="" className="h-10 w-10 object-contain" />
            ) : (
              <span className="text-xs text-neutral-400">Por defecto</span>
            )}
          </div>
          <div className="space-y-2">
            <UploadButton label={s.favicon_url ? "Cambiar favicon" : "Subir favicon"} onUploaded={([u]) => set("favicon_url", u)} />
            {s.favicon_url && (
              <button type="button" className={btnGhost} onClick={() => set("favicon_url", null)}>Volver al ícono por defecto</button>
            )}
          </div>
        </div>
      </section>

      <div className="flex items-center gap-4">
        <button className={btnCls}>Guardar</button>
        <span className="text-sm text-neutral-600">{status}</span>
      </div>
    </form>
  );
}
