# Rancangan Database — Sistem Peminjaman Fasilitas (PKPVenue)

**Stack:** PostgreSQL + Prisma ORM (Next.js App Router).
Dirancang dari seluruh layar desain Figma (Beranda, Semua Tempat, Detail Fasilitas, Profil Saya, Ajukan Peminjaman 4 langkah, Struk, Detail Peminjaman, Bantuan) dan struktur folder Admin yang sudah ada (JadwalFasilitas › AturKetersediaan, KelolaFasilitas › Tambah, Dashboard › RecentBookings / Reviews / Schedule / StatisticsCard).

**Sumber kebenaran skema = `prisma/schema.prisma` (bagian 5).** Bagian lain menjelaskan alasan, aturan bisnis, dan query.

## 0. Asumsi

- PostgreSQL 14+; ekstensi `pg_trgm` aktif. Gunakan Prisma versi stabil terbaru dan **ikuti dokumentasi resmi untuk versi yang terpasang** (konfigurasi generator/datasource berbeda antar versi mayor).
- Uang disimpan sebagai **bilangan bulat rupiah** (`Int`), tanpa desimal.
- Semua ID memakai `Int` auto-increment (bukan `BigInt`) agar aman diserialisasi ke komponen client Next.js.
- Kolom waktu pencatatan memakai `timestamptz`; `tanggal` memakai `date`; jam memakai `time`. Semua perhitungan "hari ini" dan jam memakai zona **Asia/Jakarta (WIB)**.
- Autentikasi memakai tabel `pengguna` milik sendiri. Bila memakai NextAuth/Auth.js, tabel adapter-nya ditambahkan terpisah.
- Teks contoh di desain (mis. "paling lambat 3 hari sebelum acara", "pembatalan H-1") dijadikan **pengaturan** di `pengaturan_situs`, bukan nilai tetap di kode.

---

## 1. Standar penamaan

Prinsip: **istilah domain bisnis memakai bahasa Indonesia** (agar sesuai dengan bahasa pengguna dan desain), sedangkan **istilah teknis/umum yang sudah baku memakai bahasa Inggris** (agar cocok dengan konvensi ORM, library, dan tim lain).

| Aspek | Aturan | Contoh |
|---|---|---|
| Format di database | `snake_case`, huruf kecil semua, tanpa spasi/tanda hubung, maksimal 63 karakter | `jumlah_peserta` |
| Format di Prisma | Model `PascalCase` tunggal, field `camelCase`, dipetakan dengan `@@map` / `@map` | `model Peminjaman`, `jumlahPeserta @map("jumlah_peserta")` |
| Nama tabel | Istilah domain Indonesia, **tunggal** (bahasa Indonesia tidak memakai bentuk jamak) | `peminjaman`, `fasilitas`, `ulasan` |
| Tabel penghubung | `<tabel_a>_<tabel_b>` | `fasilitas_sarana` |
| Tabel teknis | Bahasa Inggris | `password_reset_token` |
| Kolom domain | Indonesia | `nama_lengkap`, `kapasitas`, `harga_per_jam`, `jam_mulai` |
| Kolom teknis/meta | Inggris | `id`, `email`, `slug`, `url`, `role`, `status`, `rating`, `password_hash`, `sort_order` |
| Primary key | `id` | `id` |
| Foreign key | `<nama_tabel_rujukan>_id` | `pengguna_id`, `fasilitas_id`, `jenis_acara_id` |
| FK peran khusus ke `pengguna` | `<kata_kerja_lampau>_by` / `sender_id` | `created_by`, `processed_by`, `changed_by`, `handled_by` |
| Timestamp pencatatan | `created_at`, `updated_at` | — |
| Timestamp kejadian | `<kata_kerja_lampau>_at` (tipe `timestamptz`) | `submitted_at`, `processed_at`, `cancelled_at`, `expires_at`, `read_at`, `closed_at` |
| Boolean | Awalan `is_` / `has_` | `is_active`, `is_verified`, `is_visible`, `is_cover`, `is_open` |
| Urutan tampil | `sort_order` | `sort_order` |
| Enum (nama tipe) | `snake_case`; nilai enum **huruf kecil Indonesia** karena itu istilah status bisnis | `status_peminjaman`: `menunggu`, `disetujui`, … |
| Constraint manual | `ck_<tabel>_<aturan>` (CHECK) | `ck_peminjaman_total` |
| Index & unique | Nama bawaan Prisma (`<tabel>_<kolom>_idx` / `_key`) — jangan diganti manual | — |
| Hindari | Singkatan tak jelas, kata kunci SQL (`user`, `order`, `key`, `group`), prefiks tipe (`tbl_`, `col_`) | — |

Label tampilan ("Menunggu Persetujuan", "Rp250.000") dibuat di aplikasi, **bukan** disimpan di database.

---

## 2. ERD

```mermaid
erDiagram
  pengguna ||--o{ peminjaman : "mengajukan"
  pengguna ||--o{ ulasan : "menulis"
  pengguna ||--o{ percakapan : "memulai"
  kategori_fasilitas ||--o{ fasilitas : "mengelompokkan"
  fasilitas ||--o{ foto_fasilitas : "punya"
  fasilitas ||--o{ fasilitas_sarana : "punya"
  sarana ||--o{ fasilitas_sarana : "dipakai"
  fasilitas ||--o{ aturan_fasilitas : "punya"
  fasilitas ||--o{ jam_operasional : "buka"
  fasilitas ||--o{ jadwal_ditutup : "ditutup"
  fasilitas ||--o{ peminjaman : "dipinjam"
  fasilitas ||--o{ ulasan : "dinilai"
  jenis_acara ||--o{ peminjaman : "jenis acara"
  peminjaman ||--o{ slot_peminjaman : "mengunci jam"
  peminjaman ||--o{ log_status_peminjaman : "riwayat status"
  peminjaman ||--o| struk : "struk"
  peminjaman ||--o| ulasan : "ulasan"
  percakapan ||--o{ pesan_percakapan : "berisi"
```

**20 tabel** (termasuk `urutan_kode` yang dipakai seed untuk kode demo berurutan).

