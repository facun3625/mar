import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_NAME, decrypt } from "@/lib/session";

const LOGIN = "/admin/login";

// Primera barrera: sin sesión válida no se entra a /admin (el layout y cada acción verifican otra vez).
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const session = await decrypt(request.cookies.get(COOKIE_NAME)?.value);

  if (path === LOGIN) {
    return session?.adminId ? NextResponse.redirect(new URL("/admin", request.url)) : NextResponse.next();
  }
  if (!session?.adminId) return NextResponse.redirect(new URL(LOGIN, request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
