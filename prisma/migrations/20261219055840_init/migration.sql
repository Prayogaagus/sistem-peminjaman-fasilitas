CREATE EXTENSION IF NOT EXISTS pg_trgm;
-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('peminjam', 'admin');

-- CreateEnum
CREATE TYPE "status_fasilitas" AS ENUM ('aktif', 'nonaktif', 'perawatan');

-- CreateEnum
CREATE TYPE "status_peminjaman" AS ENUM ('menunggu', 'disetujui', 'berlangsung', 'selesai', 'ditolak', 'dibatalkan');

-- CreateEnum
CREATE TYPE "status_percakapan" AS ENUM ('terbuka', 'ditutup');

-- CreateTable
CREATE TABLE "pengguna" (
    "id" SERIAL NOT NULL,
    "nama_lengkap" VARCHAR(120) NOT NULL,
    "email" VARCHAR(160) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "no_hp" VARCHAR(20),
    "instansi" VARCHAR(160),
    "avatar_url" VARCHAR(500),
    "role" "user_role" NOT NULL DEFAULT 'peminjam',
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_token" (
    "id" SERIAL NOT NULL,
    "pengguna_id" INTEGER NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "used_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kategori_fasilitas" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(80) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,

    CONSTRAINT "kategori_fasilitas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fasilitas" (
    "id" SERIAL NOT NULL,
    "kategori_fasilitas_id" INTEGER NOT NULL,
    "nama" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "label_lokasi" VARCHAR(120),
    "deskripsi" TEXT,
    "alamat" VARCHAR(300) NOT NULL,
    "kecamatan" VARCHAR(80),
    "kelurahan" VARCHAR(80),
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "kapasitas" INTEGER NOT NULL,
    "harga_per_jam" INTEGER NOT NULL,
    "rating_avg" DECIMAL(2,1) NOT NULL DEFAULT 0,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "status" "status_fasilitas" NOT NULL DEFAULT 'aktif',
    "created_by" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,


    CONSTRAINT "fasilitas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "foto_fasilitas" (
    "id" SERIAL NOT NULL,
    "fasilitas_id" INTEGER NOT NULL,
    "url" VARCHAR(500) NOT NULL,
    "alt_text" VARCHAR(200),
    "sort_order" SMALLINT NOT NULL DEFAULT 0,
    "is_cover" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "foto_fasilitas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sarana" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(80) NOT NULL,
    "icon" VARCHAR(40),

    CONSTRAINT "sarana_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fasilitas_sarana" (
    "fasilitas_id" INTEGER NOT NULL,
    "sarana_id" INTEGER NOT NULL,

    CONSTRAINT "fasilitas_sarana_pkey" PRIMARY KEY ("fasilitas_id","sarana_id")
);

-- CreateTable
CREATE TABLE "aturan_fasilitas" (
    "id" SERIAL NOT NULL,
    "fasilitas_id" INTEGER NOT NULL,
    "sort_order" SMALLINT NOT NULL DEFAULT 1,
    "isi" VARCHAR(300) NOT NULL,

    CONSTRAINT "aturan_fasilitas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jam_operasional" (
    "id" SERIAL NOT NULL,
    "fasilitas_id" INTEGER NOT NULL,
    "hari" SMALLINT NOT NULL,
    "is_open" BOOLEAN NOT NULL DEFAULT true,
    "jam_buka" TIME(0) NOT NULL DEFAULT '08:00:00'::time,
    "jam_tutup" TIME(0) NOT NULL DEFAULT '23:00:00'::time,

    CONSTRAINT "jam_operasional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jadwal_ditutup" (
    "id" SERIAL NOT NULL,
    "fasilitas_id" INTEGER NOT NULL,
    "start_at" TIMESTAMPTZ(3) NOT NULL,
    "end_at" TIMESTAMPTZ(3) NOT NULL,
    "alasan" VARCHAR(200),
    "created_by" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jadwal_ditutup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jenis_acara" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(80) NOT NULL,

    CONSTRAINT "jenis_acara_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "peminjaman" (
    "id" SERIAL NOT NULL,
    "kode" VARCHAR(20) NOT NULL,
    "pengguna_id" INTEGER NOT NULL,
    "fasilitas_id" INTEGER NOT NULL,
    "jenis_acara_id" INTEGER NOT NULL,
    "nama_peminjam" VARCHAR(120) NOT NULL,
    "no_hp" VARCHAR(20) NOT NULL,
    "email" VARCHAR(160) NOT NULL,
    "instansi" VARCHAR(160),
    "nama_acara" VARCHAR(200) NOT NULL,
    "jumlah_peserta" INTEGER NOT NULL,
    "deskripsi_acara" TEXT,
    "tanggal" DATE NOT NULL,
    "jam_mulai" TIME(0) NOT NULL,
    "jam_selesai" TIME(0) NOT NULL,
    "durasi_jam" SMALLINT NOT NULL,
    "harga_per_jam" INTEGER NOT NULL,
    "biaya_layanan" INTEGER NOT NULL DEFAULT 0,
    "total_biaya" INTEGER NOT NULL,
    "status" "status_peminjaman" NOT NULL DEFAULT 'menunggu',
    "alasan_penolakan" VARCHAR(300),
    "alasan_pembatalan" VARCHAR(300),
    "catatan_admin" VARCHAR(300),
    "processed_by" INTEGER,
    "processed_at" TIMESTAMPTZ(3),
    "cancelled_at" TIMESTAMPTZ(3),
    "submitted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "peminjaman_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "slot_peminjaman" (
    "id" SERIAL NOT NULL,
    "peminjaman_id" INTEGER NOT NULL,
    "fasilitas_id" INTEGER NOT NULL,
    "tanggal_slot" DATE NOT NULL,
    "jam_slot" SMALLINT NOT NULL,

    CONSTRAINT "slot_peminjaman_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "log_status_peminjaman" (
    "id" SERIAL NOT NULL,
    "peminjaman_id" INTEGER NOT NULL,
    "status_dari" "status_peminjaman",
    "status_ke" "status_peminjaman" NOT NULL,
    "changed_by" INTEGER,
    "catatan" VARCHAR(300),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "log_status_peminjaman_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "struk" (
    "id" SERIAL NOT NULL,
    "peminjaman_id" INTEGER NOT NULL,
    "nomor_struk" VARCHAR(20) NOT NULL,
    "tanggal_terbit" DATE NOT NULL,
    "subtotal" INTEGER NOT NULL,
    "biaya_layanan" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "struk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urutan_kode" (
    "tahun" INTEGER NOT NULL,
    "nomor_terakhir" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "urutan_kode_pkey" PRIMARY KEY ("tahun")
);

-- CreateTable
CREATE TABLE "ulasan" (
    "id" SERIAL NOT NULL,
    "peminjaman_id" INTEGER NOT NULL,
    "fasilitas_id" INTEGER NOT NULL,
    "pengguna_id" INTEGER NOT NULL,
    "rating" SMALLINT NOT NULL,
    "komentar" VARCHAR(1000),
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ulasan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "percakapan" (
    "id" SERIAL NOT NULL,
    "pengguna_id" INTEGER NOT NULL,
    "peminjaman_id" INTEGER,
    "handled_by" INTEGER,
    "status" "status_percakapan" NOT NULL DEFAULT 'terbuka',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMPTZ(3),

    CONSTRAINT "percakapan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pesan_percakapan" (
    "id" SERIAL NOT NULL,
    "percakapan_id" INTEGER NOT NULL,
    "sender_id" INTEGER NOT NULL,
    "isi" TEXT NOT NULL,
    "read_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pesan_percakapan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faq" (
    "id" SERIAL NOT NULL,
    "pertanyaan" VARCHAR(255) NOT NULL,
    "jawaban" TEXT NOT NULL,
    "sort_order" SMALLINT NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "faq_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengaturan_situs" (
    "kunci" VARCHAR(80) NOT NULL,
    "nilai" VARCHAR(500) NOT NULL,
    "deskripsi" VARCHAR(200),
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "pengaturan_situs_pkey" PRIMARY KEY ("kunci")
);

-- Choose the dictionary at migration time so the generated expression is immutable.
DO $migration$
DECLARE
  dictionary regconfig := 'pg_catalog.simple'::regconfig;
BEGIN
  IF EXISTS (SELECT FROM pg_ts_config WHERE cfgname = 'indonesian'
             AND cfgnamespace = 'pg_catalog'::regnamespace) THEN
    dictionary := 'pg_catalog.indonesian'::regconfig;
  END IF;
  EXECUTE format(
    $ddl$ALTER TABLE "fasilitas" ADD COLUMN "search_vector" tsvector GENERATED ALWAYS AS (
      to_tsvector(%L::regconfig, coalesce("nama",'') || ' ' || coalesce("deskripsi",'') || ' ' || coalesce("alamat",''))
    ) STORED$ddl$, dictionary::text);
END
$migration$;
-- CreateIndex
CREATE UNIQUE INDEX "pengguna_email_key" ON "pengguna"("email");

-- CreateIndex
CREATE INDEX "pengguna_role_idx" ON "pengguna"("role");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_token_token_hash_key" ON "password_reset_token"("token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_fasilitas_slug_key" ON "kategori_fasilitas"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "fasilitas_slug_key" ON "fasilitas"("slug");

-- CreateIndex
CREATE INDEX "fasilitas_kategori_fasilitas_id_status_idx" ON "fasilitas"("kategori_fasilitas_id", "status");

-- CreateIndex
CREATE INDEX "fasilitas_status_idx" ON "fasilitas"("status");

-- CreateIndex
CREATE INDEX "fasilitas_search_vector_idx" ON "fasilitas" USING GIN ("search_vector");

-- CreateIndex
CREATE INDEX "fasilitas_nama_idx" ON "fasilitas" USING GIN ("nama" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "foto_fasilitas_fasilitas_id_sort_order_idx" ON "foto_fasilitas"("fasilitas_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "sarana_nama_key" ON "sarana"("nama");

-- CreateIndex
CREATE INDEX "aturan_fasilitas_fasilitas_id_sort_order_idx" ON "aturan_fasilitas"("fasilitas_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "jam_operasional_fasilitas_id_hari_key" ON "jam_operasional"("fasilitas_id", "hari");

-- CreateIndex
CREATE INDEX "jadwal_ditutup_fasilitas_id_start_at_end_at_idx" ON "jadwal_ditutup"("fasilitas_id", "start_at", "end_at");

-- CreateIndex
CREATE UNIQUE INDEX "jenis_acara_nama_key" ON "jenis_acara"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "peminjaman_kode_key" ON "peminjaman"("kode");

-- CreateIndex
CREATE INDEX "peminjaman_pengguna_id_status_tanggal_idx" ON "peminjaman"("pengguna_id", "status", "tanggal");

-- CreateIndex
CREATE INDEX "peminjaman_fasilitas_id_tanggal_idx" ON "peminjaman"("fasilitas_id", "tanggal");

-- CreateIndex
CREATE INDEX "peminjaman_status_tanggal_idx" ON "peminjaman"("status", "tanggal");

-- CreateIndex
CREATE INDEX "peminjaman_submitted_at_idx" ON "peminjaman"("submitted_at");

-- CreateIndex
CREATE INDEX "slot_peminjaman_peminjaman_id_idx" ON "slot_peminjaman"("peminjaman_id");

-- CreateIndex
CREATE UNIQUE INDEX "slot_peminjaman_fasilitas_id_tanggal_slot_jam_slot_key" ON "slot_peminjaman"("fasilitas_id", "tanggal_slot", "jam_slot");

-- CreateIndex
CREATE INDEX "log_status_peminjaman_peminjaman_id_created_at_idx" ON "log_status_peminjaman"("peminjaman_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "struk_peminjaman_id_key" ON "struk"("peminjaman_id");

-- CreateIndex
CREATE UNIQUE INDEX "struk_nomor_struk_key" ON "struk"("nomor_struk");

-- CreateIndex
CREATE UNIQUE INDEX "ulasan_peminjaman_id_key" ON "ulasan"("peminjaman_id");

-- CreateIndex
CREATE INDEX "ulasan_fasilitas_id_is_visible_created_at_idx" ON "ulasan"("fasilitas_id", "is_visible", "created_at");

-- CreateIndex
CREATE INDEX "ulasan_pengguna_id_idx" ON "ulasan"("pengguna_id");

-- CreateIndex
CREATE INDEX "percakapan_pengguna_id_status_idx" ON "percakapan"("pengguna_id", "status");

-- CreateIndex
CREATE INDEX "percakapan_handled_by_status_idx" ON "percakapan"("handled_by", "status");

-- CreateIndex
CREATE INDEX "pesan_percakapan_percakapan_id_created_at_idx" ON "pesan_percakapan"("percakapan_id", "created_at");

-- CreateIndex
CREATE INDEX "faq_is_active_sort_order_idx" ON "faq"("is_active", "sort_order");

-- AddForeignKey
ALTER TABLE "password_reset_token" ADD CONSTRAINT "password_reset_token_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fasilitas" ADD CONSTRAINT "fasilitas_kategori_fasilitas_id_fkey" FOREIGN KEY ("kategori_fasilitas_id") REFERENCES "kategori_fasilitas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fasilitas" ADD CONSTRAINT "fasilitas_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "foto_fasilitas" ADD CONSTRAINT "foto_fasilitas_fasilitas_id_fkey" FOREIGN KEY ("fasilitas_id") REFERENCES "fasilitas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fasilitas_sarana" ADD CONSTRAINT "fasilitas_sarana_fasilitas_id_fkey" FOREIGN KEY ("fasilitas_id") REFERENCES "fasilitas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fasilitas_sarana" ADD CONSTRAINT "fasilitas_sarana_sarana_id_fkey" FOREIGN KEY ("sarana_id") REFERENCES "sarana"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aturan_fasilitas" ADD CONSTRAINT "aturan_fasilitas_fasilitas_id_fkey" FOREIGN KEY ("fasilitas_id") REFERENCES "fasilitas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jam_operasional" ADD CONSTRAINT "jam_operasional_fasilitas_id_fkey" FOREIGN KEY ("fasilitas_id") REFERENCES "fasilitas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jadwal_ditutup" ADD CONSTRAINT "jadwal_ditutup_fasilitas_id_fkey" FOREIGN KEY ("fasilitas_id") REFERENCES "fasilitas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jadwal_ditutup" ADD CONSTRAINT "jadwal_ditutup_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peminjaman" ADD CONSTRAINT "peminjaman_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peminjaman" ADD CONSTRAINT "peminjaman_fasilitas_id_fkey" FOREIGN KEY ("fasilitas_id") REFERENCES "fasilitas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peminjaman" ADD CONSTRAINT "peminjaman_jenis_acara_id_fkey" FOREIGN KEY ("jenis_acara_id") REFERENCES "jenis_acara"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peminjaman" ADD CONSTRAINT "peminjaman_processed_by_fkey" FOREIGN KEY ("processed_by") REFERENCES "pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "slot_peminjaman" ADD CONSTRAINT "slot_peminjaman_peminjaman_id_fkey" FOREIGN KEY ("peminjaman_id") REFERENCES "peminjaman"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "slot_peminjaman" ADD CONSTRAINT "slot_peminjaman_fasilitas_id_fkey" FOREIGN KEY ("fasilitas_id") REFERENCES "fasilitas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_status_peminjaman" ADD CONSTRAINT "log_status_peminjaman_peminjaman_id_fkey" FOREIGN KEY ("peminjaman_id") REFERENCES "peminjaman"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_status_peminjaman" ADD CONSTRAINT "log_status_peminjaman_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "struk" ADD CONSTRAINT "struk_peminjaman_id_fkey" FOREIGN KEY ("peminjaman_id") REFERENCES "peminjaman"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ulasan" ADD CONSTRAINT "ulasan_peminjaman_id_fkey" FOREIGN KEY ("peminjaman_id") REFERENCES "peminjaman"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ulasan" ADD CONSTRAINT "ulasan_fasilitas_id_fkey" FOREIGN KEY ("fasilitas_id") REFERENCES "fasilitas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ulasan" ADD CONSTRAINT "ulasan_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "percakapan" ADD CONSTRAINT "percakapan_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "percakapan" ADD CONSTRAINT "percakapan_peminjaman_id_fkey" FOREIGN KEY ("peminjaman_id") REFERENCES "peminjaman"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "percakapan" ADD CONSTRAINT "percakapan_handled_by_fkey" FOREIGN KEY ("handled_by") REFERENCES "pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pesan_percakapan" ADD CONSTRAINT "pesan_percakapan_percakapan_id_fkey" FOREIGN KEY ("percakapan_id") REFERENCES "percakapan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pesan_percakapan" ADD CONSTRAINT "pesan_percakapan_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "pengguna"("id") ON DELETE CASCADE ON UPDATE CASCADE;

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