| Kelompok | Tabel |
|---|---|
| Pengguna | `pengguna`, `password_reset_token` (opsional) |
| Katalog fasilitas | `kategori_fasilitas`, `fasilitas`, `foto_fasilitas`, `sarana`, `fasilitas_sarana`, `aturan_fasilitas`, `jam_operasional`, `jadwal_ditutup` |
| Peminjaman | `jenis_acara`, `peminjaman`, `slot_peminjaman`, `log_status_peminjaman`, `struk`, `urutan_kode` |
| Ulasan | `ulasan` |
| Bantuan & konfigurasi | `percakapan`, `pesan_percakapan`, `faq`, `pengaturan_situs` |

---

## 3. Pemetaan layar → tabel/kolom

| Elemen di desain | Sumber data |
|---|---|
| Header: nama & inisial avatar | `pengguna.nama_lengkap` (inisial dihitung di aplikasi) |
| Kartu venue (foto, "Taman Sari", nama, 200 tamu, Rp250.000/jam, badge rating) | `foto_fasilitas` (`is_cover`), `fasilitas.label_lokasi` / `nama` / `kapasitas` / `harga_per_jam` / `rating_avg` |
| Slide indicator Tempat & pagination Semua Tempat | Paginasi hasil `fasilitas` (tanpa tabel) |
| Semua Tempat: search, chip kategori, filter, urutan | `fasilitas.search_vector`, `kategori_fasilitas`, `kapasitas`, `harga_per_jam`, `sarana`, `slot_peminjaman` |
| Detail: eyebrow "Wisata pantai · Outdoor" | `kategori_fasilitas.nama` |
| Detail: deskripsi, alamat, kapasitas | `fasilitas.deskripsi`, `alamat`, `kapasitas` |
| Detail: galeri | `foto_fasilitas` (urut `sort_order`) |
| Detail: Fasilitas (Parkir, Toilet, Panggung, …) | `sarana` via `fasilitas_sarana` |
| Detail: Ketentuan Sewa (daftar bernomor) | `aturan_fasilitas` |
| Detail: Jam operasional & Hari buka | `jam_operasional` |
| Kalender & slot jam ("Sudah dipesan") | `slot_peminjaman` + `jadwal_ditutup` |
| Detail: rating 4,3 + bar 5→1 + daftar ulasan | `ulasan` (agregat di `fasilitas.rating_avg`, `review_count`) |
| Booking card: tarif × jam, biaya layanan, total | `fasilitas.harga_per_jam`, `pengaturan_situs` (`biaya_layanan`), dihitung |
| Ajukan langkah 1 (nama, HP, email) | `peminjaman.nama_peminjam`, `no_hp`, `email` (snapshot) |
| Ajukan langkah 2 (nama acara, jenis, peserta, deskripsi) | `peminjaman.nama_acara`, `jenis_acara_id`, `jumlah_peserta`, `deskripsi_acara` |
| Ajukan langkah 3 (tanggal, jam) | `peminjaman.tanggal`, `jam_mulai`, `jam_selesai`; `slot_peminjaman` |
| Ajukan langkah 4 (tinjau, estimasi biaya) | Ringkasan data `peminjaman` sebelum disimpan |
| Profil: email, HP, instansi | `pengguna.email`, `no_hp`, `instansi` |
| Profil: 4 statistik | Query agregat `peminjaman` (lihat §8) |
| Profil: Peminjaman Saya + tabs status | `peminjaman` difilter `status` |
| Profil: Jadwal Mendatang | `peminjaman` status `disetujui`, `tanggal >= hari ini` |
| Profil: Pengaturan Akun / Kata Sandi | `pengguna` (`nama_lengkap`, `email`, `no_hp`, `password_hash`) |
| Profil: Riwayat Peminjaman | `peminjaman` status `selesai` |
| Modal Struk (PKP-2026-7A4F92C1D3, rincian, total) | `struk` + `peminjaman` + `fasilitas` |
| Modal Detail (jenis acara, peserta, jadwal, total) | `peminjaman` + `jenis_acara` + `fasilitas` |
| Bantuan: chat admin & jam 08.00–16.00 | `percakapan`, `pesan_percakapan`, `pengaturan_situs` (`jam_bantuan_*`) |
| Bantuan: Pertanyaan Umum | `faq` |
| Footer: alamat, telepon, email | `pengaturan_situs` |
| Admin: Kelola Fasilitas / Tambah | `fasilitas` + tabel anak |
| Admin: Atur Ketersediaan | `jadwal_ditutup`, `jam_operasional` |
| Admin: Dashboard (statistik, recent bookings, reviews, schedule) | Query atas `peminjaman`, `ulasan` |

---

## 4. Status & alur peminjaman

Enum `StatusPeminjaman` (tipe database `status_peminjaman`):

| Nilai | Label UI | Keterangan |
|---|---|---|
| `menunggu` | Menunggu (Persetujuan) | Baru dikirim; admin memproses maksimal 2 hari kerja |
| `disetujui` | Disetujui | Admin menyetujui; slot terkunci |
| `berlangsung` | Berlangsung | Waktu acara sedang berjalan |
| `selesai` | Selesai | Acara lewat; struk final, ulasan dibuka |
| `ditolak` | Ditolak | Admin menolak (`alasan_penolakan` wajib) |
| `dibatalkan` | Dibatalkan | Dibatalkan peminjam/admin (`alasan_pembatalan`) |

```
menunggu ──► disetujui ──► berlangsung ──► selesai
   │             │
   ├──► ditolak  └──► dibatalkan
   └──► dibatalkan
```

- `disetujui → berlangsung → selesai` diubah otomatis oleh **job terjadwal** (cron tiap 5–15 menit) berdasarkan `tanggal` + `jam_mulai`/`jam_selesai` (WIB).
- Setiap perubahan status menulis satu baris ke `log_status_peminjaman`.
- Baris `slot_peminjaman` dibuat saat peminjaman dikirim (`menunggu`) agar jam tidak bisa diambil dua orang, dan **dihapus** bila status menjadi `ditolak` atau `dibatalkan`.

---

## 5. `prisma/schema.prisma`

