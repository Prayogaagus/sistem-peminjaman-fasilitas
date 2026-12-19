This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## PostgreSQL lokal PKPVenue

Untuk instalasi baru, jalankan perintah berikut dari root proyek dengan Node.js 24 dan Docker Compose. PostgreSQL 16 tersedia pada port 55432 di loopback. Salin contoh konfigurasi hanya saat membuat lingkungan baru.

```powershell
Copy-Item .env.example .env
docker compose up -d --wait
npm ci
npm run db:deploy
npm run db:seed
npx prisma validate
npx prisma migrate status
npm run db:studio
```

Pada mesin pengembangan ini sudah tersedia cluster PostgreSQL 18 di folder lokal `.pgdata` pada port yang sama. Bila memakai cluster tersebut, lewati langkah Docker. Untuk menyalakannya kembali atau menghentikannya setelah selesai:

```powershell
pg_ctl -D .pgdata -l .pgdata/server.log -w start
pg_ctl -D .pgdata -m fast -w stop
```

Gunakan `npm run db:migrate -- --name nama_perubahan` untuk membuat migrasi pengembangan. Untuk deployment, pasang dependensi build (termasuk Prisma CLI) agar `postinstall` menghasilkan client, lalu jalankan `npm run db:deploy`. Aplikasi menggunakan `DATABASE_URL`. Jika memakai pooler, atur juga `DIRECT_URL` ke koneksi langsung untuk Prisma CLI.

### Akun dan data demo

Seed hanya untuk database lokal bernama `pkpvenue`. Email demo adalah `admin@example.test`, `peminjam1@example.test`, dan `peminjam2@example.test`. Kata sandi awal mengikuti `SEED_DEMO_PASSWORD` di lingkungan pengembangan (contoh lokal `DemoLokalPKP2026`). Menjalankan seed lagi mempertahankan kata sandi akun yang sudah ada.

Seed memuat 24 tempat, tujuh contoh peminjaman pada Desember 2026, serta dua struk dan dua ulasan dari peminjaman selesai. Tiga FAQ yang masih menunggu jawaban resmi disimpan nonaktif. Data demo tidak diambil dari penyimpanan browser.

### Masuk dan Daftar

Isi `AUTH_SECRET` dengan nilai acak per lingkungan dan `SEED_DEMO_PASSWORD` dengan kata sandi demo pilihan Anda sebelum seeding. Buka `/masuk` untuk akun admin `admin@example.test` dan akun peminjam `peminjam1@example.test`. Akun peminjam kedua tetap tersedia untuk fixture riwayat. Akun admin dapat keluar melalui `/keluar`.

Sesi biasa kedaluwarsa setelah delapan jam dan cookie sesi berakhir saat browser ditutup. **Ingat saya** menyimpan sesi hingga 30 hari. Sesi lama tanpa klaim peran perlu login ulang. Variabel `SESSION_SECRET` masih dibaca bila `AUTH_SECRET` belum diisi.

Percobaan masuk dibatasi selama 15 menit di PostgreSQL per email dan per IP. Pada hosting sendiri, set `AUTH_TRUSTED_IP_HEADER` ke header tunggal yang selalu ditimpa reverse proxy, misalnya `x-real-ip`. Tanpa header tepercaya, permintaan berbagi batas cadangan. Baris kedaluwarsa di `percobaan_masuk` bisa dibersihkan oleh pemeliharaan database. Tautan **Lupa kata sandi?** mengarah ke bagian bantuan sampai alur reset tersedia.

## Transaksi dan deployment

Jalankan uji lokal berikut setelah database dimigrasi dan seed tersedia. Skrip menggunakan fasilitas sementara dan membersihkan baris uji. Satu kode peminjaman yang berhasil tetap teralokasi.

```powershell
npm run test:double-booking
```

Konfigurasikan `DATABASE_URL` untuk aplikasi, `DIRECT_URL` untuk migrasi bila aplikasi memakai pooler, dan rahasia terpisah `AUTH_SECRET` serta `CRON_SECRET`. Build menjalankan `prisma generate` melalui `postinstall`. Terapkan migrasi produksi lewat `npm run db:deploy` sebelum mengalihkan trafik.

Jadwalkan permintaan GET ke `/api/cron/status-peminjaman` tiap 5–15 menit dengan header `Authorization: Bearer <CRON_SECRET>`. Untuk Vercel Cron dengan interval lima menit, daftarkan path tersebut lewat `vercel.json` dengan ekspresi `*/5 * * * *` jika paket mendukungnya. Vercel mengirim header dari variabel `CRON_SECRET`. Endpoint mencatat perubahan status yang belum diproses dan menerbitkan struk saat peminjaman selesai. [Dokumentasi Vercel Cron](https://vercel.com/docs/cron-jobs/manage-cron-jobs).

Sebelum migrasi produksi, buat snapshot penyedia atau backup `pg_dump -Fc` dengan akses terbatas dan uji pemulihan di database lain. Jika migrasi gagal, hentikan rollout, identifikasi perubahan yang sudah diterapkan, lalu rekonsiliasi dengan `prisma migrate resolve` sesuai keadaan database. Untuk migrasi yang sudah sukses, utamakan migrasi koreksi. Jika perlu memulihkan snapshot, hentikan penulisan dan perhitungkan transaksi setelah waktu backup. [Panduan Prisma untuk migrasi gagal dan hotfix](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/patching-and-hotfixing).

Fungsi persetujuan, penolakan, dan moderasi memeriksa peran admin dari PostgreSQL. Integrasi dari layar Admin terpisah dari alur peminjam.
