import { createClient } from "./supabase/client";

export const MAX_MB = 10;

// Sube un archivo al bucket "media" y devuelve su URL pública.
// Los GIF/WebP animados se suben tal cual (sin optimizar) para que sigan animados.
export async function uploadFile(file: File): Promise<string> {
  if (file.size > MAX_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" pesa más de ${MAX_MB} MB. Comprimilo antes de subirlo.`);
  }
  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("media")
    .upload(path, file, { cacheControl: "31536000", contentType: file.type });
  if (error) throw error;
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}
