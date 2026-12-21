import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { akunDariSesi, cookieName, tokenSesi, type Role } from "@/lib/auth/session";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export async function simpanSesi(user: { id: number; role: Role; updatedAt: Date }, remember = false) {
  const { token, maxAge } = await tokenSesi(user, remember);
  (await cookies()).set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", ...(remember && { maxAge }) });
}
export async function keluar() { (await cookies()).delete(cookieName); }

const sesiSaatIni = cache(async () => akunDariSesi((await cookies()).get(cookieName)?.value));
export const getPenggunaSaatIni = cache(async () => {
  const session = await sesiSaatIni();
  if (!session) return null;
  const { user } = session;
  return { id: String(user.id), role: user.role, nama_lengkap: user.namaLengkap, email: user.email,
    no_hp: user.noHp, instansi: user.instansi, foto_url: user.avatarUrl, terverifikasi: user.isVerified };
});
type Result = { ok: boolean; message: string; errors?: Record<string,string> };
const signedOut: Result = { ok: false, message: "Silakan masuk kembali." };
export async function updateProfil(input: { nama: string; email: string; no_hp: string }, role: Role = "peminjam"): Promise<Result> {
  const remember = (await sesiSaatIni())?.remember;
  const user = await getPenggunaSaatIni();
  if (user?.role !== role) return signedOut;
  const result = z.object({
    nama: z.string().trim().min(2).max(120), email: z.email().trim().toLowerCase().max(160),
    no_hp: z.string().trim().max(20).refine(no => !no || /^(?:\+62|62|0)8[1-9][0-9]{6,11}$/.test(no.replace(/[\s-]/g, ""))),
  }).safeParse(input);
  if (!result.success) return { ok: false, message: "Periksa kembali data profil.", errors: Object.fromEntries(result.error.issues.map(x => [x.path[0], "Nilai tidak valid."])) };
  const { nama, email, no_hp } = result.data;
  try {
    const updated = await prisma.pengguna.update({ where: { id: Number(user.id), role, isActive: true },
      data: { namaLengkap: nama, email, noHp: no_hp || null }, select: { id: true, role: true, updatedAt: true } });
    await simpanSesi(updated, remember);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      return { ok: false, message: "Email sudah digunakan.", errors: { email: "Gunakan email lain." } };
    throw error;
  }
  return { ok: true, message: "Profil berhasil diperbarui." };
}
export async function gantiKataSandi(input: { lama: string; baru: string; ulangi: string }, role: Role = "peminjam"): Promise<Result> {
  const remember = (await sesiSaatIni())?.remember;
  const user = await getPenggunaSaatIni();
  if (user?.role !== role) return signedOut;
  const data = z.object({ lama: z.string().min(1), baru: z.string().min(8).regex(/[A-Za-z]/).regex(/\d/).refine(s => Buffer.byteLength(s) <= 72), ulangi: z.string() })
    .refine(x => x.baru === x.ulangi, { path: ["ulangi"] }).safeParse(input);
  if (!data.success) return { ok: false, message: "Periksa kembali kata sandi.", errors: Object.fromEntries(data.error.issues.map(x => [x.path[0], "Kata sandi tidak valid atau tidak cocok."])) };
  const where = { id: Number(user.id), role, isActive: true };
  const account = await prisma.pengguna.findFirst({ where, select: { passwordHash: true } });
  if (!account || !await bcrypt.compare(data.data.lama, account.passwordHash)) return { ok: false, message: "Kata sandi saat ini tidak sesuai.", errors: { lama: "Periksa kata sandi saat ini." } };
  const updated = await prisma.pengguna.updateManyAndReturn({ where: { ...where, passwordHash: account.passwordHash },
    data: { passwordHash: await bcrypt.hash(data.data.baru, 12) }, select: { id: true, role: true, updatedAt: true } });
  if (!updated.length) return signedOut;
  await simpanSesi(updated[0], remember);
  return { ok: true, message: "Kata sandi berhasil diperbarui." };
}
