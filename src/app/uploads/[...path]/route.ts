import { readFile } from "fs/promises";
import path from "path";
import { UPLOAD_DIR } from "@/lib/storage";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

// Sirve los archivos subidos desde disco. (Next no sirve en runtime los archivos agregados
// después del build, por eso pasan por acá.) Nginx puede servirlos directo, ver DEPLOY.md.
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const full = path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR, ...parts);
  const ext = path.extname(full).slice(1).toLowerCase();
  // Evita salir de la carpeta de uploads (../) y tipos no permitidos
  if (!full.startsWith(path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR) + path.sep) || !TYPES[ext]) return new Response("Not found", { status: 404 });
  try {
    const file = await readFile(/*turbopackIgnore: true*/ full);
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": TYPES[ext], "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
