import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionPayload = { adminId: string; email: string };

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) throw new Error("Falta SESSION_SECRET (mínimo 16 caracteres) en el .env");
  return new TextEncoder().encode(secret);
}

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(key());
}

export async function decrypt(session: string | undefined = "") {
  try {
    const { payload } = await jwtVerify(session, key(), { algorithms: ["HS256"] });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function createSession(adminId: string, email: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, await encrypt({ adminId, email }), {
    httpOnly: true,
    // Detrás de Nginx con HTTPS. Si probás por http (sin SSL) poné COOKIE_SECURE=false en el .env
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    expires: new Date(Date.now() + SESSION_DURATION_MS),
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession() {
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value;
  return value ? decrypt(value) : null;
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}

export { COOKIE_NAME };
