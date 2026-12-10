import "server-only";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/crypto";

export type R2Config = { account: string; key: string; secret: string; bucket: string; publicUrl: string };

let cache: { at: number; value: R2Config | null } | null = null;
export const clearStorageCache = () => {
  cache = null;
};

// La configuración del panel (base de datos) manda; si no hay, se usan las variables R2_* del .env.
export async function getR2Config(): Promise<R2Config | null> {
  if (cache && Date.now() - cache.at < 30_000) return cache.value;
  let value: R2Config | null = null;
  if (process.env.DATABASE_URL) {
    const s = await prisma.storage.findUnique({ where: { id: 1 } }).catch(() => null);
    if (s && s.accountId && s.accessKeyId && s.secretEnc && s.bucket && s.publicUrl) {
      value = { account: s.accountId, key: s.accessKeyId, secret: decryptSecret(s.secretEnc), bucket: s.bucket, publicUrl: s.publicUrl.replace(/\/+$/, "") };
    }
  }
  if (!value) {
    const e = process.env;
    if (e.R2_ACCOUNT_ID && e.R2_ACCESS_KEY_ID && e.R2_SECRET_ACCESS_KEY && e.R2_BUCKET && e.R2_PUBLIC_URL) {
      value = { account: e.R2_ACCOUNT_ID, key: e.R2_ACCESS_KEY_ID, secret: e.R2_SECRET_ACCESS_KEY, bucket: e.R2_BUCKET, publicUrl: e.R2_PUBLIC_URL.replace(/\/+$/, "") };
    }
  }
  cache = { at: Date.now(), value };
  return value;
}

// ¿Es una imagen subida por el panel? (en disco o en el bucket configurado)
export async function ownMedia(): Promise<(u: string | null | undefined) => u is string> {
  const base = (await getR2Config())?.publicUrl;
  return (u): u is string => !!u && (u.startsWith("/uploads/") || (!!base && u.startsWith(base + "/")));
}
