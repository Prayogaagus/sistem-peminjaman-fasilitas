import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hariIniWIB, hariISO, tambahHari, tanggalValid, waktuWIB } from "@/lib/waktu";
import type { PengajuanResult } from "@/types/venue";
import { getAturanPeminjaman } from "./aturan-peminjaman";
import { kunciFasilitasDariSlug } from "./kunci-fasilitas";

const hour = z.string().regex(/^(?:[01]\d|2[0-3]):00$/);
const inputSchema = z.object({
  fasilitas: z.string().trim().min(1).max(180),
  nama_peminjam: z.string().trim().min(2).max(120),
  no_hp: z.string().trim().max(32).transform(v => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(?:\+62|62|0)8[1-9][0-9]{6,11}$/)),
  email: z.string().trim().max(160).pipe(z.email()),
  nama_acara: z.string().trim().min(2).max(200),
  jenis_acara_id: z.int().min(1).max(2147483647),
  jumlah_peserta: z.int().min(1).max(2147483647),
  deskripsi_acara: z.string().trim().max(3000),
  tanggal: z.string().refine(value => Boolean(tanggalValid(value))),
  jam_mulai: hour,
  jam_selesai: hour,
  setuju_ketentuan: z.literal(true),
});
const fieldMessages: Record<string, string> = {
  fasilitas: "Pilih fasilitas yang valid.", nama_peminjam: "Masukkan nama lengkap (2–120 karakter).",
  no_hp: "Masukkan nomor HP Indonesia yang valid.", email: "Masukkan email yang valid.",
  nama_acara: "Masukkan nama acara (2–200 karakter).", jenis_acara_id: "Pilih jenis acara.",
  jumlah_peserta: "Masukkan jumlah peserta yang valid.", deskripsi_acara: "Deskripsi maksimal 3000 karakter.",
  tanggal: "Pilih tanggal yang valid.", jam: "Pilih jam yang valid.", setuju_ketentuan: "Setujui ketentuan sewa.",
};
function invalid(errors: Record<string, string>): PengajuanResult {
  return { ok: false, reason: "validation", message: "Periksa kembali isian permohonan.", errors };
}
class SlotSudahDipesan extends Error {}

export async function buatPeminjamanUntukPeminjam(penggunaId: number, input: unknown): Promise<PengajuanResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return invalid(Object.fromEntries(parsed.error.issues.map(issue => {
    const field = String(issue.path[0]).replace(/^jam_(mulai|selesai)$/, "jam");
    return [field, fieldMessages[field] ?? "Periksa isian Anda."];
  })));
  const x = parsed.data;
  const mulai = Number(x.jam_mulai.slice(0, 2));
  const selesai = Number(x.jam_selesai.slice(0, 2));
  const durasiJam = selesai - mulai;
  if (durasiJam < 1) return invalid({ jam: "Jam selesai harus setelah jam mulai." });
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await prisma.$transaction(async tx => {
      await kunciFasilitasDariSlug(tx, x.fasilitas);
      const [pengguna, jenis, venue, aturan] = await Promise.all([
        tx.pengguna.findFirst({ where: { id: penggunaId, isActive: true, role: "peminjam" }, select: { instansi: true } }),
        tx.jenisAcara.findUnique({ where: { id: x.jenis_acara_id }, select: { id: true } }),
        tx.fasilitas.findFirst({ where: { slug: x.fasilitas, status: "aktif" }, select: {
          id: true, hargaPerJam: true, kapasitas: true,
          jamOperasional: { where: { hari: hariISO(x.tanggal), isOpen: true }, select: { jamBuka: true, jamTutup: true } },
          jadwalDitutup: { where: {
            startAt: { lt: waktuWIB(x.tanggal, x.jam_selesai) }, endAt: { gt: waktuWIB(x.tanggal, x.jam_mulai) },
          }, select: { id: true }, take: 1 },
        } }),
        getAturanPeminjaman(tx),
      ]);
      const now = new Date();
      const today = hariIniWIB(now);
      if (!pengguna) return { ok: false, reason: "validation", message: "Silakan masuk kembali sebagai peminjam." };
      if (!jenis) return invalid({ jenis_acara_id: "Jenis acara tidak ditemukan." });
      if (!venue) return invalid({ fasilitas: "Fasilitas sudah tidak tersedia." });
      if (x.tanggal < tambahHari(today, aturan.min_pengajuan_hari_sebelum)) {
        return invalid({ tanggal: `Ajukan paling lambat ${aturan.min_pengajuan_hari_sebelum} hari sebelum acara.` });
      }
      if (x.jumlah_peserta > venue.kapasitas) return invalid({ jumlah_peserta: `Kapasitas maksimal ${venue.kapasitas} peserta.` });
      if (durasiJam > aturan.maks_durasi_jam) return invalid({ jam: `Durasi maksimal ${aturan.maks_durasi_jam} jam.` });

      const jamMulai = new Date(`1970-01-01T${x.jam_mulai}:00Z`);
      const jamSelesai = new Date(`1970-01-01T${x.jam_selesai}:00Z`);
      const schedule = venue.jamOperasional[0];
      if (!schedule || +jamMulai < +schedule.jamBuka || +jamSelesai > +schedule.jamTutup ||
          waktuWIB(x.tanggal, x.jam_mulai) <= now || venue.jadwalDitutup.length) {
        return invalid({ jam: "Pilih jam yang tersedia dalam jam operasional fasilitas." });
      }
      const biayaLayanan = aturan.biaya_layanan;
      const totalBiaya = venue.hargaPerJam * durasiJam + biayaLayanan;
      if (totalBiaya > 2147483647) return invalid({ jam: "Total biaya terlalu besar untuk durasi ini." });

      const tahun = today.slice(0, 4);
      const kode = `PKP-${tahun}-${randomBytes(5).toString("hex").toUpperCase()}`;
      const tanggal = new Date(x.tanggal);
      const booking = await tx.peminjaman.create({ data: {
        kode, penggunaId, fasilitasId: venue.id, jenisAcaraId: jenis.id, instansi: pengguna.instansi,
        namaPeminjam: x.nama_peminjam, noHp: x.no_hp, email: x.email, namaAcara: x.nama_acara,
        jumlahPeserta: x.jumlah_peserta, deskripsiAcara: x.deskripsi_acara || null, tanggal,
        jamMulai, jamSelesai, durasiJam, hargaPerJam: venue.hargaPerJam, biayaLayanan, totalBiaya,
      }, select: { id: true } });
      try {
        await tx.slotPeminjaman.createMany({ data: Array.from({ length: durasiJam }, (_, offset) => ({
          peminjamanId: booking.id, fasilitasId: venue.id, tanggalSlot: tanggal, jamSlot: mulai + offset,
        })) });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new SlotSudahDipesan();
        throw error;
      }
      await tx.logStatusPeminjaman.create({ data: { peminjamanId: booking.id, statusKe: "menunggu", changedBy: penggunaId } });
      return { ok: true, kode, total_biaya: String(totalBiaya) };
      });
    } catch (error) {
      if (error instanceof SlotSudahDipesan) return { ok: false, reason: "conflict", message: "Jam sudah dipesan.", errors: { jam: "Jam sudah dipesan." } };
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" && attempt < 4) continue;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return { ok: false, reason: "validation", message: "Kode peminjaman gagal dibuat. Silakan kirim permohonan kembali.", errors: {} };
      }
      throw error;
    }
  }
  return { ok: false, reason: "validation", message: "Kode peminjaman gagal dibuat. Silakan kirim permohonan kembali.", errors: {} };
}
