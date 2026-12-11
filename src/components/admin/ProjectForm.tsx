"use client";

import RichTextEditor from "@/components/admin/RichTextEditor";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getProjectAdmin, listCategoriesAdmin, saveProject } from "@/app/admin/actions";
import { slugify, toEmbedUrl } from "@/lib/video";
import { btnCls, btnGhost, Field, inputCls, UploadButton } from "./ui";
import type { Block, Category, Project } from "@/lib/types";

type Form = Omit<Project, "id" | "created_at" | "position">;
const EMPTY: Form = {
  title: "",
  slug: "",
  category_id: null,
  disciplines: "",
  description: "",
  cover_url: null,
  blocks: [],
  published: true,
  featured: false,
  hero_url: null,
  hero_mobile_url: null,
  hero_focus_x: 50,
  hero_focus_y: 50,
};

export default function ProjectForm({ id }: { id: string | null }) {
  const router = useRouter();
  const [form, setForm] = useState<Form>({ ...EMPTY, blocks: [] });
  const [cats, setCats] = useState<Category[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoErr, setVideoErr] = useState("");
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setCats(await listCategoriesAdmin());
      if (id) {
        const p = await getProjectAdmin(id);
        if (p) setForm(p);
        setLoading(false);
      }
    })();
    // Next conserva en memoria las páginas ya visitadas (y su estado) y las oculta al salir.
    // Al ocultarse se limpia: "Nuevo" vuelve en blanco y "Editar" vuelve a cargar los datos guardados.
    return () => {
      setSaving(false);
      setError("");
      setVideoUrl("");
      setVideoErr("");
      if (id) setLoading(true);
      else setForm({ ...EMPTY, blocks: [] });
    };
  }, [id]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const addImages = (urls: string[]) =>
    set("blocks", [...form.blocks, ...urls.map((url) => ({ id: crypto.randomUUID(), type: "image" as const, url }))]);

  function addVideo() {
    if (!toEmbedUrl(videoUrl)) return setVideoErr("Link no válido. Usá YouTube, Vimeo o Google Drive.");
    setVideoErr("");
    set("blocks", [...form.blocks, { id: crypto.randomUUID(), type: "video", url: videoUrl.trim() }]);
    setVideoUrl("");
  }

  function moveBlock(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= form.blocks.length) return;
    const b = [...form.blocks];
    [b[i], b[j]] = [b[j], b[i]];
    set("blocks", b);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return setError("Poné un título.");
    setSaving(true);
    setError("");
    const res = await saveProject(id, form);
    if (!res.ok) {
      setSaving(false);
      return setError(res.error);
    }
    router.push("/admin");
    router.refresh();
  }

  if (loading) return <p className="text-neutral-500">Cargando…</p>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <h1 className="font-display text-4xl font-medium tracking-tight">{id ? "Editar proyecto" : "Nuevo proyecto"}</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título">
          <input className={inputCls} value={form.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="Slug (URL)" hint="Se genera del título si lo dejás vacío.">
          <input className={inputCls} value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder={slugify(form.title)} />
        </Field>
        <Field label="Categoría">
          <select className={inputCls} value={form.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)}>
            <option value="">Sin categoría</option>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Disciplinas" hint="Ej: Art Direction, Branding, Photography">
          <input className={inputCls} value={form.disciplines} onChange={(e) => set("disciplines", e.target.value)} />
        </Field>
      </div>

      <Field plain label="Texto explicativo">
        <RichTextEditor value={form.description} onChange={(html) => set("description", html)} />
      </Field>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Portada (imagen o GIF animado)</h2>
        {form.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={form.cover_url} alt="" className="max-h-64 w-auto rounded-xl border border-neutral-200" />
        )}
        <div className="flex flex-wrap items-start gap-3">
          <UploadButton label={form.cover_url ? "Cambiar portada" : "Subir portada"} onUploaded={([u]) => set("cover_url", u)} />
          {form.cover_url && (
            <button type="button" className={btnGhost} onClick={() => set("cover_url", null)}>Quitar</button>
          )}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)] p-5">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
          <span className="text-sm font-medium">★ Destacado: mostrar en el slider de la Home</span>
        </label>
        {form.featured && (
          <div className="space-y-2">
            <p className="text-sm text-neutral-600">
              Imagen para el slider (opcional, horizontal, mín. 2000 px de ancho). Si no subís ninguna se usa la portada.
            </p>
            {form.hero_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.hero_url} alt="" className="max-h-40 w-auto rounded-xl border border-neutral-200" />
            )}
            <div className="flex flex-wrap items-start gap-3">
              <UploadButton label={form.hero_url ? "Cambiar imagen" : "Subir imagen horizontal"} onUploaded={([u]) => set("hero_url", u)} />
              {form.hero_url && (
                <button type="button" className={btnGhost} onClick={() => set("hero_url", null)}>Quitar</button>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Contenido (fotos y videos, en orden)</h2>
        <ul className="space-y-2">
          {form.blocks.map((b: Block, i) => (
            <li key={b.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)] p-2.5">
              <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100 text-xs text-neutral-500">
                {b.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  "VIDEO"
                )}
              </div>
              <p className="min-w-0 flex-1 basis-32 truncate text-sm text-neutral-600">
                {b.type === "video" ? b.url : `Foto ${i + 1}`}
              </p>
              <div className="flex gap-2">
                <button type="button" className={btnGhost} onClick={() => moveBlock(i, -1)} disabled={i === 0} aria-label="Subir">↑</button>
                <button type="button" className={btnGhost} onClick={() => moveBlock(i, 1)} disabled={i === form.blocks.length - 1} aria-label="Bajar">↓</button>
                <button type="button" className={`${btnGhost} text-red-600`} onClick={() => set("blocks", form.blocks.filter((x) => x.id !== b.id))}>Quitar</button>
              </div>
            </li>
          ))}
          {form.blocks.length === 0 && <li className="text-sm text-neutral-500">Sin contenido todavía.</li>}
        </ul>

        <UploadButton label="+ Agregar fotos" multiple onUploaded={addImages} />

        <div>
          <div className="flex gap-2">
            <input
              className={inputCls}
              placeholder="Link de YouTube, Vimeo o Google Drive"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
            <button type="button" className={btnGhost} onClick={addVideo}>+ Video</button>
          </div>
          {videoErr && <p className="mt-1 text-sm text-red-600">{videoErr}</p>}
          <p className="mt-1 text-xs text-neutral-500">Los videos de Drive deben estar compartidos como “cualquiera con el link”.</p>
        </div>
      </section>

      <label className="flex items-center gap-2">
        <input type="checkbox" checked={form.published} onChange={(e) => set("published", e.target.checked)} />
        <span className="text-sm">Publicado (visible en el sitio)</span>
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button className={btnCls} disabled={saving}>{saving ? "Guardando…" : "Guardar"}</button>
        <button type="button" className={btnGhost} onClick={() => router.push("/admin")}>Cancelar</button>
      </div>
    </form>
  );
}
