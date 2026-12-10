import { prisma } from "@/lib/prisma";

// /favicon.ico lo piden navegadores y buscadores directamente: siempre apunta al favicon elegido en el panel.
export async function GET(req: Request) {
  let url: string | null = null;
  if (process.env.DATABASE_URL) {
    const a = await prisma.about.findUnique({ where: { id: 1 }, select: { faviconUrl: true } }).catch(() => null);
    url = a?.faviconUrl ?? null;
  }
  return new Response(null, {
    status: 307,
    headers: { location: new URL(url ?? "/default-favicon.ico", req.url).toString(), "cache-control": "public, max-age=300" },
  });
}
