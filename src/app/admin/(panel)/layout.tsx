import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import AdminNav from "@/components/admin/AdminNav";

export const metadata = { title: "Admin", robots: { index: false } };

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
      <AdminNav email={session.email ?? ""} />
      <main className="px-5 py-8 md:ml-64 md:px-12 md:py-12">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
