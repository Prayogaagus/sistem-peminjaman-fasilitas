import { NextResponse, type NextRequest } from "next/server";
import { akunDariSesi, cookieName } from "@/lib/auth/session";
import { tujuanMasuk } from "@/lib/auth/destination";

export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const authPage = pathname === "/masuk" || pathname === "/daftar";
  const session = await akunDariSesi(request.cookies.get(cookieName)?.value);
  const redirect = (path: string) => NextResponse.redirect(new URL(path, request.url), 303);
  if (authPage) return session ? redirect(tujuanMasuk(session.user.role, searchParams.get("next") ?? undefined)) : NextResponse.next();

  if (!session) return redirect("/masuk?next=" + encodeURIComponent(pathname + search));
  if (/^\/admin(\/|$)/i.test(pathname) && session.user.role !== "admin") return redirect("/beranda");
  if (/^\/(profil|peminjaman)(\/|$)/.test(pathname) && session.user.role === "admin") return redirect("/Admin");
  return NextResponse.next();
}

export const config = { matcher: ["/profil/:path*", "/peminjaman/:path*", "/Admin/:path*", "/masuk", "/daftar", "/keluar"] };
