"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { setSliderMobile } from "@/app/admin/actions";
import { btnCls, btnGhost, UploadButton } from "@/components/admin/ui";
import type { Project } from "@/lib/types";

type Mode = "crop" | "own";
const clamp = (n: number) => Math.min(100, Math.max(0, n));

// Cómo se ve el slider de la Home en celular, para un proyecto:
//  1) misma imagen horizontal: se arrastra para elegir qué parte queda a la vista
//  2) imagen vertical propia, subida aparte
export default function MobileFraming({ project, onClose, onSaved }: { project: Project; onClose: () => void; onSaved: () => void }) {
  const base = project.hero_url || project.cover_url || "";
  const [mode, setMode] = useState<Mode>(project.hero_mobile_url ? "own" : "crop");
  const [own, setOwn] = useState<string | null>(project.hero_mobile_url);
  const [pos, setPos] = useState({ x: project.hero_focus_x ?? 50, y: project.hero_focus_y ?? 50 });
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ sx: number; sy: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // Cuánto "sobra" de imagen (en px) en cada eje al cubrir el marco del celular
  function overflow() {
    const f = frame.current;
    if (!f || !nat) return { ox: 0, oy: 0, vis: 1 };
    const W = f.clientWidth;
    const H = f.clientHeight;
    const scale = Math.max(W / nat.w, H / nat.h);
    return { ox: nat.w * scale - W, oy: nat.h * scale - H, vis: W / (nat.w * scale) };
  }

  function down(e: React.PointerEvent) {
    if (mode !== "crop") return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, x: pos.x, y: pos.y };
  }
  function move(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const { ox, oy } = overflow();
    // Arrastrar la imagen hacia la derecha muestra lo que está más a la izquierda (y viceversa)
    setPos({
      x: ox > 1 ? clamp(d.x - ((e.clientX - d.sx) / ox) * 100) : 50,
      y: oy > 1 ? clamp(d.y - ((e.clientY - d.sy) / oy) * 100) : 50,
    });
  }
  const up = () => (drag.current = null);

  async function save() {
    setBusy(true);
    setErr("");
    const r = await setSliderMobile(project.id, { url: mode === "own" ? own : null, x: pos.x, y: pos.y });
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    onSaved();
  }

  // Fracción del ancho de la imagen que entra en el celular (marco 9:19,5 cubierto por la imagen)
  const vis = nat ? Math.min(1, 9 / 19.5 / (nat.w / nat.h)) : 1;
  const showWide = mode === "crop" && !!nat && nat.w / nat.h > 9 / 19.5;

  // Portal al <body>: el panel anima sus páginas con transform, y eso haría que un "fixed" se mida contra la página y no contra la pantalla.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="admin-enter flex max-h-[94svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl" role="dialog" aria-modal="true" aria-label="Slider en celular">
        <div className="flex shrink-0 items-start justify-between gap-4 px-6 pb-2 pt-6 sm:px-8 sm:pt-8">
          <div>
            <h2 className="font-display text-3xl font-medium">Slider en celular</h2>
            <p className="mt-1 text-sm text-neutral-500">{project.title}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100">✕</button>
        </div>

        {/* Zona con scroll: el título y los botones de abajo siempre quedan visibles */}
        <div className="grid min-h-0 flex-1 gap-8 overflow-y-auto px-6 py-4 sm:px-8 md:grid-cols-[auto_1fr]">
          {/* Celular de vista previa (se achica en pantallas bajas) */}
          <div className="mx-auto" style={{ width: "clamp(140px, calc((100svh - 340px) / 2.2), 230px)" }}>
            <div className="rounded-[2.2rem] bg-ink p-2 shadow-xl">
              <div
                ref={frame}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                className={`relative aspect-[9/19.5] touch-none select-none overflow-hidden rounded-[1.7rem] bg-neutral-800 ${mode === "crop" ? "cursor-grab active:cursor-grabbing" : ""}`}
              >
                {mode === "own" && own ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={own} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                ) : base ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={base}
                    alt=""
                    draggable={false}
                    onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: `${pos.x}% ${pos.y}%` }}
                  />
                ) : null}
                {mode === "own" && !own && (
                  <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-xs text-white/60">Sube una imagen vertical para verla acá</p>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-3 px-4 text-[0.6rem] uppercase tracking-[0.18em] text-white/80">{project.title}</div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-neutral-500">Así se ve en un celular</p>
          </div>

          {/* Opciones */}
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-2 rounded-full bg-neutral-100 p-1 text-sm">
              {([["crop", "Misma imagen"], ["own", "Otra imagen"]] as const).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-full px-4 py-2 transition ${mode === m ? "bg-white shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {mode === "crop" ? (
              <div className="space-y-4">
                <p className="text-sm text-neutral-600">
                  En el celular la pantalla es vertical, así que de la imagen horizontal solo entra una franja.{" "}
                  <strong className="font-medium text-neutral-900">Arrastra la imagen del celular</strong> para elegir cuál.
                </p>
                {showWide && base && (
                  <div>
                    <p className="mb-1.5 text-xs text-neutral-500">Imagen completa (el recuadro es lo que se ve en el celular)</p>
                    <div className="relative overflow-hidden rounded-xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={base} alt="" draggable={false} className="block w-full" />
                      <div className="absolute inset-y-0 left-0 bg-black/55" style={{ width: `${pos.x * (1 - vis)}%` }} />
                      <div className="absolute inset-y-0 right-0 bg-black/55" style={{ width: `${(100 - pos.x) * (1 - vis)}%` }} />
                      <div className="absolute inset-y-0 border-2 border-white" style={{ width: `${vis * 100}%`, left: `${pos.x * (1 - vis)}%` }} />
                    </div>
                  </div>
                )}
                <button type="button" className={btnGhost} onClick={() => setPos({ x: 50, y: 50 })}>Centrar</button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-neutral-600">
                  Sube una imagen pensada para celular. Mejor <strong className="font-medium text-neutral-900">vertical, 1080 × 1920 px</strong> (proporción 9:16). Se usa solo en pantallas de celular; en computadora sigue la horizontal.
                </p>
                <div className="flex flex-wrap items-start gap-3">
                  <UploadButton label={own ? "Cambiar imagen" : "Subir imagen vertical"} onUploaded={([u]) => setOwn(u)} />
                  {own && (
                    <button type="button" className={btnGhost} onClick={() => setOwn(null)}>Quitar</button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-neutral-100 px-6 py-4 sm:px-8">
          {err && <p className="mr-auto text-sm text-red-600">{err}</p>}
          <button type="button" className={btnGhost} onClick={onClose}>Cancelar</button>
          <button type="button" className={btnCls} disabled={busy || (mode === "own" && !own)} onClick={save}>{busy ? "Guardando…" : "Guardar"}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
