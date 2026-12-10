"use client";

import RichTextEditor from "@/components/admin/RichTextEditor";
import { useEffect, useState } from "react";
import { getAboutAdmin, saveAbout } from "@/app/admin/actions";
import { btnCls, btnGhost, Field, inputCls, UploadButton } from "@/components/admin/ui";
import { EMPTY_ABOUT, type About } from "@/lib/types";

const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

export default function AboutAdmin() {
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
      <h1 className="font-display text-4xl font-medium tracking-tight">About</h1>

            <Field label="Texto" hint="Dejá una línea en blanco entre párrafos. El primer párrafo también se muestra en el Home.">
        <RichTextEditor value={a.intro} onChange={(html) => set("intro", html)} />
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
              <img src={src} alt="" className="h-28 w-28 rounded-xl object-cover" />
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

      <div className="flex items-center gap-4">
        <button className={btnCls}>Guardar</button>
        <span className="text-sm text-neutral-600">{status}</span>
      </div>
    </form>
  );
}
