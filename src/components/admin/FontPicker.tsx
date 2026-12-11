"use client";

import { useEffect, useId, useState } from "react";
import { inputCls } from "@/components/admin/ui";

// Sugerencias; se puede escribir cualquier nombre de fonts.google.com
export const FONT_SUGGESTIONS = [
  "Cormorant Garamond", "Playfair Display", "Cinzel", "DM Serif Display", "Libre Baskerville", "EB Garamond", "Lora", "Bodoni Moda",
  "Fraunces", "Marcellus", "Abril Fatface", "Italiana", "Prata",
  "Inter", "Montserrat", "Poppins", "Raleway", "Jost", "Work Sans", "DM Sans", "Manrope", "Outfit", "Syne", "Space Grotesk",
  "Archivo", "Archivo Black", "Anton", "Bebas Neue", "Oswald", "Lato", "Open Sans", "Roboto", "Nunito", "Karla", "Josefin Sans",
  "Average", "Spectral", "Crimson Text", "Cormorant", "Great Vibes", "Pacifico", "Caveat",
];

const SAMPLE = "Mar Mendez — Photography & Branding";

export default function FontPicker({
  label,
  hint,
  value,
  onChange,
  placeholder,
  uppercase,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  uppercase?: boolean;
}) {
  const listId = useId();
  const [loaded, setLoaded] = useState("");

  // Carga la tipografía para la vista previa (con un pequeño retardo mientras se escribe)
  useEffect(() => {
    const n = value.trim();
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

  const active = loaded && loaded === value.trim();

  return (
    <div className="space-y-2">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{label}</span>
        <input className={inputCls} list={listId} value={value} placeholder={placeholder ?? "Por defecto"} onChange={(e) => onChange(e.target.value)} />
        <datalist id={listId}>
          {FONT_SUGGESTIONS.map((f) => (
            <option key={f} value={f} />
          ))}
        </datalist>
        {hint && <span className="mt-1 block text-xs text-neutral-500">{hint}</span>}
      </label>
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
