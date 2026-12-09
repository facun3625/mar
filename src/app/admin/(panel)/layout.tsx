import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import LogoutButton from "@/components/admin/LogoutButton";

export const metadata = { title: "Admin", robots: { index: false } };

const NAV = [
  { href: "/admin", label: "Proyectos" },
  { href: "/admin/categories", label: "Categorías" },
  { href: "/admin/about", label: "Home y About" },
  { href: "/admin/account", label: "Cuenta" },
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8 text-neutral-500">Cargando…</p>}>
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}

async function Guarded({ children }: { children: React.ReactNode }) {
  if (!process.env.DATABASE_URL || !process.env.SESSION_SECRET) {
    return (
      <p className="p-8">
        Falta configurar el servidor: completá <code>DATABASE_URL</code> y <code>SESSION_SECRET</code> en el <code>.env</code>{" "}
        (ver <code>.env.example</code>).
      </p>
    );
  }
  const session = await getSession();
  if (!session?.adminId) redirect("/admin/login");

  return (
    <div className="min-h-svh bg-neutral-50 text-neutral-900 font-sans">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="font-semibold">Admin</span>
          <nav className="flex flex-1 flex-wrap gap-x-5 gap-y-1 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:underline">
                {n.label}
              </Link>
            ))}
            <Link href="/" target="_blank" className="text-neutral-500 hover:underline">
              Ver sitio ↗
            </Link>
          </nav>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 md:py-10">{children}</main>
    </div>
  );
}
