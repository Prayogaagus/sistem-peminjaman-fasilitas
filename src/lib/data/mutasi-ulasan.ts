import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getPenggunaSaatIni } from "./pengguna";

const id = z.int().min(1).max(2147483647);
const reviewSchema = z.object({ peminjamanId: id, rating: z.int().min(1).max(5),
  komentar: z.string().trim().max(1000).transform(value => value || null) });
type Result = { ok: true; slug: string } | { ok: false; message: string };
const forbidden = { ok: false, message: "Ulasan hanya dapat ditulis untuk peminjaman selesai milik Anda." } as const;

async function updateRating(tx: Prisma.TransactionClient, fasilitasId: number) {
  const stats = await tx.ulasan.aggregate({ where: { fasilitasId, isVisible: true }, _sum: { rating: true }, _count: true });
  const average = stats._count ? Math.round((stats._sum.rating ?? 0) * 10 / stats._count) / 10 : 0;
  await tx.fasilitas.update({ where: { id: fasilitasId }, data: { ratingAvg: average, reviewCount: stats._count }, select: { id: true } });
}
async function kunciFasilitas(tx: Prisma.TransactionClient, fasilitasId: number) {
  await tx.$queryRaw`SELECT id FROM fasilitas WHERE id = ${fasilitasId} FOR NO KEY UPDATE`;
}
async function simpanUlasan(penggunaId: number, input: unknown, edit: boolean): Promise<Result> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Pilih rating 1–5 dan masukkan komentar maksimal 1000 karakter." };
  const { peminjamanId, rating, komentar } = parsed.data;
  return prisma.$transaction(async tx => {
    const booking = await tx.peminjaman.findFirst({ where: { id: peminjamanId, penggunaId, status: "selesai",
      pengguna: { isActive: true, role: "peminjam" } },
      select: { fasilitasId: true, fasilitas: { select: { slug: true } } },
    });
    if (!booking) return forbidden;
    await kunciFasilitas(tx, booking.fasilitasId);
    const existing = await tx.ulasan.findUnique({ where: { peminjamanId }, select: { id: true, penggunaId: true, isVisible: true } });
    if (existing && existing.penggunaId !== penggunaId)
      return { ok: false, message: "Ulasan yang terhubung bukan milik akun Anda. Minta Admin memeriksa data peminjaman." };
    if (edit && !existing) return { ok: false, message: "Ulasan yang ingin diubah tidak ditemukan." };
    if (!edit && existing) return { ok: false, message: "Peminjaman ini sudah memiliki ulasan." };
    if (existing) await tx.ulasan.update({ where: { id: existing.id }, data: { rating, komentar } });
    else await tx.ulasan.create({ data: { peminjamanId, penggunaId, fasilitasId: booking.fasilitasId, rating, komentar } });
    await updateRating(tx, booking.fasilitasId);
    return { ok: true, slug: booking.fasilitas.slug };
  });
}

export async function createUlasan(input: unknown): Promise<Result> {
  const user = await getPenggunaSaatIni();
  return user ? simpanUlasan(Number(user.id), input, false) : forbidden;
}
export async function updateUlasan(input: unknown): Promise<Result> {
  const user = await getPenggunaSaatIni();
  return user ? simpanUlasan(Number(user.id), input, true) : forbidden;
}

// Server-side moderation entry point for an authenticated admin.
export async function aturVisibilitasUlasan(penggunaId: number, ulasanId: number, isVisible: boolean): Promise<Result> {
  return prisma.$transaction(async tx => {
    const admin = await tx.pengguna.findFirst({ where: { id: penggunaId, isActive: true, role: "admin" }, select: { id: true } });
    if (!admin) return { ok: false, message: "Akses moderasi ditolak." };
    const review = await tx.ulasan.findUnique({ where: { id: ulasanId }, select: { fasilitasId: true, fasilitas: { select: { slug: true } } } });
    if (!review) return { ok: false, message: "Ulasan tidak ditemukan." };
    await kunciFasilitas(tx, review.fasilitasId);
    await tx.ulasan.update({ where: { id: ulasanId }, data: { isVisible, changedBy: penggunaId }, select: { id: true } });
    await updateRating(tx, review.fasilitasId);
    return { ok: true, slug: review.fasilitas.slug };
  });
}
