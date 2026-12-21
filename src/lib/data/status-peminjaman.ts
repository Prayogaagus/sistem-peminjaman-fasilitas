import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { kesalahanAlasanAdmin, tujuanStatusAdmin, type TujuanStatusAdmin } from "@/lib/status-peminjaman-admin";
import type { Status } from "@/types/venue";
import { hariIniWIB, hariISO, jamSQL, tambahHari, tanggalSQL, waktuWIB, WIB } from "@/lib/waktu";
import { getAturanPeminjaman } from "./aturan-peminjaman";
import { kunciFasilitas } from "./kunci-fasilitas";

const bookingSelect = {
  id: true, kode: true, penggunaId: true, fasilitasId: true, status: true, tanggal: true, jamMulai: true, jamSelesai: true,
  hargaPerJam: true, durasiJam: true, biayaLayanan: true, totalBiaya: true, fasilitas: { select: { slug: true } },
} as const;
type Booking = Prisma.PeminjamanGetPayload<{ select: typeof bookingSelect }>;
type Tx = Prisma.TransactionClient;
type Change = { id: number; alasan?: string } & (
  { status: TujuanStatusAdmin; statusSebelumnya: Status } | { status: "dibatalkan"; statusSebelumnya?: never }
);
type Result = { ok: true; kode: string; slug: string; status: Status } | { ok: false; message: string };
const unavailable = { ok: false, message: "Peminjaman tidak dapat diubah." } as const;
const stale = { ok: false, message: "Status sudah diubah, muat ulang halaman" } as const;

async function transition(tx: Tx, booking: Booking, next: Status, now: Date, changedBy: number | null, alasan?: string, admin = false) {
  const updated = await tx.peminjaman.updateMany({
    where: { id: booking.id, status: booking.status },
    data: {
      status: next,
      ...(admin && {
        processedBy: changedBy, processedAt: now,
        alasanPenolakan: next === "ditolak" ? alasan : null,
        alasanPembatalan: next === "dibatalkan" ? alasan : null,
        cancelledAt: next === "dibatalkan" ? now : null,
        catatanAdmin: next === "disetujui" || next === "menunggu" ? alasan ?? null : null,
      }),
      ...(next === "dibatalkan" && { alasanPembatalan: alasan, cancelledAt: now }),
    },
  });
  if (!updated.count) return false;

  await tx.logStatusPeminjaman.create({ data: {
    peminjamanId: booking.id, statusDari: booking.status, statusKe: next, changedBy, catatan: alasan, createdAt: now,
  } });
  if (next === "dibatalkan" || next === "ditolak") await tx.slotPeminjaman.deleteMany({ where: { peminjamanId: booking.id } });
  if (next === "disetujui" || next === "selesai") await tx.struk.upsert({
    where: { peminjamanId: booking.id }, update: {},
    create: { peminjamanId: booking.id, nomorStruk: booking.kode, tanggalTerbit: new Date(hariIniWIB(now)),
      subtotal: booking.hargaPerJam * booking.durasiJam, biayaLayanan: booking.biayaLayanan, total: booking.totalBiaya },
  });
  return true;
}

function slotJadwal(booking: Booking) {
  const start = booking.jamMulai.getUTCHours();
  const end = booking.jamSelesai.getUTCHours() + (booking.jamSelesai.getUTCMinutes() ? 1 : 0);
  return { start, end };
}

async function bentrokSlot(tx: Tx, booking: Booking) {
  const { start, end } = slotJadwal(booking);
  const slots = await tx.slotPeminjaman.findMany({
    where: { fasilitasId: booking.fasilitasId, tanggalSlot: booking.tanggal, jamSlot: { gte: start, lt: end }, peminjamanId: { not: booking.id } },
    select: { peminjaman: { select: { kode: true, namaAcara: true } } }, orderBy: { jamSlot: "asc" },
  });
  return [...new Set(slots.map(({ peminjaman }) => `${peminjaman.kode} (${peminjaman.namaAcara})`))];
}

function konflik(rincian: string[]) {
  return { ok: false, message: ["Jam sudah dipesan/ditutup", ...rincian].join(". ") } as const;
}

