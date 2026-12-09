"use client";

import { useRef, useState } from "react";
import { MAX_MB, uploadFile } from "@/lib/upload";

export const inputCls =
  "w-full border border-neutral-300 bg-white px-3 py-2.5 text-base focus:border-black focus:outline-none";
export const btnCls =
  "inline-flex items-center justify-center bg-black px-4 py-2.5 text-sm text-white hover:bg-neutral-700 disabled:opacity-40";
export const btnGhost =
  "inline-flex items-center justify-center border border-neutral-300 px-3 py-2 text-sm hover:border-black disabled:opacity-40";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-neutral-500">{hint}</span>}
    </label>
  );
}

// Botón de subida de archivos (uno o varios). Acepta GIF animados.
export function UploadButton({
  label,
  multiple,
  onUploaded,
}: {
  label: string;
  multiple?: boolean;
  onUploaded: (urls: string[]) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const urls: string[] = [];
      for (const f of files) urls.push(await uploadFile(f));
      onUploaded(urls);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        multiple={multiple}
        hidden
        onChange={onChange}
      />
      <button type="button" className={btnGhost} disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? "Subiendo…" : label}
      </button>
      <p className="mt-1 text-xs text-neutral-500">JPG, PNG, WebP o GIF animado · máx. {MAX_MB} MB por archivo</p>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