> Bentuk blok `generator` dan `datasource` di bawah adalah bentuk klasik. Bila memakai Prisma versi yang konfigurasinya berbeda (mis. URL datasource dipindah ke `prisma.config.ts`, atau generator `prisma-client`), sesuaikan **hanya dua blok itu**; semua model dan enum tetap sama.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // directUrl = env("DIRECT_URL")   // aktifkan bila memakai connection pooler
}

// ============================ ENUM ============================

enum Role {
  peminjam
  admin
  @@map("user_role")
}

enum StatusFasilitas {
  aktif
  nonaktif
  perawatan
  @@map("status_fasilitas")
}

enum StatusPeminjaman {
  menunggu
  disetujui
  berlangsung
  selesai
  ditolak
  dibatalkan
  @@map("status_peminjaman")
}

enum StatusPercakapan {
  terbuka
  ditutup
  @@map("status_percakapan")
}

// ========================== PENGGUNA ==========================

model Pengguna {
  id            Int      @id @default(autoincrement())
  namaLengkap   String   @map("nama_lengkap") @db.VarChar(120)
  email         String   @unique @db.VarChar(160)
  passwordHash  String   @map("password_hash") @db.VarChar(255)
  noHp          String?  @map("no_hp") @db.VarChar(20)
  instansi      String?  @db.VarChar(160)                  // "Diskominfo Kota Pangkalpinang"
  avatarUrl     String?  @map("avatar_url") @db.VarChar(500)
  role          Role     @default(peminjam)
  isVerified    Boolean  @default(false) @map("is_verified")   // badge "Akun terverifikasi"
  isActive      Boolean  @default(true)  @map("is_active")
  lastLoginAt   DateTime? @map("last_login_at") @db.Timestamptz(3)
  createdAt     DateTime @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt     DateTime @updatedAt @map("updated_at") @db.Timestamptz(3)

  passwordResetTokens PasswordResetToken[]
  fasilitasDibuat     Fasilitas[]           @relation("FasilitasCreatedBy")
  jadwalDitutup       JadwalDitutup[]       @relation("JadwalCreatedBy")
  peminjaman          Peminjaman[]          @relation("PeminjamanPengguna")
  peminjamanDiproses  Peminjaman[]          @relation("PeminjamanProcessedBy")
  logStatus           LogStatusPeminjaman[]
  ulasan              Ulasan[]
  percakapan          Percakapan[]          @relation("PercakapanPengguna")
  percakapanDitangani Percakapan[]          @relation("PercakapanHandledBy")
  pesan               PesanPercakapan[]

  @@index([role])
  @@map("pengguna")
}

model PasswordResetToken {                                 // opsional (lupa kata sandi)
  id         Int       @id @default(autoincrement())
  penggunaId Int       @map("pengguna_id")
  tokenHash  String    @unique @map("token_hash") @db.Char(64)
  expiresAt  DateTime  @map("expires_at") @db.Timestamptz(3)
  usedAt     DateTime? @map("used_at") @db.Timestamptz(3)
  createdAt  DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)

  pengguna Pengguna @relation(fields: [penggunaId], references: [id], onDelete: Cascade)

  @@map("password_reset_token")
}

// ======================= KATALOG FASILITAS =====================

model KategoriFasilitas {
  id   Int    @id @default(autoincrement())
  nama String @db.VarChar(80)                              // "Wisata pantai", "Gedung & Aula", "Taman"
  slug String @unique @db.VarChar(100)

  fasilitas Fasilitas[]

  @@map("kategori_fasilitas")
}

model Fasilitas {
  id                 Int             @id @default(autoincrement())
  kategoriFasilitasId Int            @map("kategori_fasilitas_id")
  nama               String          @db.VarChar(160)       // "Taman Wilhelmina", "Pantai Pasir Padi"
  slug               String          @unique @db.VarChar(180)
  labelLokasi        String?         @map("label_lokasi") @db.VarChar(120)  // "Taman Sari" (label kecil di kartu)
  deskripsi          String?         @db.Text
  alamat             String          @db.VarChar(300)
  kecamatan          String?         @db.VarChar(80)
  kelurahan          String?         @db.VarChar(80)
  latitude           Decimal?        @db.Decimal(10, 7)
  longitude          Decimal?        @db.Decimal(10, 7)
  kapasitas          Int                                    // "200 tamu" & batas peserta
  hargaPerJam        Int             @map("harga_per_jam")  // 250000
  ratingAvg          Decimal         @default(0) @map("rating_avg") @db.Decimal(2, 1)  // cache dari ulasan
  reviewCount        Int             @default(0) @map("review_count")                  // cache dari ulasan
  status             StatusFasilitas @default(aktif)
  createdBy          Int?            @map("created_by")
  createdAt          DateTime        @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt          DateTime        @updatedAt @map("updated_at") @db.Timestamptz(3)

  // Kolom pencarian teks: dibuat sebagai GENERATED lewat SQL migrasi (lihat bagian 6).
  searchVector Unsupported("tsvector")? @map("search_vector")

  kategori       KategoriFasilitas @relation(fields: [kategoriFasilitasId], references: [id])
  pembuat        Pengguna?         @relation("FasilitasCreatedBy", fields: [createdBy], references: [id], onDelete: SetNull)
  foto           FotoFasilitas[]
  sarana         FasilitasSarana[]
  aturan         AturanFasilitas[]
  jamOperasional JamOperasional[]
  jadwalDitutup  JadwalDitutup[]
  peminjaman     Peminjaman[]
  slot           SlotPeminjaman[]
  ulasan         Ulasan[]

  @@index([kategoriFasilitasId, status])
  @@index([status])
  @@index([searchVector], type: Gin)
  @@index([nama(ops: raw("gin_trgm_ops"))], type: Gin)     // pencarian toleran salah ketik (pg_trgm)
  @@map("fasilitas")
}

