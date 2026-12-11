"use client";

import { useEffect, useState } from "react";
import { getAboutAdmin, saveSite } from "@/app/admin/actions";
import FontPicker from "@/components/admin/FontPicker";
import { btnCls, btnGhost, Field, inputCls, UploadButton } from "@/components/admin/ui";
import { EMPTY_ABOUT, type About } from "@/lib/types";

type S = Pick<About, "site_title" | "site_description" | "logo_text" | "favicon_url" | "font_display" | "font_body" | "font_logo" | "menu_size" | "title_scale" | "project_nav_size" | "grid_title_size" | "project_title_size" | "home_title_size" | "accent_color" | "text_scale" | "bg_color" | "text_color">;

export default function SiteAdmin() {
  const [s, setS] = useState<S>(EMPTY_ABOUT);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [tab, setTab] = useState<"id" | "type" | "color">("id");

  useEffect(() => {
    getAboutAdmin().then((a) => {
      setS({ site_title: a.site_title, site_description: a.site_description, logo_text: a.logo_text, favicon_url: a.favicon_url, font_display: a.font_display, font_body: a.font_body, font_logo: a.font_logo, menu_size: a.menu_size, title_scale: a.title_scale, project_nav_size: a.project_nav_size, grid_title_size: a.grid_title_size, project_title_size: a.project_title_size, home_title_size: a.home_title_size, accent_color: a.accent_color, text_scale: a.text_scale, bg_color: a.bg_color, text_color: a.text_color });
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






      <div role="tablist" className="inline-flex gap-1 rounded-full bg-neutral-200/60 p-1">
        {([["id", "Identidad"], ["type", "Tipografía y tamaños"], ["color", "Colores"]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`rounded-full px-5 py-2 text-sm transition ${tab === k ? "bg-white shadow-sm" : "text-neutral-600 hover:text-black"}`}>{l}</button>
        ))}
      </div>

      <div className={tab === "id" ? "space-y-8" : "hidden"}>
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
      </div>

      <div className={tab === "type" ? "space-y-8" : "hidden"}>
      <section className="space-y-5">
        <h2 className="border-b border-neutral-200/70 pb-2 text-[0.95rem] font-medium">Tipografías</h2>
        <p className="text-sm text-neutral-600">
          Elegí de la lista o escribí el nombre de cualquier tipografía de <a href="https://fonts.google.com" target="_blank" rel="noreferrer" className="underline">fonts.google.com</a> (tal cual aparece ahí). Dejá vacío para usar la de por defecto.
        </p>
        <FontPicker label="Títulos" hint="Títulos grandes y destacados (por defecto: Cormorant Garamond)." value={s.font_display} onChange={(v) => set("font_display", v)} />
        <FontPicker label="Textos" hint="Párrafos, menú y botones (por defecto: Average)." value={s.font_body} onChange={(v) => set("font_body", v)} />
        <FontPicker label="Logo" hint="Vacío = usa la de los títulos." value={s.font_logo} onChange={(v) => set("font_logo", v)} uppercase />
      </section>
      <section className="space-y-5">
        <h2 className="border-b border-neutral-200/70 pb-2 text-[0.95rem] font-medium">Tamaños</h2>
        <Field label={`Menú: ${s.menu_size} px`} hint="Home, portfolio, about, contact (en computadora). Por defecto 18.">
          <input type="range" min={6} max={60} step={1} value={s.menu_size} onChange={(e) => set("menu_size", Number(e.target.value))} className="w-full accent-black" />
        </Field>
        <Field label={`Título dentro de cada proyecto (ej. «Chiko»): ${s.project_title_size} px`} hint="El título grande al entrar a un proyecto. Por defecto 40. La tipografía se cambia arriba, en «Títulos».">
          <input type="range" min={12} max={160} step={1} value={s.project_title_size} onChange={(e) => set("project_title_size", Number(e.target.value))} className="w-full accent-black" />
        </Field>
        <Field label={`«Selected work» del Home: ${s.home_title_size} px`} hint="El título sobre la grilla de proyectos. Por defecto 32. La tipografía se cambia arriba, en «Títulos».">
          <input type="range" min={12} max={160} step={1} value={s.home_title_size} onChange={(e) => set("home_title_size", Number(e.target.value))} className="w-full accent-black" />
        </Field>
        <Field label={`Título de cada proyecto en la grilla: ${s.grid_title_size} px`} hint="El nombre debajo de cada imagen en Home y Portfolio. Por defecto 13.">
          <input type="range" min={6} max={60} step={1} value={s.grid_title_size} onChange={(e) => set("grid_title_size", Number(e.target.value))} className="w-full accent-black" />
        </Field>
        <Field label={`Anterior / siguiente en proyectos: ${s.project_nav_size} px`} hint="Los links al pie de cada proyecto. Por defecto 13.">
          <input type="range" min={6} max={60} step={1} value={s.project_nav_size} onChange={(e) => set("project_nav_size", Number(e.target.value))} className="w-full accent-black" />
        </Field>
        <Field label={`Títulos: ${s.title_scale}%`} hint="Títulos grandes de cada página. 100% es el tamaño original.">
          <input type="range" min={20} max={250} step={5} value={s.title_scale} onChange={(e) => set("title_scale", Number(e.target.value))} className="w-full accent-black" />
        </Field>
        <Field label={`Texto en general: ${s.text_scale}%`} hint="Agranda o achica los textos de todo el sitio (y los espacios, proporcionalmente). 100% es el original.">
          <input type="range" min={40} max={200} step={5} value={s.text_scale} onChange={(e) => set("text_scale", Number(e.target.value))} className="w-full accent-black" />
        </Field>
        <div className="rounded-2xl border border-neutral-200/80 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
          <p className="eyebrow mb-3 opacity-50">Vista previa</p>
          <p className="mb-4 font-display font-semibold lowercase tracking-[0.04em] space-x-6" style={{ fontSize: s.menu_size }}>
            <span>home</span><span>portfolio</span><span>about</span><span>contact</span>
          </p>
          <p className="font-display italic font-light leading-none" style={{ fontSize: `${3 * s.title_scale / 100}rem` }}>Selected work</p>
          <p className="mt-3 leading-[1.8]" style={{ fontSize: `${s.text_scale / 100}rem` }}>Always open to new collaborations and opportunities.</p>
        </div>
      </section>
      </div>

      <div className={tab === "color" ? "space-y-8" : "hidden"}>
        <section className="space-y-5">
          <h2 className="border-b border-neutral-200/70 pb-2 text-[0.95rem] font-medium">Colores del sitio</h2>
          {([["bg_color", "Color de fondo"], ["text_color", "Color de la tipografía"], ["accent_color", "Color de acento (título de Contacto)"]] as const).map(([k, l]) => (
            <Field key={k} plain label={l}>
              <div className="flex items-center gap-3">
                <input type="color" value={s[k]} onChange={(e) => set(k, e.target.value)} className="h-11 w-14 cursor-pointer rounded-xl border border-neutral-200 bg-white p-1" aria-label={l} />
                <input className={`${inputCls} max-w-36 font-mono`} value={s[k]} maxLength={7} onChange={(e) => set(k, e.target.value)} />
              </div>
            </Field>
          ))}
          <div className="flex flex-wrap gap-2">
            {[["Negro / blanco", "#000000", "#ffffff"], ["Blanco / negro", "#ffffff", "#111111"], ["Crema / tinta", "#f4f1ee", "#111111"], ["Grafito / hueso", "#1a1a1a", "#f4f1ee"]].map(([n, bg, fg]) => (
              <button key={n} type="button" className={btnGhost} onClick={() => setS((x) => ({ ...x, bg_color: bg, text_color: fg }))}>
                <span className="mr-2 inline-block h-4 w-4 rounded-full border border-neutral-300" style={{ background: bg }} />{n}
              </button>
            ))}
          </div>
          <div className="rounded-2xl border border-neutral-200/80 px-6 py-6" style={{ background: s.bg_color, color: s.text_color }}>
            <p className="eyebrow mb-3 opacity-60">Vista previa</p>
            <p className="font-display text-4xl italic font-light leading-none">Selected work</p>
            <p className="mt-3">Always open to new collaborations and opportunities.</p>
          </div>
          <p className="text-xs text-neutral-500">Los textos secundarios, bordes y secciones se derivan de estos dos colores. Si usás un fondo claro, elegí un texto oscuro para que se lea.</p>
        </section>
      </div>

      <div className="flex items-center gap-4">
        <button className={btnCls}>Guardar</button>
        <span className="text-sm text-neutral-600">{status}</span>
      </div>
    </form>
  );
}
