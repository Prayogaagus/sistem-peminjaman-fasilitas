import "server-only";
import { prisma } from "@/lib/prisma";
export async function getUlasanFasilitas(fasilitasId: number) {
  const rows = await prisma.ulasan.findMany({ where: { fasilitasId, isVisible: true, fasilitas: { status: "aktif" } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, rating: true, komentar: true, createdAt: true, pengguna: { select: { namaLengkap: true } } } });
  const ulasan = rows.map(({ id, rating, komentar, createdAt, pengguna }) => ({
    id, rating, komentar, dibuat_pada: createdAt.toISOString(), pengguna: { nama_lengkap: pengguna.namaLengkap },
  }));
  const counts = [0, 0, 0, 0, 0, 0];
  for (const { rating } of rows) counts[rating]++;
  return { ulasan, rating_distribution: [5, 4, 3, 2, 1].map(rating => ({ rating, jumlah: counts[rating] })) };
}

export { createUlasan, updateUlasan, sembunyikanUlasan } from "./mutasi-ulasan";