model FotoFasilitas {
  id          Int     @id @default(autoincrement())
  fasilitasId Int     @map("fasilitas_id")
  url         String  @db.VarChar(500)
  altText     String? @map("alt_text") @db.VarChar(200)
  sortOrder   Int     @default(0) @map("sort_order") @db.SmallInt
  isCover     Boolean @default(false) @map("is_cover")     // foto utama di kartu & galeri

  fasilitas Fasilitas @relation(fields: [fasilitasId], references: [id], onDelete: Cascade)

  @@index([fasilitasId, sortOrder])
  @@map("foto_fasilitas")
}

model Sarana {                                             // master: Parkir luas, Toilet, Panggung, ...
  id   Int     @id @default(autoincrement())
  nama String  @unique @db.VarChar(80)
  icon String? @db.VarChar(40)

  fasilitas FasilitasSarana[]

  @@map("sarana")
}

model FasilitasSarana {
  fasilitasId Int @map("fasilitas_id")
  saranaId    Int @map("sarana_id")

  fasilitas Fasilitas @relation(fields: [fasilitasId], references: [id], onDelete: Cascade)
  sarana    Sarana    @relation(fields: [saranaId], references: [id], onDelete: Cascade)

  @@id([fasilitasId, saranaId])
  @@map("fasilitas_sarana")
}

model AturanFasilitas {                                    // "Ketentuan Sewa"
  id          Int    @id @default(autoincrement())
  fasilitasId Int    @map("fasilitas_id")
  sortOrder   Int    @default(1) @map("sort_order") @db.SmallInt
  isi         String @db.VarChar(300)

  fasilitas Fasilitas @relation(fields: [fasilitasId], references: [id], onDelete: Cascade)

  @@index([fasilitasId, sortOrder])
  @@map("aturan_fasilitas")
}

model JamOperasional {                                     // "Jam operasional 08.00–23.00", "Senin–Minggu"
  id          Int      @id @default(autoincrement())
  fasilitasId Int      @map("fasilitas_id")
  hari        Int      @db.SmallInt                        // 1=Senin … 7=Minggu (ISO)
  isOpen      Boolean  @default(true) @map("is_open")
  jamBuka     DateTime @default(dbgenerated("'08:00:00'::time")) @map("jam_buka") @db.Time(0)
  jamTutup    DateTime @default(dbgenerated("'23:00:00'::time")) @map("jam_tutup") @db.Time(0)

  fasilitas Fasilitas @relation(fields: [fasilitasId], references: [id], onDelete: Cascade)

  @@unique([fasilitasId, hari])
  @@map("jam_operasional")
}

model JadwalDitutup {                                      // Admin › Atur Ketersediaan (libur, perawatan, acara pemerintah)
  id          Int      @id @default(autoincrement())
  fasilitasId Int      @map("fasilitas_id")
  startAt     DateTime @map("start_at") @db.Timestamptz(3)
  endAt       DateTime @map("end_at") @db.Timestamptz(3)
  alasan      String?  @db.VarChar(200)
  createdBy   Int?     @map("created_by")
  createdAt   DateTime @default(now()) @map("created_at") @db.Timestamptz(3)

  fasilitas Fasilitas @relation(fields: [fasilitasId], references: [id], onDelete: Cascade)
  pembuat   Pengguna? @relation("JadwalCreatedBy", fields: [createdBy], references: [id], onDelete: SetNull)

  @@index([fasilitasId, startAt, endAt])
  @@map("jadwal_ditutup")
}

// ========================== PEMINJAMAN =========================

model JenisAcara {                                         // "Seminar & Pelatihan", "Rapat / Pertemuan", ...
  id   Int    @id @default(autoincrement())
  nama String @unique @db.VarChar(80)

  peminjaman Peminjaman[]

  @@map("jenis_acara")
}

model Peminjaman {
  id           Int    @id @default(autoincrement())
  kode         String @unique @db.VarChar(20)              // PKP-TAHUN- + 10 karakter hex acak
  penggunaId   Int    @map("pengguna_id")
  fasilitasId  Int    @map("fasilitas_id")
  jenisAcaraId Int    @map("jenis_acara_id")

  // Langkah 1: Data Peminjam (snapshot; bisa berbeda dari profil)
  namaPeminjam String  @map("nama_peminjam") @db.VarChar(120)
  noHp         String  @map("no_hp") @db.VarChar(20)
  email        String  @db.VarChar(160)
  instansi     String? @db.VarChar(160)

  // Langkah 2: Data Acara
  namaAcara      String  @map("nama_acara") @db.VarChar(200)
  jumlahPeserta  Int     @map("jumlah_peserta")
  deskripsiAcara String? @map("deskripsi_acara") @db.Text

  // Langkah 3: Jadwal
  tanggal    DateTime @db.Date
  jamMulai   DateTime @map("jam_mulai") @db.Time(0)
  jamSelesai DateTime @map("jam_selesai") @db.Time(0)
  durasiJam  Int      @map("durasi_jam") @db.SmallInt

  // Biaya (snapshot saat pengajuan)
  hargaPerJam  Int @map("harga_per_jam")
  biayaLayanan Int @default(0) @map("biaya_layanan")
  totalBiaya   Int @map("total_biaya")

  // Status & proses
  status           StatusPeminjaman @default(menunggu)
  alasanPenolakan  String?   @map("alasan_penolakan") @db.VarChar(300)
  alasanPembatalan String?   @map("alasan_pembatalan") @db.VarChar(300)
  catatanAdmin     String?   @map("catatan_admin") @db.VarChar(300)
  processedBy      Int?      @map("processed_by")
  processedAt      DateTime? @map("processed_at") @db.Timestamptz(3)
  cancelledAt      DateTime? @map("cancelled_at") @db.Timestamptz(3)
  submittedAt      DateTime  @default(now()) @map("submitted_at") @db.Timestamptz(3)
  createdAt        DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt        DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)

  pengguna   Pengguna   @relation("PeminjamanPengguna", fields: [penggunaId], references: [id])
  fasilitas  Fasilitas  @relation(fields: [fasilitasId], references: [id])     // tanpa cascade: riwayat tidak boleh hilang
  jenisAcara JenisAcara @relation(fields: [jenisAcaraId], references: [id])
  pemroses   Pengguna?  @relation("PeminjamanProcessedBy", fields: [processedBy], references: [id], onDelete: SetNull)
  slot       SlotPeminjaman[]
  log        LogStatusPeminjaman[]
  struk      Struk?
  ulasan     Ulasan?
  percakapan Percakapan[]

  @@index([penggunaId, status, tanggal])
  @@index([fasilitasId, tanggal])
  @@index([status, tanggal])
  @@index([submittedAt])
  @@map("peminjaman")
}