class SlotBerbenturan extends Error {
  constructor(readonly booking: Booking) { super("Slot peminjaman berbenturan"); }
}

// Call only with an actor authenticated by the server. The role is read from PostgreSQL.
export async function ubahStatusPeminjaman(penggunaId: number, change: Change): Promise<Result> {
  try {
    return await prisma.$transaction(async tx => {
      const viaAdmin = change.statusSebelumnya !== undefined;
      if (viaAdmin) {
        const target = await tx.peminjaman.findUnique({ where: { id: change.id }, select: { fasilitasId: true } });
        if (!target || !await kunciFasilitas(tx, target.fasilitasId)) return unavailable;
      }
      const actor = await tx.pengguna.findFirst({ where: { id: penggunaId, isActive: true }, select: { role: true } });
      const booking = await tx.peminjaman.findUnique({ where: { id: change.id }, select: bookingSelect });
      if (!actor || !booking) return unavailable;
      const { status } = change;
      const alasan = change.alasan?.trim() || undefined;
      if (alasan && alasan.length > 300) return { ok: false, message: "Alasan maksimal 300 karakter." };
      const now = new Date();
      const date = tanggalSQL(booking.tanggal);
      const pulihkanSlot = viaAdmin && (booking.status === "ditolak" || booking.status === "dibatalkan");

      if (viaAdmin) {
        if (actor.role !== "admin") return unavailable;
        if (booking.status !== change.statusSebelumnya) return stale;
        if (!tujuanStatusAdmin[booking.status].includes(status)) return unavailable;
        const error = kesalahanAlasanAdmin(status, alasan ?? "");
        if (error) return { ok: false, message: error };

        if (status === "disetujui" || pulihkanSlot) {
          const venue = await tx.fasilitas.findUnique({ where: { id: booking.fasilitasId }, select: {
            status: true, jamOperasional: { where: { hari: hariISO(date), isOpen: true }, select: { jamBuka: true, jamTutup: true } },
            jadwalDitutup: { where: { startAt: { lt: waktuWIB(date, jamSQL(booking.jamSelesai)) },
              endAt: { gt: waktuWIB(date, jamSQL(booking.jamMulai)) } }, select: { alasan: true }, orderBy: { startAt: "asc" }, take: 1 },
          } });
          const bentrok = await bentrokSlot(tx, booking);
          const hours = venue?.jamOperasional[0];
          const ditutup = venue?.jadwalDitutup[0];
          if (ditutup) bentrok.push(ditutup.alasan ? `Penutupan: ${ditutup.alasan}` : "Jadwal ditutup oleh admin");
          if (bentrok.length) return konflik(bentrok);
          if (venue?.status !== "aktif" || !hours || hours.jamBuka > booking.jamMulai || hours.jamTutup < booking.jamSelesai) {
            return konflik(["Jadwal berada di luar jam operasional fasilitas"]);
          }
        }
      } else {
        if (booking.penggunaId !== penggunaId || (booking.status !== "menunggu" && booking.status !== "disetujui")) return unavailable;
        const { batas_pembatalan_hari } = await getAturanPeminjaman(tx);
        if (date < tambahHari(hariIniWIB(now), batas_pembatalan_hari) || waktuWIB(date, jamSQL(booking.jamMulai)) <= now) {
          return { ok: false, message: "Batas waktu pembatalan sudah lewat." };
        }
      }

      if (!await transition(tx, booking, status, now, penggunaId, alasan, viaAdmin)) return viaAdmin ? stale : unavailable;
      if (pulihkanSlot) {
        const { start, end } = slotJadwal(booking);
        try {
          await tx.slotPeminjaman.createMany({ data: Array.from({ length: end - start }, (_, offset) => ({
            peminjamanId: booking.id, fasilitasId: booking.fasilitasId, tanggalSlot: booking.tanggal, jamSlot: start + offset,
          })) });
        } catch (error) {
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new SlotBerbenturan(booking);
          throw error;
        }
      }
      return { ok: true, kode: booking.kode, slug: booking.fasilitas.slug, status };
    });
  } catch (error) {
    if (error instanceof SlotBerbenturan) return konflik(await bentrokSlot(prisma, error.booking));
    throw error;
  }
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
