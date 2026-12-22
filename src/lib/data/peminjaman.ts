import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { PengajuanResult, ProfileBooking, Status } from "@/types/venue";
import { hariIniWIB, jamSQL, tanggalSQL } from "@/lib/waktu";
import { buatPeminjamanUntukPeminjam } from "./transaksi-peminjaman";
import { getPenggunaSaatIni } from "./pengguna";
import { fotoDTO, fotoSelect } from "./fasilitas";

const strukSelect = { nomorStruk: true, tanggalTerbit: true, subtotal: true, biayaLayanan: true, total: true } as const;
const statusDenganStruk: Status[] = ["disetujui", "berlangsung", "selesai"];
function strukDTO(s: Prisma.StrukGetPayload<{ select: typeof strukSelect }>) {
  return { nomor_struk: s.nomorStruk, tanggal_terbit: tanggalSQL(s.tanggalTerbit), subtotal: s.subtotal, biaya_layanan: s.biayaLayanan, total: s.total };
}
export async function getPeminjamanPengguna(status?: Status): Promise<ProfileBooking[]> {
  const user = await getPenggunaSaatIni();
  if (user?.role !== "peminjam") return [];
  const rows = await prisma.peminjaman.findMany({ where: { penggunaId: Number(user.id), status },
    orderBy: [{ submittedAt: "desc" }, { id: "desc" }], select: {
      id: true, kode: true, namaPeminjam: true, instansi: true, namaAcara: true, deskripsiAcara: true,
      jumlahPeserta: true, tanggal: true, jamMulai: true, jamSelesai: true, durasiJam: true,
      hargaPerJam: true, totalBiaya: true, status: true, alasanPenolakan: true, alasanPembatalan: true,
      fasilitas: { select: { nama: true, slug: true, alamat: true, foto: { select: fotoSelect, take: 1,
        orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }, { id: "asc" }] } } },
      jenisAcara: { select: { id: true, nama: true } }, struk: { select: strukSelect },
      ulasan: { select: { penggunaId: true, rating: true, komentar: true, isVisible: true } },
    } });
  return rows.map(b => ({ peminjaman: { id: String(b.id), kode: b.kode, status: b.status, nama_peminjam: b.namaPeminjam,
    instansi: b.instansi, nama_acara: b.namaAcara, deskripsi_acara: b.deskripsiAcara, jumlah_peserta: b.jumlahPeserta,
    tanggal: tanggalSQL(b.tanggal), jam_mulai: jamSQL(b.jamMulai), jam_selesai: jamSQL(b.jamSelesai), durasi_jam: b.durasiJam,
    harga_per_jam: b.hargaPerJam, total_biaya: b.totalBiaya, alasan_penolakan: b.alasanPenolakan, alasan_pembatalan: b.alasanPembatalan },
    fasilitas: { nama: b.fasilitas.nama, slug: b.fasilitas.slug, alamat: b.fasilitas.alamat },
    foto: b.fasilitas.foto[0] ? fotoDTO(b.fasilitas.foto[0]) : null, jenis_acara: b.jenisAcara,
    struk: b.struk && statusDenganStruk.includes(b.status) ? strukDTO(b.struk) : null,
    ulasan: b.ulasan?.penggunaId === Number(user.id)
      ? { rating: b.ulasan.rating, komentar: b.ulasan.komentar, tampil: b.ulasan.isVisible }
      : null }));
}

export async function getPeminjamanUntukUlasan(fasilitasId: number): Promise<{
  id: string;
  ulasan: { rating: number; komentar: string | null; terlihat: boolean } | null;
  blocked: boolean;
} | null> {
  const user = await getPenggunaSaatIni();
  if (user?.role !== "peminjam") return null;
  const eligible = await prisma.peminjaman.findFirst({
    where: {
      penggunaId: Number(user.id), fasilitasId, status: "selesai",
      ulasan: null,
    },
    orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    select: { id: true },
  });
  if (eligible) return { id: String(eligible.id), ulasan: null, blocked: false };
  const existing = await prisma.peminjaman.findFirst({
    where: { penggunaId: Number(user.id), fasilitasId, status: "selesai", ulasan: { is: { penggunaId: Number(user.id) } } },
    orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    select: { id: true, ulasan: { select: { rating: true, komentar: true, isVisible: true } } },
  });
  if (existing) return { id: String(existing.id), blocked: false, ulasan: existing.ulasan && {
      rating: existing.ulasan.rating, komentar: existing.ulasan.komentar, terlihat: existing.ulasan.isVisible,
    } };
  const foreign = await prisma.peminjaman.findFirst({
    where: { penggunaId: Number(user.id), fasilitasId, status: "selesai", ulasan: { isNot: null } },
    orderBy: [{ tanggal: "desc" }, { id: "desc" }], select: { id: true },
  });
  return foreign ? { id: String(foreign.id), ulasan: null, blocked: true } : null;
}

export async function getStatistikPengguna() {
  const user = await getPenggunaSaatIni();
  const rows = user?.role === "peminjam" ? await prisma.peminjaman.groupBy({ by: ["status"], where: { penggunaId: Number(user.id) }, _count: true }) : [];
  const count = (status: Status) => rows.find(row => row.status === status)?._count ?? 0;
  return { total: rows.reduce((n,x) => n+x._count,0), menunggu: count("menunggu"), aktif: count("berlangsung")+count("disetujui"), selesai: count("selesai") };
}
export async function getJadwalMendatang() {
  const user = await getPenggunaSaatIni();
  if (user?.role !== "peminjam") return [];
  const rows = await prisma.peminjaman.findMany({ where: { penggunaId: Number(user.id), status: "disetujui", tanggal: { gte: new Date(hariIniWIB()) } },
    select: { id: true }, orderBy: [{ tanggal: "asc" }, { jamMulai: "asc" }, { id: "asc" }], take: 5 });
  return rows.map(x => String(x.id));
}
export async function getStruk(peminjamanId: number) {
  const user = await getPenggunaSaatIni();
  if (user?.role !== "peminjam") return null;
  const row = await prisma.struk.findFirst({
    where: { peminjamanId, peminjaman: { penggunaId: Number(user.id), status: { in: statusDenganStruk } } },
    select: strukSelect,
  });
  return row && strukDTO(row);
}

export async function createPeminjaman(input: unknown): Promise<PengajuanResult> {
  const user = await getPenggunaSaatIni();
  if (user?.role !== "peminjam") return { ok: false, reason: "validation", message: "Silakan masuk sebagai peminjam." };
  return buatPeminjamanUntukPeminjam(Number(user.id), input);
}

export { ubahStatusPeminjaman } from "./status-peminjaman";