model SlotPeminjaman {                                     // satu baris per jam yang dikunci
  id           Int      @id @default(autoincrement())
  peminjamanId Int      @map("peminjaman_id")
  fasilitasId  Int      @map("fasilitas_id")               // denormalisasi untuk unique key
  tanggalSlot  DateTime @map("tanggal_slot") @db.Date
  jamSlot      Int      @map("jam_slot") @db.SmallInt      // 8 = 08.00–09.00

  peminjaman Peminjaman @relation(fields: [peminjamanId], references: [id], onDelete: Cascade)
  fasilitas  Fasilitas  @relation(fields: [fasilitasId], references: [id])

  @@unique([fasilitasId, tanggalSlot, jamSlot])            // mencegah double-booking
  @@index([peminjamanId])
  @@map("slot_peminjaman")
}

model LogStatusPeminjaman {
  id           Int               @id @default(autoincrement())
  peminjamanId Int               @map("peminjaman_id")
  statusDari   StatusPeminjaman? @map("status_dari")
  statusKe     StatusPeminjaman  @map("status_ke")
  changedBy    Int?              @map("changed_by")        // null = sistem (cron)
  catatan      String?           @db.VarChar(300)
  createdAt    DateTime          @default(now()) @map("created_at") @db.Timestamptz(3)

  peminjaman Peminjaman @relation(fields: [peminjamanId], references: [id], onDelete: Cascade)
  pengubah   Pengguna?  @relation(fields: [changedBy], references: [id], onDelete: SetNull)

  @@index([peminjamanId, createdAt])
  @@map("log_status_peminjaman")
}

model Struk {                                              // Struk Peminjaman
  id            Int      @id @default(autoincrement())
  peminjamanId  Int      @unique @map("peminjaman_id")
  nomorStruk    String   @unique @map("nomor_struk") @db.VarChar(20)   // sama dengan peminjaman.kode
  tanggalTerbit DateTime @map("tanggal_terbit") @db.Date
  subtotal      Int                                                    // sewa tempat (tarif × jam)
  biayaLayanan  Int      @default(0) @map("biaya_layanan")
  total         Int
  createdAt     DateTime @default(now()) @map("created_at") @db.Timestamptz(3)

  peminjaman Peminjaman @relation(fields: [peminjamanId], references: [id], onDelete: Cascade)

  @@map("struk")
}

model UrutanKode {                                         // penghitung kode berurutan untuk seed demo
  tahun         Int @id
  nomorTerakhir Int @default(0) @map("nomor_terakhir")

  @@map("urutan_kode")
}

// ============================ ULASAN ===========================

model Ulasan {
  id           Int      @id @default(autoincrement())
  peminjamanId Int      @unique @map("peminjaman_id")      // satu ulasan per peminjaman (status selesai)
  fasilitasId  Int      @map("fasilitas_id")
  penggunaId   Int      @map("pengguna_id")
  rating       Int      @db.SmallInt
  komentar     String?  @db.VarChar(1000)
  isVisible    Boolean  @default(true) @map("is_visible")  // moderasi admin
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt    DateTime @updatedAt @map("updated_at") @db.Timestamptz(3)

  peminjaman Peminjaman @relation(fields: [peminjamanId], references: [id], onDelete: Cascade)
  fasilitas  Fasilitas  @relation(fields: [fasilitasId], references: [id], onDelete: Cascade)
  pengguna   Pengguna   @relation(fields: [penggunaId], references: [id], onDelete: Cascade)

  @@index([fasilitasId, isVisible, createdAt])
  @@index([penggunaId])
  @@map("ulasan")
}

// ===================== BANTUAN & KONFIGURASI ===================

model Percakapan {                                         // "Chat dengan Admin"
  id           Int              @id @default(autoincrement())
  penggunaId   Int              @map("pengguna_id")
  peminjamanId Int?             @map("peminjaman_id")      // opsional: chat terkait satu peminjaman
  handledBy    Int?             @map("handled_by")         // admin yang menangani
  status       StatusPercakapan @default(terbuka)
  createdAt    DateTime         @default(now()) @map("created_at") @db.Timestamptz(3)
  closedAt     DateTime?        @map("closed_at") @db.Timestamptz(3)

  pengguna   Pengguna    @relation("PercakapanPengguna", fields: [penggunaId], references: [id], onDelete: Cascade)
  peminjaman Peminjaman? @relation(fields: [peminjamanId], references: [id], onDelete: SetNull)
  admin      Pengguna?   @relation("PercakapanHandledBy", fields: [handledBy], references: [id], onDelete: SetNull)
  pesan      PesanPercakapan[]

  @@index([penggunaId, status])
  @@index([handledBy, status])
  @@map("percakapan")
}

model PesanPercakapan {
  id           Int       @id @default(autoincrement())
  percakapanId Int       @map("percakapan_id")
  senderId     Int       @map("sender_id")
  isi          String    @db.Text
  readAt       DateTime? @map("read_at") @db.Timestamptz(3)
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)

  percakapan Percakapan @relation(fields: [percakapanId], references: [id], onDelete: Cascade)
  pengirim   Pengguna   @relation(fields: [senderId], references: [id], onDelete: Cascade)

  @@index([percakapanId, createdAt])
  @@map("pesan_percakapan")
}

model Faq {                                                // "Pertanyaan umum" di Bantuan
  id         Int     @id @default(autoincrement())
  pertanyaan String  @db.VarChar(255)
  jawaban    String  @db.Text
  sortOrder  Int     @default(0) @map("sort_order") @db.SmallInt
  isActive   Boolean @default(true) @map("is_active")

  @@index([isActive, sortOrder])
  @@map("faq")
}

