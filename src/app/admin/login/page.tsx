"use client";

import Link from "next/link";
import { useActionState, useSyncExternalStore } from "react";
import { login } from "./actions";
import { SITE_NAME } from "@/lib/site";

const BG = "https://picsum.photos/seed/login-mar/1600/2000";
const underline =
  "w-full border-0 border-b border-black/30 bg-transparent px-0 py-3 text-lg font-display focus:border-black focus:outline-none focus:ring-0 placeholder:text-black/30";

const KEY = "mar_admin_email";
const noop = () => () => {};

export default function LoginPage() {
  // "Recordar usuario": el email se guarda solo en este navegador (nunca la contraseña)
  const saved = useSyncExternalStore(noop, () => localStorage.getItem(KEY) ?? "", () => "");
  const [state, action, pending] = useActionState(login, null);

  return (
    <div className="grid min-h-svh md:grid-cols-[1.1fr_1fr] bg-white text-ink">
      {/* Imagen */}
      <div className="relative h-56 md:h-auto overflow-hidden bg-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BG} alt="" className="absolute inset-0 h-full w-full object-cover opacity-85" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
        <div className="relative flex h-full flex-col justify-between p-6 md:p-12 text-white">
          <span className="font-display text-xl md:text-2xl tracking-[0.18em] uppercase">{SITE_NAME}</span>
        </div>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center px-6 py-14 md:px-14">
        <form
          action={action}
          onSubmit={(e) => {
            const f = new FormData(e.currentTarget);
            if (f.get("remember")) localStorage.setItem(KEY, String(f.get("email") ?? "").trim());
            else localStorage.removeItem(KEY);
          }}
          className="fade-up w-full max-w-sm">
          <p className="eyebrow opacity-60 mb-4">Studio access</p>
          <h1 className="font-display text-5xl md:text-6xl italic font-light leading-none mb-12">Welcome back</h1>

          <label className="block mb-8">
            <span className="eyebrow opacity-60">Email</span>
            <input
              name="email"
              defaultValue={state?.email || saved}
              type="email"
              required
              autoComplete="email"
              className={underline}
              placeholder="you@studio.com"
            />
          </label>
          <label className="block mb-8">
            <span className="eyebrow opacity-60">Password</span>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className={underline}
              placeholder="••••••••"
            />
          </label>

          <label className="mb-8 flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" name="remember" defaultChecked={!!saved} className="h-4 w-4 accent-black" />
            <span className="eyebrow opacity-70">Recordar usuario</span>
          </label>

          {state?.error && <p className="mb-6 text-sm text-red-700">{state.error}</p>}

          <button className="btn w-full cursor-pointer disabled:opacity-40" disabled={pending}>
            {pending ? "Entering…" : "Enter"}
          </button>
          <Link href="/" className="eyebrow mt-8 block text-center opacity-50 hover:opacity-100">
            ← Back to site
          </Link>
        </form>
      </div>
    </div>
  );
}
