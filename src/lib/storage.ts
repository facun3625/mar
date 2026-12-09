import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

// ALMACENAMIENTO DE IMÁGENES
// Hoy: disco del VPS (carpeta UPLOAD_DIR, fuera de git). Se sirven desde /uploads/... (ver app/uploads).
// Para pasar a Cloudflare R2 solo hay que cambiar saveImage(): subir el buffer al bucket y devolver
// la URL pública. Nada más del proyecto depende de dónde viven los archivos.

export const MAX_MB = 10;
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "uploads");
const ALLOWED = ["jpg", "jpeg", "png", "webp", "gif", "avif"];
const MAX_WIDTH = 2400;

export class UploadError extends Error {}

export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_MB * 1024 * 1024) throw new UploadError(`"${file.name}" pesa más de ${MAX_MB} MB.`);
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!ALLOWED.includes(ext)) throw new UploadError("Formato no permitido. Usá JPG, PNG, WebP, AVIF o GIF.");

  let buffer: Buffer = Buffer.from(await file.arrayBuffer());

  // Los GIF se guardan tal cual para que sigan animados. El resto se orienta y se acota a 2400 px
  // de ancho para que el sitio no cargue fotos de 8 MB (la animación de WebP se conserva).
  if (ext !== "gif") {
    try {
      const fmt = ext === "jpg" ? "jpeg" : (ext as "jpeg" | "png" | "webp" | "avif");
      buffer = await sharp(buffer, { animated: ext === "webp" })
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .toFormat(fmt, { quality: 85 })
        .toBuffer();
    } catch {
      throw new UploadError(`"${file.name}" no es una imagen válida.`);
    }
  } else if (buffer.subarray(0, 3).toString("ascii") !== "GIF") {
    throw new UploadError(`"${file.name}" no es un GIF válido.`);
  }

  const dir = String(new Date().getFullYear());
  await mkdir(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, dir), { recursive: true });
  const name = `${crypto.randomUUID()}.${ext}`;
  await writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, dir, name), buffer);
  return `/uploads/${dir}/${name}`;
}
