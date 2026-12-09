"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SITE_NAME } from "@/lib/site";

const BG = "https://picsum.photos/seed/login-mar/1600/2000";
const underline =
  "w-full border-0 border-b border-black/30 bg-transparent px-0 py-3 text-lg font-display focus:border-black focus:outline-none focus:ring-0 placeholder:text-black/30";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const configured = !!process.env.NEXT_PUBLIC_SUPABASE_URL;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) return setError("Falta conectar Supabase (.env.local).");
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.signInWithPassword({ email, password });
    if (error) {
      setError("Email o contraseña incorrectos.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="grid min-h-svh md:grid-cols-[1.1fr_1fr] bg-white text-ink">
      {/* Imagen */}
      <div className="relative h-56 md:h-auto overflow-hidden bg-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BG} alt="" className="absolute inset-0 h-full w-full object-cover opacity-85" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
        <div className="relative flex h-full flex-col justify-between p-6 md:p-12 text-white">
          <span className="font-display text-xl md:text-2xl tracking-[0.18em] uppercase">{SITE_NAME}</span>
          <p className="hidden md:block font-display text-5xl lg:text-6xl italic font-light leading-[1.05] max-w-md">
            Tell the story, one frame at a time.
          </p>
        </div>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center px-6 py-14 md:px-14">
        <form onSubmit={submit} className="fade-up w-full max-w-sm">
          <p className="eyebrow opacity-60 mb-4">Studio access</p>
          <h1 className="font-display text-5xl md:text-6xl italic font-light leading-none mb-12">Welcome back</h1>

          <label className="block mb-8">
            <span className="eyebrow opacity-60">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              className={underline}
              placeholder="you@studio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block mb-10">
            <span className="eyebrow opacity-60">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              className={underline}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <p className="mb-6 text-sm text-red-700">{error}</p>}

          <button className="btn w-full cursor-pointer disabled:opacity-40" disabled={busy}>
            {busy ? "Entering…" : "Enter"}
          </button>
          <Link href="/" className="eyebrow mt-8 block text-center opacity-50 hover:opacity-100">
            ← Back to site
          </Link>
        </form>
      </div>
    </div>
  );
}
