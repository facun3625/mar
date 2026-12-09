"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { btnCls, btnGhost, Field, inputCls, UploadButton } from "@/components/admin/ui";
import { EMPTY_ABOUT, type About } from "@/lib/types";

const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

export default function AboutAdmin() {
  const supabase = createClient();
  const [a, setA] = useState<About>(EMPTY_ABOUT);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  useEffect(() => {
    supabase
      .from("about")
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setA(data as About);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = <K extends keyof About>(k: K, v: About[K]) => setA((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Guardando…");
    const { error } = await supabase.from("about").upsert({ ...a, id: 1 });
    setStatus(error ? `Error: ${error.message}` : "Guardado ✓");
  }

  if (loading) return <p className="text-neutral-500">Cargando…</p>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Home y About</h1>

      <h2 className="border-b border-neutral-200 pb-1 font-medium">Grilla de trabajos</h2>
      <Field label="Cards por fila (en pantallas grandes)" hint="En tablet se ven 3 y en celular 1 o 2, automáticamente.">
        <select
          className={inputCls}
          value={a.grid_columns ?? 4}
          onChange={(e) => set("grid_columns", Number(e.target.value))}
        >
          {[3, 4, 5].map((n) => (
            <option key={n} value={n}>{n} por fila</option>
          ))}
        </select>
      </Field>

      <h2 className="border-b border-neutral-200 pb-1 font-medium">About</h2>
      <Field label="Texto" hint="Dejá una línea en blanco entre párrafos. El primer párrafo también se muestra en el Home.">
        <textarea className={`${inputCls} min-h-48`} value={a.intro} onChange={(e) => set("intro", e.target.value)} />
      </Field>
      <Field label="Servicios y disciplinas" hint="Uno por línea.">
        <textarea className={`${inputCls} min-h-32`} value={a.services.join("\n")} onChange={(e) => set("services", lines(e.target.value))} />
      </Field>
      <Field label="Clientes" hint="Uno por línea.">
        <textarea className={`${inputCls} min-h-32`} value={a.clients.join("\n")} onChange={(e) => set("clients", lines(e.target.value))} />
      </Field>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Imágenes del About (la primera va junto al texto)</h3>
        <ul className="flex flex-wrap gap-3">
          {a.images.map((src, i) => (
            <li key={src} className="w-28 space-y-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-28 w-28 object-cover" />
              <div className="flex gap-1">
                <button type="button" className={btnGhost} disabled={i === 0} onClick={() => { const x = [...a.images]; [x[i - 1], x[i]] = [x[i], x[i - 1]]; set("images", x); }}>←</button>
                <button type="button" className={btnGhost} disabled={i === a.images.length - 1} onClick={() => { const x = [...a.images]; [x[i + 1], x[i]] = [x[i], x[i + 1]]; set("images", x); }}>→</button>
                <button type="button" className={`${btnGhost} text-red-600`} onClick={() => set("images", a.images.filter((_, k) => k !== i))}>✕</button>
              </div>
            </li>
          ))}
        </ul>
        <UploadButton label="+ Agregar imágenes" multiple onUploaded={(u) => set("images", [...a.images, ...u])} />
      </div>

      <h2 className="border-b border-neutral-200 pb-1 font-medium">Contacto (sección al fondo del sitio)</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email"><input type="email" className={inputCls} value={a.email} onChange={(e) => set("email", e.target.value)} /></Field>
        <Field label="WhatsApp (número)" hint="Con código de país, sin + ni espacios. Ej: 447700900123. Vacío = no se muestra el botón.">
          <input inputMode="tel" className={inputCls} value={a.whatsapp} onChange={(e) => set("whatsapp", e.target.value.replace(/[^\d+ ]/g, ""))} />
        </Field>
      </div>
      <Field label="Mensaje inicial de WhatsApp" hint="Texto que aparece escrito cuando alguien toca el botón.">
        <input className={inputCls} value={a.whatsapp_message} onChange={(e) => set("whatsapp_message", e.target.value)} />
      </Field>

      <div className="space-y-3">
        <h3 className="text-sm font-medium">Redes sociales</h3>
        {a.socials.map((s, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <input
              className={`${inputCls} sm:w-40 sm:flex-none`}
              placeholder="Nombre (Instagram)"
              value={s.label}
              onChange={(e) => set("socials", a.socials.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))}
            />
            <input
              className={`${inputCls} flex-1 basis-48`}
              placeholder="https://…"
              value={s.url}
              onChange={(e) => set("socials", a.socials.map((x, k) => (k === i ? { ...x, url: e.target.value } : x)))}
            />
            <button type="button" className={btnGhost} disabled={i === 0} onClick={() => { const x = [...a.socials]; [x[i - 1], x[i]] = [x[i], x[i - 1]]; set("socials", x); }}>↑</button>
            <button type="button" className={`${btnGhost} text-red-600`} onClick={() => set("socials", a.socials.filter((_, k) => k !== i))}>Quitar</button>
          </div>
        ))}
        <button type="button" className={btnGhost} onClick={() => set("socials", [...a.socials, { label: "", url: "" }])}>+ Agregar red</button>
      </div>

      <div className="flex items-center gap-4">
        <button className={btnCls}>Guardar</button>
        <span className="text-sm text-neutral-600">{status}</span>
      </div>
    </form>
  );
}
