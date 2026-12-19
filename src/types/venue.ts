export type KategoriFasilitasRow = { id: number; nama: string; slug: string };
export type SaranaRow = { id: number; nama: string; ikon: string | null };
export type FotoFasilitasRow = { id: number; url: string; teks_alt: string | null; urutan: number; sampul: boolean };
export type FasilitasRow = {
  id: string; nama: string; slug: string; label_lokasi: string | null; deskripsi: string | null;
  alamat: string; kapasitas: number; harga_per_jam: number; rating_rata: number;
  jumlah_ulasan: number; status: "aktif" | "nonaktif" | "perawatan";
};
export type FasilitasBeranda = Omit<FasilitasRow, "alamat" | "deskripsi"> & { foto_sampul: FotoFasilitasRow | null };
export type JamOperasionalRow = { hari: number; buka: boolean; jam_buka: string; jam_tutup: string };
export type JadwalDitutupRow = { mulai_pada: string; selesai_pada: string };
export type SlotPeminjamanRow = { tanggal_slot: string; jam_slot: number };
export type UlasanDetail = {
  id: number; rating: number; komentar: string | null; dibuat_pada: string;
  pengguna: { nama_lengkap: string };
};
export type RatingDistributionRow = { rating: number; jumlah: number };
export type JenisAcaraRow = { id: number; nama: string };
export type FaqRow = { id: number; pertanyaan: string; jawaban: string; urutan: number; aktif: boolean };
export type FasilitasDetail = {
  fasilitas: FasilitasRow; kategori: KategoriFasilitasRow; foto_fasilitas: FotoFasilitasRow[];
  fasilitas_sarana: { sarana: SaranaRow }[]; aturan_fasilitas: { id: number; isi: string; urutan: number }[];
  jam_operasional: JamOperasionalRow[]; jadwal_ditutup: JadwalDitutupRow[]; slot_peminjaman: SlotPeminjamanRow[];
  ulasan: UlasanDetail[]; rating_distribution: RatingDistributionRow[]; biaya_layanan: number;
};
export type PenggunaRow = { id: string; nama_lengkap: string; email: string; no_hp: string | null; instansi: string | null; terverifikasi: boolean };
export type Status = "menunggu" | "disetujui" | "berlangsung" | "selesai" | "ditolak" | "dibatalkan";
export type PeminjamanRow = {
  id: string; kode: string; status: Status; nama_peminjam: string; instansi: string | null;
  nama_acara: string; jumlah_peserta: number; deskripsi_acara: string | null;
  tanggal: string; jam_mulai: string; jam_selesai: string; durasi_jam: number;
  harga_per_jam: number; total_biaya: number; alasan_penolakan: string | null; alasan_pembatalan: string | null;
};
export type StrukRow = { nomor_struk: string; tanggal_terbit: string; subtotal: number; biaya_layanan: number; total: number };
export type ProfileBooking = {
  peminjaman: PeminjamanRow; fasilitas: Pick<FasilitasRow,"nama" | "slug" | "alamat">;
  foto: FotoFasilitasRow | null; jenis_acara: JenisAcaraRow; struk: StrukRow | null;
  ulasan: { rating: number; komentar: string | null; tampil: boolean } | null;
};
export type PeminjamanBeranda = Pick<PeminjamanRow, "id" | "status" | "nama_acara" | "jumlah_peserta" | "tanggal" | "total_biaya"> & {
  fasilitas: { nama: string; slug: string; foto_sampul: FotoFasilitasRow | null };
};

export type FasilitasFilter = {
  q?: string; kategori?: string; tanggal?: string; kapasitas?: string;
  hargaMin?: number; hargaMax?: number; sarana?: number[]; urut?: string; hal?: number;
};
export type FacilityListItem = {
  fasilitas: FasilitasRow; kategori: KategoriFasilitasRow;
  foto_sampul: FotoFasilitasRow | null; sarana: SaranaRow[];
};
export type FacilityListResult = { items: FacilityListItem[]; total: number; page: number; pageCount: number; categories: KategoriFasilitasRow[]; amenities: SaranaRow[] };

export type PengajuanInput = {
  fasilitas: string;
  nama_peminjam: string;
  no_hp: string;
  email: string;
  nama_acara: string;
  jenis_acara_id: number;
  jumlah_peserta: number;
  deskripsi_acara: string;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  setuju_ketentuan: boolean;
};

export type PengajuanResult =
  | { ok: true; kode: string; total_biaya: string }
  | { ok: false; reason: "validation" | "conflict"; message: string; errors?: Record<string, string> };
