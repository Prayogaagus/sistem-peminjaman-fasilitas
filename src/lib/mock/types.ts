/** SQL BIGINT is serialized as a string so IDs and rupiah values stay precise. */
export type BigIntValue = string;
export type DateValue = string;
export type TimeValue = string;
export type DateTimeValue = string;

export interface PenggunaRow {
  id: BigIntValue;
  nama_lengkap: string;
  email: string;
  kata_sandi_hash: string;
  no_hp: string | null;
  instansi: string | null;
  foto_url: string | null;
  peran: "admin" | "peminjam";
  terverifikasi: boolean;
  aktif: boolean;
  login_terakhir: DateTimeValue | null;
  dibuat_pada: DateTimeValue;
  diperbarui_pada: DateTimeValue;
}

export interface StrukRow {
  id: BigIntValue;
  peminjaman_id: BigIntValue;
  nomor_struk: string;
  tanggal_terbit: DateTimeValue;
  subtotal: BigIntValue;
  biaya_layanan: BigIntValue;
  total: BigIntValue;
  dibuat_pada: DateTimeValue;
}

export interface FasilitasRow {
  id: BigIntValue;
  kategori_id: number;
  nama: string;
  slug: string;
  label_lokasi: string | null;
  deskripsi: string | null;
  alamat: string;
  kecamatan: string | null;
  kelurahan: string | null;
  latitude: string | null;
  longitude: string | null;
  kapasitas: number;
  harga_per_jam: BigIntValue;
  rating_rata: string;
  jumlah_ulasan: number;
  status: "aktif" | "nonaktif" | "perawatan";
  dibuat_oleh: BigIntValue | null;
  dibuat_pada: DateTimeValue;
  diperbarui_pada: DateTimeValue;
}

export interface FotoFasilitasRow {
  id: BigIntValue;
  fasilitas_id: BigIntValue;
  url: string;
  teks_alt: string | null;
  urutan: number;
  sampul: boolean;
}

export interface JenisAcaraRow {
  id: number;
  nama: string;
}

export interface PeminjamanRow {
  id: BigIntValue;
  kode: string;
  pengguna_id: BigIntValue;
  fasilitas_id: BigIntValue;
  jenis_acara_id: number;
  nama_peminjam: string;
  no_hp: string;
  email: string;
  instansi: string | null;
  nama_acara: string;
  jumlah_peserta: number;
  deskripsi_acara: string | null;
  tanggal: DateValue;
  jam_mulai: TimeValue;
  jam_selesai: TimeValue;
  durasi_jam: number;
  harga_per_jam: BigIntValue;
  biaya_layanan: BigIntValue;
  total_biaya: BigIntValue;
  status: "menunggu" | "disetujui" | "berlangsung" | "selesai" | "ditolak" | "dibatalkan";
  alasan_penolakan: string | null;
  alasan_pembatalan: string | null;
  catatan_admin: string | null;
  diproses_oleh: BigIntValue | null;
  diproses_pada: DateTimeValue | null;
  dibatalkan_pada: DateTimeValue | null;
  diajukan_pada: DateTimeValue;
  dibuat_pada: DateTimeValue;
  diperbarui_pada: DateTimeValue;
}

export interface FaqRow {
  id: number;
  pertanyaan: string;
  jawaban: string;
  urutan: number;
  aktif: boolean;
}

export interface KategoriFasilitasRow {
  id: number;
  nama: string;
  slug: string;
}

export interface SaranaRow {
  id: number;
  nama: string;
  ikon: string | null;
}

export interface FasilitasSaranaRow {
  fasilitas_id: BigIntValue;
  sarana_id: number;
}

export interface AturanFasilitasRow {
  id: BigIntValue;
  fasilitas_id: BigIntValue;
  urutan: number;
  isi: string;
}

export interface JamOperasionalRow {
  id: BigIntValue;
  fasilitas_id: BigIntValue;
  hari: number;
  buka: boolean;
  jam_buka: TimeValue;
  jam_tutup: TimeValue;
}

export interface JadwalDitutupRow {
  id: BigIntValue;
  fasilitas_id: BigIntValue;
  mulai_pada: DateTimeValue;
  selesai_pada: DateTimeValue;
  alasan: string | null;
  dibuat_oleh: BigIntValue | null;
  dibuat_pada: DateTimeValue;
}

export interface LogStatusPeminjamanRow {
  id: BigIntValue;
  peminjaman_id: BigIntValue;
  status_dari: string | null;
  status_ke: string;
  diubah_oleh: BigIntValue | null;
  catatan: string | null;
  dibuat_pada: DateTimeValue;
}

export interface PengaturanSitusRow {
  kunci: string;
  nilai: string;
  deskripsi: string | null;
  diperbarui_pada: DateTimeValue;
}

export interface SlotPeminjamanRow {
  id: BigIntValue;
  peminjaman_id: BigIntValue;
  fasilitas_id: BigIntValue;
  tanggal_slot: DateValue;
  jam_slot: number;
}

export interface UlasanRow {
  id: BigIntValue;
  peminjaman_id: BigIntValue;
  fasilitas_id: BigIntValue;
  pengguna_id: BigIntValue;
  rating: number;
  komentar: string | null;
  tampil: boolean;
  dibuat_pada: DateTimeValue;
  diperbarui_pada: DateTimeValue;
}

export interface PenggunaUlasan {
  id: BigIntValue;
  nama_lengkap: string;
  foto_url: string | null;
}

export type UlasanDetail = UlasanRow & { pengguna: PenggunaUlasan };

export interface RatingDistributionRow {
  rating: number;
  jumlah: number;
}

export interface FasilitasDetailMock {
  fasilitas: FasilitasRow;
  kategori: KategoriFasilitasRow;
  foto_fasilitas: FotoFasilitasRow[];
  fasilitas_sarana: Array<{ fasilitas_sarana: FasilitasSaranaRow; sarana: SaranaRow }>;
  aturan_fasilitas: AturanFasilitasRow[];
  jam_operasional: JamOperasionalRow[];
  jadwal_ditutup: JadwalDitutupRow[];
  slot_peminjaman: SlotPeminjamanRow[];
  ulasan: UlasanDetail[];
  rating_distribution: RatingDistributionRow[];
  biaya_layanan: BigIntValue;
}

/** Shape of the facility-list query used by the home screen. */
export type FasilitasBeranda = Pick<
  FasilitasRow,
  "id" | "nama" | "slug" | "label_lokasi" | "kapasitas" | "harga_per_jam" | "status"
> & { foto_sampul: FotoFasilitasRow | null };

/** Shape of the home booking query: peminjaman joined to facility and event type. */
export type PeminjamanBeranda = Pick<
  PeminjamanRow,
  | "id"
  | "kode"
  | "fasilitas_id"
  | "jenis_acara_id"
  | "nama_acara"
  | "jumlah_peserta"
  | "tanggal"
  | "jam_mulai"
  | "jam_selesai"
  | "durasi_jam"
  | "harga_per_jam"
  | "total_biaya"
  | "status"
> & {
  fasilitas: Pick<FasilitasRow, "nama" | "slug" | "label_lokasi"> & {
    foto_sampul: FotoFasilitasRow | null;
  };
  jenis_acara: Pick<JenisAcaraRow, "nama">;
};
