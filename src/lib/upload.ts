// Subida desde el navegador: manda el archivo a /api/upload (solo con sesión de admin).
// El destino real (disco hoy, R2 mañana) se resuelve en src/lib/storage.ts.
export const MAX_MB = 10;

export async function uploadFile(file: File): Promise<string> {
  if (file.size > MAX_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" pesa más de ${MAX_MB} MB. Comprimilo antes de subirlo.`);
  }
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !json.url) throw new Error(json.error || "No se pudo subir la imagen.");
  return json.url;
}