model PengaturanSitus {                                    // key-value konfigurasi
  kunci     String   @id @db.VarChar(80)
  nilai     String   @db.VarChar(500)
  deskripsi String?  @db.VarChar(200)
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(3)

  @@map("pengaturan_situs")
}
```

---

## 6. SQL tambahan pada file migrasi

Prisma belum dapat mengekspresikan `CHECK` constraint dan kolom `GENERATED`. Buat migrasi dengan `npx prisma migrate dev --name init --create-only`, lalu **edit file SQL** hasilnya:

```sql
-- 1) Ekstensi (letakkan di baris paling atas migrasi, SEBELUM index gin_trgm_ops dibuat)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2) Kolom pencarian: ganti definisi kolom "search_vector" yang dibuat Prisma
--    pada CREATE TABLE "fasilitas" (semula: "search_vector" tsvector) menjadi kolom GENERATED:
--    "search_vector" tsvector GENERATED ALWAYS AS (
--      to_tsvector('simple',
--        coalesce("nama",'') || ' ' || coalesce("deskripsi",'') || ' ' || coalesce("alamat",''))
--    ) STORED
--    (Konfigurasi 'indonesian' dapat dipakai bila tersedia di server; 'simple' aman di semua instalasi.)

-- 3) CHECK constraint (tambahkan di akhir migrasi)
ALTER TABLE "fasilitas"
  ADD CONSTRAINT ck_fasilitas_harga     CHECK ("harga_per_jam" >= 0),
  ADD CONSTRAINT ck_fasilitas_kapasitas CHECK ("kapasitas" > 0);

ALTER TABLE "jam_operasional"
  ADD CONSTRAINT ck_jam_operasional_hari CHECK ("hari" BETWEEN 1 AND 7),
  ADD CONSTRAINT ck_jam_operasional_jam  CHECK ("jam_tutup" > "jam_buka");

ALTER TABLE "jadwal_ditutup"
  ADD CONSTRAINT ck_jadwal_ditutup_rentang CHECK ("end_at" > "start_at");

ALTER TABLE "peminjaman"
  ADD CONSTRAINT ck_peminjaman_jam    CHECK ("jam_selesai" > "jam_mulai"),
  ADD CONSTRAINT ck_peminjaman_durasi CHECK ("durasi_jam" > 0),
  ADD CONSTRAINT ck_peminjaman_total  CHECK ("total_biaya" = "harga_per_jam" * "durasi_jam" + "biaya_layanan");

ALTER TABLE "slot_peminjaman"
  ADD CONSTRAINT ck_slot_peminjaman_jam CHECK ("jam_slot" BETWEEN 0 AND 23);

ALTER TABLE "ulasan"
  ADD CONSTRAINT ck_ulasan_rating CHECK ("rating" BETWEEN 1 AND 5);
```

Catatan:
- Prisma **tidak** menghapus `CHECK` constraint pada migrasi berikutnya, sehingga aman ditulis manual.
- Kolom `search_vector` bertipe `Unsupported`, jadi tidak muncul di tipe Prisma Client dan tidak bisa di-`select`; pakai `$queryRaw` bertag untuk pencarian (lihat §8).
- Migrasi berikutnya tidak akan mengubah kolom `search_vector` selama definisi di schema tetap `Unsupported("tsvector")?`.

---

## 7. Data awal (seed)

Skrip `prisma/seed.ts` harus **idempoten** (pakai `upsert`). Isi minimal:

| Tabel | Data |
|---|---|
| `pengaturan_situs` | Lihat tabel di bawah |
| `jenis_acara` | Seminar & Pelatihan, Rapat / Pertemuan, Pertunjukan & Budaya, Pendidikan, Olahraga, Lainnya |
| `sarana` | Area parkir luas, Toilet umum, Panggung, Kursi & meja, Wi-Fi gratis, Sumber listrik |
| `kategori_fasilitas` | Gedung & Aula, Taman, Wisata pantai, Auditorium |
| `pengguna` | 1 admin + 2 peminjam (kata sandi di-hash; kredensial demo hanya di README dev) |
| `fasilitas` | Minimal 24 tempat (agar pagination Semua Tempat teruji), termasuk Wilhelmina Park, Pantai Pasir Padi, Gedung Serbaguna Pangkalpinang, lengkap dengan foto, sarana, aturan, `jam_operasional` Senin–Minggu 08.00–23.00 |
| `faq` | 4 pertanyaan umum |
| `peminjaman` | Beberapa contoh di semua status, dengan `slot_peminjaman`, `struk` (status selesai), dan beberapa `ulasan`; sinkronkan `rating_avg` & `review_count` |

Isi `pengaturan_situs`:

| kunci | nilai awal | keterangan |
|---|---|---|
| `jam_bantuan_mulai` | `08:00` | Awal jam layanan chat admin |
| `jam_bantuan_selesai` | `16:00` | Akhir jam layanan chat admin |
| `estimasi_balas_menit` | `5` | Teks "Biasanya membalas dalam 5 menit" |
| `sla_proses_hari_kerja` | `2` | Admin memproses maksimal 2 hari kerja |
| `min_pengajuan_hari_sebelum` | `3` | Pengajuan paling lambat H-n sebelum acara |
| `batas_pembatalan_hari` | `1` | Pembatalan paling lambat H-n |
| `biaya_layanan` | `0` | Biaya layanan (Rp); tampil "Gratis" bila 0 |
| `maks_durasi_jam` | `12` | Batas durasi satu peminjaman |
| `kontak_alamat` / `kontak_telepon` / `kontak_email` | *(kosong)* | Isi untuk footer |

---

## 8. Query penting

Semua query raw memakai `prisma.$queryRaw` **tagged template** (parameter otomatis di-bind). Jangan memakai `$queryRawUnsafe`.

**Statistik Profil (4 kartu) & Dashboard Admin**

```ts
const [row] = await prisma.$queryRaw<{ total: number; menunggu: number; aktif: number; selesai: number }[]>`
  SELECT COUNT(*)::int                                                      AS total,
         COUNT(*) FILTER (WHERE status = 'menunggu')::int                   AS menunggu,
         COUNT(*) FILTER (WHERE status IN ('disetujui','berlangsung'))::int AS aktif,
         COUNT(*) FILTER (WHERE status = 'selesai')::int                    AS selesai
  FROM peminjaman
  WHERE pengguna_id = ${penggunaId}`;
