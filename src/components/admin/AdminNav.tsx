"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/app/admin/actions";

const I = (d: string) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const NAV = [
  { href: "/admin", label: "Proyectos", icon: I("M3 7h18M3 12h18M3 17h18") },
  { href: "/admin/categories", label: "Categorías", icon: I("M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z") },
  { href: "/admin/home", label: "Home", icon: I("M3 11l9-8 9 8M5 10v10h14V10") },
  { href: "/admin/about", label: "About", icon: I("M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7") },
  { href: "/admin/contact", label: "Contacto y redes", icon: I("M4 5h16v14H4zM4 7l8 6 8-6") },
  { href: "/admin/site", label: "Sitio (logo y favicon)", icon: I("M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z") },
  { href: "/admin/storage", label: "Almacenamiento", icon: I("M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5") },
  { href: "/admin/account", label: "Cuenta", icon: I("M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1l2-1.5-2-3.4-2.3 1a7 7 0 00-1.7-1L14.5 3h-4l-.4 3.1a7 7 0 00-1.7 1l-2.3-1-2 3.4L6.1 11a7 7 0 000 2l-2 1.5 2 3.4 2.3-1a7 7 0 001.7 1l.4 3.1h4l.4-3.1a7 7 0 001.7-1l2.3 1 2-3.4-2-1.5c.1-.3.1-.7.1-1z") },
];

export default function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" || pathname.startsWith("/admin/projects") : pathname.startsWith(href));

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const menu = (
    <div className="flex h-full flex-col">
      <div className="hidden px-6 pb-6 pt-7 md:block">
        <p className="font-display text-2xl font-bold tracking-[0.18em] uppercase">Mar</p>
        <p className="eyebrow mt-1 text-white/50">Panel de administración</p>
      </div>
      <nav className="flex-1 space-y-1 px-4 max-md:pt-4" aria-label="Admin">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.95rem] transition-all duration-300 ${
              active(n.href) ? "bg-white/[0.13] text-white" : "text-white/60 hover:translate-x-0.5 hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            {n.icon}
            {n.label}
          </Link>
        ))}
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.95rem] text-white/60 transition-all duration-300 hover:translate-x-0.5 hover:bg-white/[0.07] hover:text-white">
          {I("M7 17L17 7M8 7h9v9")}
          Ver sitio
        </Link>
      </nav>
      <div className="border-t border-white/15 px-6 py-5">
        <p className="truncate text-xs text-white/60">{email}</p>
        <form action={logout}>
          <button className="mt-2 text-sm text-white underline-offset-4 hover:underline">Salir</button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Escritorio: barra lateral fija a la izquierda */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-ink text-white md:block">{menu}</aside>

      {/* Móvil: barra superior + panel deslizante */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-ink px-4 text-white md:hidden">
        <span className="font-display text-lg font-bold tracking-[0.18em] uppercase">Mar</span>
        <button aria-label="Menú" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="-mr-2 p-2">
          <span className="block w-6 space-y-[6px]">
            <span className={`block h-px bg-current transition-transform ${open ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`block h-px bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`block h-px bg-current transition-transform ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>
      {open && <div className="fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto bg-ink text-white md:hidden">{menu}</div>}
    </>
  );
}
