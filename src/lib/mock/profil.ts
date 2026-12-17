import { mockFasilitasDetail } from "./detail-fasilitas";
import { mockJenisAcara, mockPenggunaAktif } from "./ajukan-peminjaman";
import type { PeminjamanRow, PenggunaRow, StrukRow } from "./types";

const now = "2026-12-17T08:00:00+07:00";
const baseBooking: Omit<PeminjamanRow, "id" | "kode" | "status" | "tanggal" | "alasan_penolakan" | "alasan_pembatalan"> = {
  pengguna_id: mockPenggunaAktif.id, fasilitas_id: mockFasilitasDetail[0].fasilitas.id,
  jenis_acara_id: 1, nama_peminjam: mockPenggunaAktif.nama_lengkap,
  no_hp: mockPenggunaAktif.no_hp, email: mockPenggunaAktif.email,
  instansi: mockPenggunaAktif.instansi, nama_acara: "Seminar Kewirausahaan",
  jumlah_peserta: 120, deskripsi_acara: "Kegiatan seminar dan berbagi pengetahuan.",
  jam_mulai: "09:00:00", jam_selesai: "12:00:00", durasi_jam: 3,
  harga_per_jam: mockFasilitasDetail[0].fasilitas.harga_per_jam,
  biaya_layanan: "0", total_biaya: String(Number(mockFasilitasDetail[0].fasilitas.harga_per_jam) * 3),
  catatan_admin: null, diproses_oleh: null, diproses_pada: now,
  dibatalkan_pada: null, diajukan_pada: now, dibuat_pada: now, diperbarui_pada: now,
};
function booking(id: string, status: PeminjamanRow["status"], tanggal: string): PeminjamanRow {
  return { ...baseBooking, id, kode: `PKP-2026-${id.padStart(4, "0")}`, status, tanggal,
    alasan_penolakan: status === "ditolak" ? "Jadwal fasilitas tidak tersedia pada tanggal tersebut." : null,
    alasan_pembatalan: status === "dibatalkan" ? "Permohonan dibatalkan oleh peminjam." : null };
}

// TODO: Replace these fixtures with the authenticated user and filtered database queries.
export const mockProfilPengguna: PenggunaRow = {
  id: mockPenggunaAktif.id, nama_lengkap: mockPenggunaAktif.nama_lengkap,
  email: mockPenggunaAktif.email, kata_sandi_hash: "", no_hp: mockPenggunaAktif.no_hp || null,
  instansi: mockPenggunaAktif.instansi, foto_url: null, peran: "peminjam",
  terverifikasi: true, aktif: true, login_terakhir: null,
  dibuat_pada: now, diperbarui_pada: now,
};
export const mockPeminjamanProfil: PeminjamanRow[] = [
  booking("301", "disetujui", "2026-12-22"),
  booking("302", "menunggu", "2027-01-12"),
  booking("303", "berlangsung", "2026-12-10"),
  booking("304", "selesai", "2026-11-02"),
  booking("305", "ditolak", "2026-10-18"),
  booking("306", "dibatalkan", "2026-09-10"),
];
export const mockStruk: StrukRow[] = mockPeminjamanProfil
  .filter((item) => ["disetujui", "berlangsung", "selesai"].includes(item.status))
  .map((item) => ({ id: item.id, peminjaman_id: item.id,
    nomor_struk: `PKP-2026-${item.id.padStart(4, "0")}`, tanggal_terbit: now,
    subtotal: String(Number(item.harga_per_jam) * item.durasi_jam),
    biaya_layanan: item.biaya_layanan, total: item.total_biaya, dibuat_pada: now }));

export function getProfileBookings(userId: string) {
  const facility = mockFasilitasDetail[0];
  // Explicit user filter mirrors the DATABASE.md ownership predicate.
  return mockPeminjamanProfil.filter((item) => item.pengguna_id === userId).map((peminjaman) => ({
    peminjaman,
    fasilitas: facility.fasilitas,
    foto: facility.foto_fasilitas.find((photo) => photo.sampul) ?? facility.foto_fasilitas[0],
    jenis_acara: mockJenisAcara.find((event) => event.id === peminjaman.jenis_acara_id) ?? { id: 0, nama: "Lainnya" },
    struk: mockStruk.find((receipt) => receipt.peminjaman_id === peminjaman.id) ?? null,
  }));
}