```

**Ketersediaan jam untuk satu tanggal** (kalender + slot jam)

```sql
-- Jam yang sudah dipesan
SELECT jam_slot FROM slot_peminjaman WHERE fasilitas_id = $1 AND tanggal_slot = $2;

-- Penutupan manual oleh admin pada tanggal tsb (WIB)
SELECT start_at, end_at, alasan FROM jadwal_ditutup
WHERE fasilitas_id = $1
  AND start_at <  (($2::date + 1)::timestamp AT TIME ZONE 'Asia/Jakarta')
  AND end_at   >  (($2::date)::timestamp     AT TIME ZONE 'Asia/Jakarta');

-- Jam operasional hari tsb (ISODOW: 1=Senin … 7=Minggu)
SELECT is_open, jam_buka, jam_tutup FROM jam_operasional
WHERE fasilitas_id = $1 AND hari = EXTRACT(ISODOW FROM $2::date);
```

**Pencarian tempat (Semua Tempat)**

```sql
SELECT f.*
FROM fasilitas f
WHERE f.status = 'aktif'
  AND (f.search_vector @@ websearch_to_tsquery('simple', $1)
       OR f.nama % $1)                         -- trigram, toleran salah ketik
ORDER BY ts_rank(f.search_vector, websearch_to_tsquery('simple', $1)) DESC, f.rating_avg DESC
LIMIT 12 OFFSET $2;
```

Filter tambahan dirangkai dengan Prisma `where` (kategori, rentang `kapasitas`, rentang `harga_per_jam`) dan, untuk sarana, syarat "harus memiliki **semua** sarana terpilih" (`HAVING COUNT(DISTINCT sarana_id) = <jumlah dipilih>`). Filter tanggal = eksklusikan fasilitas yang seluruh jam operasionalnya hari itu sudah terisi di `slot_peminjaman` atau tertutup di `jadwal_ditutup`.

**Jadwal Mendatang (Profil)**

```ts
prisma.peminjaman.findMany({
  where: { penggunaId, status: 'disetujui', tanggal: { gte: hariIniWIB() } },
  orderBy: [{ tanggal: 'asc' }, { jamMulai: 'asc' }],
  take: 5,
  select: { id: true, namaAcara: true, tanggal: true, jamMulai: true, jamSelesai: true,
            fasilitas: { select: { nama: true } }, jenisAcara: { select: { nama: true } } },
});
```

**Distribusi rating (bar 5→1) & pembaruan cache**

```sql
SELECT rating, COUNT(*)::int AS jumlah FROM ulasan
WHERE fasilitas_id = $1 AND is_visible = true GROUP BY rating ORDER BY rating DESC;

UPDATE fasilitas f
SET rating_avg   = COALESCE(r.rata, 0),
    review_count = COALESCE(r.jumlah, 0)
FROM (SELECT ROUND(AVG(rating)::numeric, 1) AS rata, COUNT(*)::int AS jumlah
      FROM ulasan WHERE fasilitas_id = $1 AND is_visible = true) r
WHERE f.id = $1;
```

**Kode peminjaman `PKP-TAHUN-RANDOM`** — dibuat dengan 10 karakter heksadesimal acak dan tetap dilindungi indeks unik pada `peminjaman.kode`. Jika terjadi benturan kode yang sangat jarang, transaksi mencoba membuat kode baru.

```text
PKP-2026-7A4F92C1D3
```

`urutan_kode` masih dipakai seed untuk nomor contoh deterministik, bukan untuk permohonan baru.

**Job otomatis status** (route cron, jalankan tiap 5–15 menit)

```sql
UPDATE peminjaman SET status = 'berlangsung'
WHERE status = 'disetujui'
  AND ((tanggal + jam_mulai)   AT TIME ZONE 'Asia/Jakarta') <= now()
  AND ((tanggal + jam_selesai) AT TIME ZONE 'Asia/Jakarta') >  now();

UPDATE peminjaman SET status = 'selesai'
WHERE status IN ('disetujui','berlangsung')
  AND ((tanggal + jam_selesai) AT TIME ZONE 'Asia/Jakarta') <= now();
