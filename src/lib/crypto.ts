import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

// Cifrado simple (AES-256-GCM) para guardar secretos en la base. La clave sale de SESSION_SECRET.
const key = () => createHash("sha256").update(process.env.SESSION_SECRET ?? "").digest();

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64")).join(".");
}

export function decryptSecret(token: string): string {
  try {
    const [iv, tag, enc] = token.split(".").map((p) => Buffer.from(p, "base64"));
    const d = createDecipheriv("aes-256-gcm", key(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
  } catch {
    return "";
  }
}
