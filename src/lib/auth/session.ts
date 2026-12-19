import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

export const cookieName = "pkp_peminjam";
const issuer = "pkpvenue-peminjam";
export type Role = "admin" | "peminjam";

export function authSecret() {
  const key = process.env.AUTH_SECRET || process.env.SESSION_SECRET;
  if (!key || key.length < 32) throw new Error("Konfigurasikan AUTH_SECRET pada server.");
  return key;
}

export async function tokenSesi(user: { id: number; role: Role; updatedAt: Date }, remember: boolean) {
  const maxAge = remember ? 30 * 86400 : 8 * 3600;
  const token = await new SignJWT({ versi: user.updatedAt.getTime(), role: user.role, remember })
    .setSubject(String(user.id)).setIssuer(issuer).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime(Math.floor(Date.now() / 1000) + maxAge)
    .sign(new TextEncoder().encode(authSecret()));
  return { token, maxAge };
}

export async function akunDariSesi(token?: string) {
  if (!token) return null;
  const key = new TextEncoder().encode(authSecret());
  let claims;
  try {
    claims = (await jwtVerify(token, key, { algorithms: ["HS256"], issuer, requiredClaims: ["sub", "exp"] })).payload;
  } catch {
    return null;
  }
  const id = Number(claims.sub);
  const role = claims.role;
  if (!Number.isInteger(id) || id < 1 || id > 2147483647 || (role !== "admin" && role !== "peminjam")) return null;

  const user = await prisma.pengguna.findFirst({ where: { id, role, isActive: true },
    select: { id: true, role: true, namaLengkap: true, email: true, noHp: true, instansi: true,
      avatarUrl: true, isVerified: true, updatedAt: true },
  });
  if (!user || claims.versi !== user.updatedAt.getTime()) return null;
  return { user, remember: claims.remember === true };
}
