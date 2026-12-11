"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Social } from "@/lib/types";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/#work", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  );
}

export default function Header({ email, socials = [], logo }: { email?: string; socials?: Social[]; logo: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Texto claro sobre el hero y sobre el menú abierto (que es oscuro)
  const light = open || (pathname === "/" && !scrolled);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : href.includes("#") ? false : pathname.startsWith(href));

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        light ? "bg-transparent text-white [text-shadow:0_1px_14px_rgba(0,0,0,0.45)] [&_svg]:drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]" : "bg-[color-mix(in_srgb,var(--site-bg,#000)_90%,transparent)] text-[color:var(--site-fg,#fff)] backdrop-blur"
      }`}
    >
      <div className="mx-auto flex h-16 md:h-20 max-w-[1600px] items-center justify-between px-5 md:px-10">
        <Link href="/" className="font-logo text-xl md:text-2xl font-bold tracking-[0.18em] uppercase">
          {logo}
        </Link>

        <nav className="hidden md:flex gap-6" aria-label="Principal">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`font-display text-[length:var(--menu-size,18px)] font-semibold lowercase tracking-[0.04em] transition-opacity ${
                active(l.href) ? "opacity-100" : `${light ? "opacity-85" : "opacity-60"} hover:opacity-100`
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link href="/admin/login" aria-label="Acceso administrador" title="Acceso administrador" className={`flex items-center transition-opacity hover:opacity-100 ${light ? "opacity-85" : "opacity-60"}`}>
            <UserIcon />
          </Link>
        </nav>

        <div className="flex items-center md:hidden">
        <Link href="/admin/login" aria-label="Acceso administrador" onClick={() => setOpen(false)} className="p-2 opacity-80">
          <UserIcon />
        </Link>
        <button
          className="-mr-2 p-2"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="block w-6 space-y-[6px]">
            <span className={`block h-px bg-current transition-transform ${open ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`block h-px bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`block h-px bg-current transition-transform ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </span>
        </button>
        </div>
      </div>
    </header>

    {/* Menú móvil: pantalla completa. Va FUERA del <header> porque el backdrop-blur del header
        haría que este panel "fixed" se midiera contra el header y no contra la pantalla. */}
    {open && (
      <nav
        aria-label="Menú móvil"
        className="fade-up md:hidden fixed inset-0 z-[45] flex flex-col overflow-y-auto bg-[var(--site-bg,#000)] px-7 pb-8 pt-24 text-[color:var(--site-fg,#fff)]"
        style={{ animationDuration: "0.35s" }}
      >
        <ul className="my-auto">
          {LINKS.map((l, i) => (
            <li key={l.href} className="fade-up border-b border-current/15 last:border-b-0" style={{ animationDelay: `${0.08 + i * 0.09}s` }}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className={`flex items-baseline gap-4 py-4 font-display text-4xl font-light italic leading-none transition-opacity ${
                  active(l.href) ? "opacity-100" : "opacity-70 active:opacity-100"
                }`}
              >
                <span className="eyebrow w-5 shrink-0 text-[0.6rem] not-italic opacity-50">0{i + 1}</span>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="fade-up mt-10 space-y-4" style={{ animationDelay: "0.4s" }}>
          {email && (
            <a href={`mailto:${email}`} className="block break-all font-display text-lg italic opacity-90">
              {email}
            </a>
          )}
          {socials.filter((x) => x.label && x.url).length > 0 && (
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {socials
                .filter((x) => x.label && x.url)
                .map((x) => (
                  <li key={x.label + x.url}>
                    <a href={x.url} target="_blank" rel="noopener noreferrer" className="eyebrow opacity-60">
                      {x.label}
                    </a>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </nav>
    )}
    </>
  );
}
