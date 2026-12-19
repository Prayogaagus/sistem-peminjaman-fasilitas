import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { Status } from "@/types/venue";
import { hariIniWIB, tambahHari, tanggalSQL, waktuWIB, WIB } from "@/lib/waktu";
import { getAturanPeminjaman } from "./aturan-peminjaman";

const bookingSelect = {
  id: true, kode: true, penggunaId: true, status: true, tanggal: true, jamMulai: true, jamSelesai: true,
  hargaPerJam: true, durasiJam: true, biayaLayanan: true, totalBiaya: true,
} as const;
type Booking = Prisma.PeminjamanGetPayload<{ select: typeof bookingSelect }>;
type Tx = Prisma.TransactionClient;
type Change = { id: number; status: "disetujui" | "ditolak" | "dibatalkan"; alasan?: string };
type Result = { ok: true } | { ok: false; message: string };
const unavailable = { ok: false, message: "Peminjaman tidak dapat diubah." } as const;

async function transition(tx: Tx, booking: Booking, next: Status, now: Date, changedBy: number | null, alasan?: string) {
  const updated = await tx.peminjaman.updateMany({
    where: { id: booking.id, status: booking.status },
    data: {
      status: next,
      ...((next === "disetujui" || next === "ditolak") && { processedBy: changedBy, processedAt: now }),
      ...(next === "ditolak" && { alasanPenolakan: alasan }),
      ...(next === "dibatalkan" && { alasanPembatalan: alasan, cancelledAt: now }),
    },
  });
  if (!updated.count) return false;

  await tx.logStatusPeminjaman.create({ data: {
    peminjamanId: booking.id, statusDari: booking.status, statusKe: next, changedBy, catatan: alasan, createdAt: now,
  } });
  if (next === "dibatalkan" || next === "ditolak") await tx.slotPeminjaman.deleteMany({ where: { peminjamanId: booking.id } });
  if (next === "selesai") await tx.struk.upsert({
    where: { peminjamanId: booking.id }, update: {},
    create: { peminjamanId: booking.id, nomorStruk: booking.kode, tanggalTerbit: new Date(hariIniWIB(now)),
      subtotal: booking.hargaPerJam * booking.durasiJam, biayaLayanan: booking.biayaLayanan, total: booking.totalBiaya },
  });
  return true;
}

// Call only with an actor authenticated by the server. The role is read from PostgreSQL.
export async function ubahStatusPeminjaman(penggunaId: number, change: Change): Promise<Result> {
  return prisma.$transaction(async tx => {
    const [actor, booking] = await Promise.all([
      tx.pengguna.findFirst({ where: { id: penggunaId, isActive: true }, select: { role: true } }),
      tx.peminjaman.findUnique({ where: { id: change.id }, select: bookingSelect }),
    ]);
    if (!actor || !booking || (actor.role !== "admin" && booking.penggunaId !== penggunaId)) return unavailable;
    const { status } = change;
    const alasan = change.alasan?.trim() || undefined;
    if (alasan && alasan.length > 300) return { ok: false, message: "Alasan maksimal 300 karakter." };
    const now = new Date();
    switch (status) {
      case "disetujui":
      case "ditolak":
        if (actor.role !== "admin" || booking.status !== "menunggu") return unavailable;
        if (status === "ditolak" && !alasan) return { ok: false, message: "Alasan penolakan wajib diisi." };
        break;
      case "dibatalkan": {
        if (booking.status !== "menunggu" && booking.status !== "disetujui") return unavailable;
        const { batas_pembatalan_hari } = await getAturanPeminjaman(tx);
        const date = tanggalSQL(booking.tanggal);
        if (date < tambahHari(hariIniWIB(now), batas_pembatalan_hari) || waktuWIB(date, booking.jamMulai.toISOString().slice(11, 19)) <= now) {
          return { ok: false, message: "Batas waktu pembatalan sudah lewat." };
        }
        break;
      }
      default:
        return unavailable;
    }
    return await transition(tx, booking, status, now, penggunaId, alasan) ? { ok: true } : unavailable;
  });
}

export async function sinkronkanStatusPeminjaman(now = new Date()) {
  const candidates = await prisma.$queryRaw<{ id: number }[]>`
    SELECT id FROM peminjaman
    WHERE (status = 'disetujui' AND ((tanggal + jam_mulai) AT TIME ZONE ${WIB}) <= ${now}::timestamptz)
       OR (status = 'berlangsung' AND ((tanggal + jam_selesai) AT TIME ZONE ${WIB}) <= ${now}::timestamptz)
    ORDER BY tanggal, jam_mulai, id LIMIT 100`;
  const counts = { diperiksa: candidates.length, berlangsung: 0, selesai: 0 };
  for (const { id } of candidates) {
    const result = await prisma.$transaction(async tx => {
      let booking = await tx.peminjaman.findUnique({ where: { id }, select: bookingSelect });
      const updated = { berlangsung: 0, selesai: 0 };
      if (!booking) return updated;
      const date = tanggalSQL(booking.tanggal);
      if (booking.status === "disetujui" && waktuWIB(date, booking.jamMulai.toISOString().slice(11, 19)) <= now) {
        if (!await transition(tx, booking, "berlangsung", now, null)) return updated;
        updated.berlangsung++;
        booking = { ...booking, status: "berlangsung" };
      }
      if (booking.status === "berlangsung" && waktuWIB(date, booking.jamSelesai.toISOString().slice(11, 19)) <= now &&
          await transition(tx, booking, "selesai", now, null)) updated.selesai++;
      return updated;
    });
    counts.berlangsung += result.berlangsung;
    counts.selesai += result.selesai;
  }
  return counts;
}
