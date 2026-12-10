import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getR2Config, type R2Config } from "@/lib/storage-config";

// ALMACENAMIENTO DE IMÁGENES
// Con R2 configurado (panel → Almacenamiento, o variables R2_* del .env), las imágenes nuevas van a Cloudflare R2 y se guarda su URL pública.
// Sin ellas, van al disco del VPS (UPLOAD_DIR) y se sirven desde /uploads/... (ver app/uploads).
// Las imágenes ya subidas a disco siguen funcionando: se pueden mezclar.

let client: { sig: string; c: S3Client } | null = null;
export function s3For(cfg: R2Config) {
  const sig = [cfg.account, cfg.key, cfg.secret].join("|");
  if (client?.sig !== sig)
    client = {
      sig,
      c: new S3Client({
        region: "auto",
        endpoint: `https://${cfg.account}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId: cfg.key, secretAccessKey: cfg.secret },
      }),
    };
  return client.c;
}
const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif" };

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
  const r2 = await getR2Config();
  if (r2) {
    const key = `${dir}/${crypto.randomUUID()}.${ext}`;
    await s3For(r2).send(
      new PutObjectCommand({ Bucket: r2.bucket, Key: key, Body: buffer, ContentType: MIME[ext], CacheControl: "public, max-age=31536000, immutable" }),
    );
    return `${r2.publicUrl}/${key}`;
  }
  await mkdir(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, dir), { recursive: true });
  const name = `${crypto.randomUUID()}.${ext}`;
  await writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, dir, name), buffer);
  return `/uploads/${dir}/${name}`;
}
