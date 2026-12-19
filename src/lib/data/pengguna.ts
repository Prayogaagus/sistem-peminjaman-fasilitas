import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

const cookieName = "pkp_peminjam";
const issuer = "pkpvenue-peminjam";
function secret() {
  const key = process.env.SESSION_SECRET;
  if (!key || key.length < 32) throw new Error("Konfigurasikan SESSION_SECRET pada server.");
  return new TextEncoder().encode(key);
}
async function simpanSesi(id: number, updatedAt: Date) {
  const token = await new SignJWT({ versi: updatedAt.getTime() }).setSubject(String(id)).setIssuer(issuer)
    .setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("8h").sign(secret());
  (await cookies()).set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 8 * 3600 });
}
export async function masuk(email: string, password: string) {
  if (!email || !password || Buffer.byteLength(password) > 72) return false;
  const user = await prisma.pengguna.findFirst({ where: { email: email.trim().toLowerCase(), role: "peminjam", isActive: true },
    select: { id: true, passwordHash: true, updatedAt: true } });
  if (!user || !await bcrypt.compare(password, user.passwordHash)) return false;
  await simpanSesi(user.id, user.updatedAt);
  return true;
}
export async function keluar() { (await cookies()).delete(cookieName); }
export const getPenggunaSaatIni = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const key = secret();
  let claims;
  try { claims = (await jwtVerify(token, key, { algorithms: ["HS256"], issuer, requiredClaims: ["exp", "sub"] })).payload; }
  catch { return null; }
  const id = Number(claims.sub);
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) return null;
  const user = await prisma.pengguna.findFirst({ where: { id, role: "peminjam", isActive: true },
    select: { id: true, namaLengkap: true, email: true, noHp: true, instansi: true, isVerified: true, updatedAt: true } });
  if (!user || claims.versi !== user.updatedAt.getTime()) return null;
  return { id: String(user.id), nama_lengkap: user.namaLengkap, email: user.email, no_hp: user.noHp,
    instansi: user.instansi, terverifikasi: user.isVerified };
});
type Result = { ok: boolean; message: string; errors?: Record<string,string> };
const signedOut: Result = { ok: false, message: "Silakan masuk kembali." };
export async function updateProfil(input: { nama: string; email: string; no_hp: string }): Promise<Result> {
  const user = await getPenggunaSaatIni();
  if (!user) return signedOut;
  const result = z.object({
    nama: z.string().trim().min(2).max(120), email: z.email().trim().toLowerCase().max(160),
    no_hp: z.string().trim().max(20).refine(no => !no || /^(?:\+62|62|0)8[1-9][0-9]{6,11}$/.test(no.replace(/[\s-]/g, ""))),
  }).safeParse(input);
  if (!result.success) return { ok: false, message: "Periksa kembali data profil.", errors: Object.fromEntries(result.error.issues.map(x => [x.path[0], "Nilai tidak valid."])) };
  const { nama, email, no_hp } = result.data;
  try {
    const updated = await prisma.pengguna.update({ where: { id: Number(user.id), role: "peminjam", isActive: true },
      data: { namaLengkap: nama, email, noHp: no_hp || null }, select: { id: true, updatedAt: true } });
    await simpanSesi(updated.id, updated.updatedAt);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      return { ok: false, message: "Email sudah digunakan.", errors: { email: "Gunakan email lain." } };
    throw error;
  }
  return { ok: true, message: "Profil berhasil diperbarui." };
}
export async function gantiKataSandi(input: { lama: string; baru: string; ulangi: string }): Promise<Result> {
  const user = await getPenggunaSaatIni();
  if (!user) return signedOut;
  const data = z.object({ lama: z.string().min(1), baru: z.string().min(8).regex(/[A-Za-z]/).regex(/\d/).refine(s => Buffer.byteLength(s) <= 72), ulangi: z.string() })
    .refine(x => x.baru === x.ulangi, { path: ["ulangi"] }).safeParse(input);
  if (!data.success) return { ok: false, message: "Periksa kembali kata sandi.", errors: Object.fromEntries(data.error.issues.map(x => [x.path[0], "Kata sandi tidak valid atau tidak cocok."])) };
  const where = { id: Number(user.id), role: "peminjam" as const, isActive: true };
  const account = await prisma.pengguna.findFirst({ where, select: { passwordHash: true } });
  if (!account || !await bcrypt.compare(data.data.lama, account.passwordHash)) return { ok: false, message: "Kata sandi saat ini tidak sesuai.", errors: { lama: "Periksa kata sandi saat ini." } };
  const updated = await prisma.pengguna.updateManyAndReturn({ where: { ...where, passwordHash: account.passwordHash },
    data: { passwordHash: await bcrypt.hash(data.data.baru, 12) }, select: { id: true, updatedAt: true } });
  if (!updated.length) return signedOut;
  await simpanSesi(updated[0].id, updated[0].updatedAt);
  return { ok: true, message: "Kata sandi berhasil diperbarui." };
}
