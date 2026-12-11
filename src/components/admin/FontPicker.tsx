"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getFontList } from "@/app/admin/actions";
import { inputCls } from "@/components/admin/ui";
import { FONT_FALLBACK, isSystemFont, type FontOption } from "@/lib/fonts";

const SAMPLE = "Mar Mendez — Photography & Branding";

// La lista completa se pide una sola vez y se comparte entre los selectores
let listPromise: Promise<FontOption[]> | null = null;
const loadList = () => (listPromise ??= getFontList().catch(() => { listPromise = null; return FONT_FALLBACK; }));

export default function FontPicker({
  label,
  hint,
  value,
  onChange,
  uppercase,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  uppercase?: boolean;
}) {
  const [list, setList] = useState<FontOption[]>(FONT_FALLBACK);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadList().then(setList);
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const q = value.trim().toLowerCase();
  const shown = useMemo(() => {
    const m = q ? list.filter((f) => f.name.toLowerCase().includes(q)) : list;
    return m.slice(0, 60);
  }, [list, q]);

  // Carga la tipografía para la vista previa (con un pequeño retardo mientras se escribe)
  useEffect(() => {
    const n = value.trim();
    if (isSystemFont(n)) return;
    if (!/^[A-Za-z0-9][A-Za-z0-9 ]{1,40}$/.test(n)) return;
    const t = setTimeout(() => {
      const id = `gf-${n.replace(/\s+/g, "-")}`;
      if (!document.getElementById(id)) {
        const l = document.createElement("link");
        l.id = id;
        l.rel = "stylesheet";
        l.href = `https://fonts.googleapis.com/css2?family=${n.replace(/\s+/g, "+")}&display=swap`;
        document.head.appendChild(l);
      }
      setLoaded(n);
    }, 400);
    return () => clearTimeout(t);
  }, [value]);

  const active = isSystemFont(value) || (loaded && loaded === value.trim());

  return (
    <div className="space-y-2" ref={box}>
      <div className="relative">
        <span className="mb-1.5 block text-sm font-medium">{label}</span>
        <input
          className={inputCls}
          value={value}
          placeholder="Por defecto — escribí para buscar"
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
        />
        {open && shown.length > 0 && (
          <ul className="absolute left-0 right-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-xl">
            {shown.map((f) => (
              <li key={f.name}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-neutral-100"
                  onClick={() => {
                    onChange(f.name);
                    setOpen(false);
                  }}
                >
                  <span>{f.name}</span>
                  <span className="text-xs text-neutral-400">{f.cat}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {hint && <span className="mt-1 block text-xs text-neutral-500">{hint}</span>}
      </div>
      <div className="rounded-2xl border border-neutral-200/80 bg-white px-5 py-3 shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
        <p
          className={`text-2xl ${uppercase ? "uppercase tracking-[0.18em] font-bold" : ""}`}
          style={active ? { fontFamily: `"${value.trim()}", serif` } : undefined}
        >
          {SAMPLE}
        </p>
        {value.trim() && !active && <p className="mt-1 text-xs text-neutral-400">Cargando vista previa…</p>}
      </div>
    </div>
  );
}