```
Setiap perubahan tetap dicatat ke `log_status_peminjaman` (`changed_by` = null) dan membuat baris `struk` saat `selesai`. Lebih aman dibungkus `prisma.$transaction` agar log dan struk ikut konsisten.

---

## 9. Aturan bisnis yang ditegakkan

1. **Anti double-booking:** `@@unique([fasilitasId, tanggalSlot, jamSlot])` pada `SlotPeminjaman`. Insert slot dilakukan dalam **satu `prisma.$transaction`** bersama insert `peminjaman`; bila Prisma melempar error `P2002`, tampilkan pesan "Jam sudah dipesan" tanpa membocorkan detail database.
2. **Validasi pengajuan (di server, nilai dari `pengaturan_situs`):** tanggal ≥ hari ini + `min_pengajuan_hari_sebelum`; jam dalam jam operasional hari itu; tidak menabrak `jadwal_ditutup`; `jumlah_peserta ≤ fasilitas.kapasitas` (desain menyebut "maksimal 200 orang" untuk Taman Wilhelmina); `durasi_jam` antara 1 dan `maks_durasi_jam`. Gunakan skema validasi (mis. zod) di server action.
3. **Total biaya** = `harga_per_jam × durasi_jam + biaya_layanan`, dihitung di server (jangan percaya nilai dari client) dan dikunci lewat `CHECK`. Harga di `peminjaman` adalah **snapshot**, sehingga perubahan tarif tidak mengubah peminjaman lama.
4. **Data peminjam bersifat snapshot** (`nama_peminjam`, `no_hp`, `email`) karena pengguna bisa mengisi data berbeda dari profil di Langkah 1 dan profil bisa berubah kemudian.
5. **Persetujuan:** hanya `role = 'admin'` yang boleh mengubah menjadi `disetujui`/`ditolak`; penolakan wajib `alasan_penolakan`.
6. **Pembatalan:** peminjam hanya boleh membatalkan status `menunggu`/`disetujui` dan sebelum batas `batas_pembatalan_hari`; slot dilepas (hapus `slot_peminjaman`) dalam transaksi yang sama.
7. **Ulasan:** hanya pemilik peminjaman berstatus `selesai`; satu ulasan per peminjaman (`@unique peminjamanId`); setelah tambah/ubah/sembunyikan ulasan, perbarui `rating_avg` dan `review_count` dalam transaksi yang sama.
8. **Struk** dibuat otomatis saat status menjadi `selesai` (atau `disetujui`, sesuai kebijakan instansi); `nomor_struk` = `peminjaman.kode`.
9. **Soft delete:** fasilitas yang sudah punya riwayat peminjaman **tidak dihapus**; ubah `status` menjadi `nonaktif`. Karena itu relasi `Peminjaman → Fasilitas` tanpa `onDelete: Cascade`.
10. **Keamanan:** simpan `password_hash` (argon2/bcrypt), jangan pernah kata sandi asli; **setiap query data peminjam memfilter `pengguna_id` dari sesi**, bukan dari parameter yang dikirim client; selalu pakai `select` eksplisit agar `password_hash` tidak ikut terkirim ke client.

---

## 10. Catatan khusus Prisma + Next.js

- **Jangan kirim objek Prisma mentah ke Client Component.** `Decimal` dan `DateTime` tidak bisa diserialisasi langsung. Buat tipe DTO dan fungsi pemetaan: `Decimal → number`, kolom `time` → string `"HH:mm"`, kolom `date` → string `"YYYY-MM-DD"`.
- **Satu instance `PrismaClient`** (singleton) di `src/lib/prisma.ts`, ditandai `import "server-only"`, agar hot reload Next.js tidak membuka koneksi berlebih.
- **Zona waktu:** satu helper (mis. `src/lib/waktu.ts`) untuk "hari ini WIB", pembentukan `tanggal`/`jam`, dan konversi ke `timestamptz`.
- **Produksi:** gunakan `prisma migrate deploy` (bukan `migrate dev`), `prisma generate` saat build, dan connection pooler (mis. pgBouncer/Neon pooled URL) dengan `directUrl` untuk migrasi.
- **Jangan** menjalankan `prisma migrate reset` pada database selain lokal.

---

## 11. Indeks & performa

- Daftar peminjaman per pengguna dan filter tab status: `@@index([penggunaId, status, tanggal])`.
- Cek ketersediaan: `@@unique` pada `SlotPeminjaman` (sekaligus penjaga integritas) dan `@@index([fasilitasId, tanggal])` pada `Peminjaman`.
- Dashboard admin (antrian "menunggu", peminjaman terbaru): `@@index([status, tanggal])`, `@@index([submittedAt])`.
- Pencarian tempat: GIN pada `search_vector` (tsvector) dan GIN trigram pada `nama`; `@@index([kategoriFasilitasId, status])` untuk filter kategori.
- Ulasan per fasilitas: `@@index([fasilitasId, isVisible, createdAt])`.
- Tabel yang akan tumbuh besar: `peminjaman`, `slot_peminjaman`, `pesan_percakapan`, `log_status_peminjaman`. Pertimbangkan pengarsipan data lebih dari 2–3 tahun.

---

## 12. Kamus perubahan nama (dari versi sebelumnya)

Gunakan tabel ini bila ada kode atau prompt lama yang masih memakai nama sebelumnya.

| Sebelumnya | Sekarang | Alasan |
|---|---|---|
| `dibuat_pada` / `diperbarui_pada` | `created_at` / `updated_at` | Standar timestamp pencatatan |
| `dibuat_oleh` | `created_by` | Standar pelaku pencatatan |
| `diproses_oleh` / `diproses_pada` | `processed_by` / `processed_at` | Pola `<kata_kerja>_at/_by` |
| `diajukan_pada` | `submitted_at` | idem |
| `dibatalkan_pada` | `cancelled_at` | idem |
| `diubah_oleh` | `changed_by` | idem |
| `login_terakhir` | `last_login_at` | idem |
| `kedaluwarsa_pada` / `digunakan_pada` | `expires_at` / `used_at` | idem |
| `dibaca_pada` / `ditutup_pada` | `read_at` / `closed_at` | idem |
| `mulai_pada` / `selesai_pada` (`jadwal_ditutup`) | `start_at` / `end_at` | idem |
| `aktif`, `tampil`, `terverifikasi`, `buka`, `sampul` | `is_active`, `is_visible`, `is_verified`, `is_open`, `is_cover` | Boolean berawalan `is_` |
| `peran` | `role` | Istilah teknis baku |
| `kata_sandi_hash` | `password_hash` | Istilah teknis baku |
| `foto_url` (pengguna) | `avatar_url` | Istilah teknis baku |
| `teks_alt`, `ikon`, `urutan` | `alt_text`, `icon`, `sort_order` | Istilah teknis baku |
| `rating_rata`, `jumlah_ulasan` (di `fasilitas`) | `rating_avg`, `review_count` | Kolom cache agregat |
| `cari` | `search_vector` | Istilah teknis baku |
| `pengirim_id` (`pesan_percakapan`) | `sender_id` | Pola FK peran |
| `admin_id` (`percakapan`) | `handled_by` | Pola FK peran |
| `kategori_id` (`fasilitas`) | `kategori_fasilitas_id` | FK = nama tabel rujukan + `_id` |
| `token_reset_sandi` (tabel) | `password_reset_token` | Tabel teknis berbahasa Inggris |
| `terakhir` (`urutan_kode`) | `nomor_terakhir` | Lebih jelas |
| Enum `PeranPengguna` | `Role` (tipe DB `user_role`) | Selaras dengan kolom `role` |

Yang **tidak** berubah: seluruh nama tabel domain (`pengguna`, `fasilitas`, `peminjaman`, …), kolom domain (`nama_lengkap`, `jumlah_peserta`, `jam_mulai`, `harga_per_jam`, …), nilai enum status (`menunggu`, `disetujui`, …), dan kunci di `pengaturan_situs`.
