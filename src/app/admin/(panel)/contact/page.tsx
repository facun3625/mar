"use client";

import { useEffect, useState } from "react";
import { getAboutAdmin, saveAbout } from "@/app/admin/actions";
import { btnCls, btnGhost, Field, inputCls } from "@/components/admin/ui";
import { EMPTY_ABOUT, type About } from "@/lib/types";


export default function ContactAdmin() {
  const [a, setA] = useState<About>(EMPTY_ABOUT);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  useEffect(() => {
    getAboutAdmin().then((data) => {
      setA(data);
      setLoading(false);
    });
  }, []);

  const set = <K extends keyof About>(k: K, v: About[K]) => setA((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Guardando…");
    const r = await saveAbout(a);
    setStatus(r.ok ? "Guardado ✓" : `Error: ${r.error}`);
  }

  if (loading) return <p className="text-neutral-500">Cargando…</p>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <h1 className="font-display text-4xl font-medium tracking-tight">Contacto y redes</h1>

      <p className="text-sm text-neutral-600">Se muestra en la sección Contacto al fondo del sitio y en el botón de WhatsApp.</p>
      <fieldset className="space-y-4 rounded-2xl border border-neutral-200 p-5">
        <legend className="px-2 text-sm font-medium">Textos de la sección Contacto</legend>
        <Field label="Título" hint="Ej: Get in touch. Se muestra en mayúsculas y con el color de acento (se cambia en Sitio → Colores)."><input className={inputCls} value={a.contact_title} onChange={(e) => set("contact_title", e.target.value)} /></Field>
        <Field label="Frase"><input className={inputCls} value={a.contact_text} onChange={(e) => set("contact_text", e.target.value)} /></Field>
        <Field label="Nota al pie" hint="Ej: CV available upon request. Vacío = no se muestra."><input className={inputCls} value={a.contact_note} onChange={(e) => set("contact_note", e.target.value)} /></Field>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Teléfono (se muestra en el About)"><input className={inputCls} value={a.phone} onChange={(e) => set("phone", e.target.value)} placeholder="07591 464679" /></Field>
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
