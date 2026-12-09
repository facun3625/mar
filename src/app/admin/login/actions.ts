"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

// Freno básico a la fuerza bruta: 5 intentos fallidos por email cada 15 minutos.
const attempts = new Map<string, { n: number; reset: number }>();
const MAX = 5;
const WINDOW = 15 * 60 * 1000;

export type LoginState = { error: string; email: string } | null;

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!process.env.DATABASE_URL) return { error: "Falta configurar la base de datos (DATABASE_URL).", email };

  const now = Date.now();
  const a = attempts.get(email);
  if (a && a.reset > now && a.n >= MAX) return { error: "Demasiados intentos. Probá de nuevo en unos minutos.", email };

  const admin = await prisma.adminUser.findUnique({ where: { email } });
  // Se compara siempre contra un hash (aunque el email no exista) para no revelar si existe.
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? "$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi");
  if (!admin || !ok) {
    attempts.set(email, { n: a && a.reset > now ? a.n + 1 : 1, reset: a && a.reset > now ? a.reset : now + WINDOW });
    return { error: "Email o contraseña incorrectos.", email };
  }
  attempts.delete(email);
  await createSession(admin.id, admin.email);
  redirect("/admin");
}
