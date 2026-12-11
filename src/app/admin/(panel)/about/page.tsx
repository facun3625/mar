"use client";

import RichTextEditor from "@/components/admin/RichTextEditor";
import { useEffect, useState } from "react";
import { getAboutAdmin, saveAbout } from "@/app/admin/actions";
import { btnCls, btnGhost, Field, inputCls, UploadButton } from "@/components/admin/ui";
import { EMPTY_ABOUT, type About } from "@/lib/types";

const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

const PDF_CONTENT = {
  title_top: "Portfolio",
  title_main: "Mar M.",
  roles: ["Brand & Graphic Designer", "Concept Developer", "Photographer"],
  intro:
    "<p>British designer and photographer based in London, with over 10 years of experience creating brand identities, developing creative concepts and producing photography and visual content. Since 2021, I’ve been working as a Creative Team Leader at Chiko Photography, leading a team that works on creative projects from concept to execution.</p>",
  side_label: "Selected work · 2026",
  skills_label: "Skills",
  projects_label: "Selected projects",
  skills: ["Higgsfield", "Figma", "Midjourney", "Adobe Illustrator", "Adobe Photoshop", "Adobe InDesign", "Adobe Premiere Pro", "Affinity Designer", "WordPress"],
  skill_groups: [
    { title: "Design", text: "Brand identity · Visual systems · Typography · Editorial · Web & UI · Art direction" },
    { title: "Image & Content", text: "Brand photography · Retouching · Video & reels editing · Social media content · AI imagery & video" },
  ],
  clients: ["Chiko Photography", "Chango Empanadas", "Hampstead Flower Market", "Dash Bowling Bar", "El Criminal"],
  phone: "07591 464679",
  email: "hello@marmendezphotographer.com",
};

export default function AboutAdmin() {
  const [a, setA] = useState<About>(EMPTY_ABOUT);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  const [rolesTxt, setRolesTxt] = useState("");
  const [skillsTxt, setSkillsTxt] = useState("");
  const [clientsTxt, setClientsTxt] = useState("");
  const [servicesTxt, setServicesTxt] = useState("");

  useEffect(() => {
    getAboutAdmin().then((data) => {
      setRolesTxt(data.roles.join("\n"));
      setSkillsTxt(data.skills.join("\n"));
      setClientsTxt(data.clients.join("\n"));
      setServicesTxt(data.services.join("\n"));
      setA(data);
      setLoading(false);
    });
  }, []);

  const set = <K extends keyof About>(k: K, v: About[K]) => setA((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Guardando…");
    const r = await saveAbout({ ...a, roles: lines(rolesTxt), skills: lines(skillsTxt), clients: lines(clientsTxt), services: lines(servicesTxt) });
    setStatus(r.ok ? "Guardado ✓" : `Error: ${r.error}`);
  }

  function loadFromPdf() {
    if (!confirm("Esto reemplaza los campos del About con el contenido del portfolio en PDF (no se guarda hasta que toques Guardar). ¿Seguir?")) return;
    const d = PDF_CONTENT;
    setA((x) => ({ ...x, ...d }));
    setRolesTxt(d.roles.join("\n"));
    setSkillsTxt(d.skills.join("\n"));
    setClientsTxt(d.clients.join("\n"));
    setServicesTxt("");
  }

  if (loading) return <p className="text-neutral-500">Cargando…</p>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-medium tracking-tight">About</h1>
        <button type="button" className={btnGhost} onClick={loadFromPdf}>Cargar contenido del portfolio PDF</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título grande — línea 1" hint="Ej: Portfolio"><input className={inputCls} value={a.title_top} onChange={(e) => set("title_top", e.target.value)} /></Field>
        <Field label="Título grande — línea 2" hint="Ej: Mar M."><input className={inputCls} value={a.title_main} onChange={(e) => set("title_main", e.target.value)} /></Field>
      </div>
      <Field label="Roles / profesiones" hint="Uno por línea. Ej: Brand & Graphic Designer">
        <textarea className={`${inputCls} min-h-24`} value={rolesTxt} onChange={(e) => setRolesTxt(e.target.value)} onBlur={() => set("roles", lines(rolesTxt))} />
      </Field>
      <Field plain label="Texto de presentación" hint="Dejá una línea en blanco entre párrafos. El primer párrafo también se muestra en el Home.">
        <RichTextEditor value={a.intro} onChange={(html) => set("intro", html)} />
      </Field>

      <fieldset className="space-y-4 rounded-2xl border border-neutral-200 p-5">
        <legend className="px-2 text-sm font-medium">Columna lateral</legend>
        <Field label="Texto vertical" hint="Ej: Selected work · 2026"><input className={inputCls} value={a.side_label} onChange={(e) => set("side_label", e.target.value)} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Título de skills"><input className={inputCls} value={a.skills_label} onChange={(e) => set("skills_label", e.target.value)} /></Field>
          <Field label="Título de proyectos"><input className={inputCls} value={a.projects_label} onChange={(e) => set("projects_label", e.target.value)} /></Field>
        </div>
        <Field label="Skills / herramientas" hint="Una por línea.">
          <textarea className={`${inputCls} min-h-32`} value={skillsTxt} onChange={(e) => setSkillsTxt(e.target.value)} onBlur={() => set("skills", lines(skillsTxt))} />
        </Field>

        <div className="space-y-3">
          <h3 className="text-sm font-medium">Grupos (ej. Design, Image &amp; Content)</h3>
          {a.skill_groups.map((g, i) => (
            <div key={i} className="space-y-2 rounded-xl bg-neutral-50 p-3">
              <input className={inputCls} placeholder="Título" value={g.title} onChange={(e) => set("skill_groups", a.skill_groups.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)))} />
              <textarea className={`${inputCls} min-h-16`} placeholder="Brand identity · Visual systems · Typography" value={g.text} onChange={(e) => set("skill_groups", a.skill_groups.map((x, k) => (k === i ? { ...x, text: e.target.value } : x)))} />
              <button type="button" className={`${btnGhost} text-red-600`} onClick={() => set("skill_groups", a.skill_groups.filter((_, k) => k !== i))}>Quitar grupo</button>
            </div>
          ))}
          <button type="button" className={btnGhost} onClick={() => set("skill_groups", [...a.skill_groups, { title: "", text: "" }])}>+ Agregar grupo</button>
        </div>

        <Field label="Proyectos destacados" hint="Uno por línea.">
          <textarea className={`${inputCls} min-h-24`} value={clientsTxt} onChange={(e) => setClientsTxt(e.target.value)} onBlur={() => set("clients", lines(clientsTxt))} />
        </Field>
      </fieldset>

      <Field label="Servicios y disciplinas (opcional)" hint="Uno por línea. Se muestra debajo del texto.">
        <textarea className={`${inputCls} min-h-24`} value={servicesTxt} onChange={(e) => setServicesTxt(e.target.value)} onBlur={() => set("services", lines(servicesTxt))} />
      </Field>
      <p className="text-xs text-neutral-500">Teléfono, email y redes se editan en «Contacto y redes».</p>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Imágenes del About (la primera es el retrato central; las demás van debajo)</h3>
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
