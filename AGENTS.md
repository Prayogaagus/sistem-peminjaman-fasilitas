# AGENTS.md — Implementasi Desain PKPVenue

Panduan untuk coding agent (Claude Code, Cursor, Copilot, dll.) agar tampilan website **sistem-peminjaman-fasilitas** sama persis dengan desain Figma PKPVenue. Baca seluruh file ini sebelum menulis kode.

## 0. Sumber desain (sumber kebenaran)

- **File Figma:** https://www.figma.com/design/LmS21PLLobPaFW9YUSG3YH (fileKey `LmS21PLLobPaFW9YUSG3YH`)
- Jika Figma MCP tersedia, panggil `get_design_context` dan `get_screenshot` per frame di bawah sebelum membuat halamannya. Angka di dokumen ini adalah ringkasan; **Figma yang menang jika ada selisih**.

| Halaman | Frame Figma | Node ID |
|---|---|---|
| Beranda (Hero, Tempat, Peminjaman, Bantuan, Footer) | PKPVenue — Beranda | `1:2` |
| Detail Fasilitas | Detail Fasilitas | `8:2` |
| Profil Saya | Profil Saya | `9:2` |
| Profil — tab Kata Sandi | Profil Saya — Tab Kata Sandi (state) | `9:325` |
| Ajukan Peminjaman langkah 1–4 | Ajukan Peminjaman — 1…4 | `11:15`, `11:139`, `11:406`, `11:552` |
| Modal Struk Peminjaman | Modal — Struk Peminjaman | `12:68` |
| Modal Detail Peminjaman | Modal — Detail Peminjaman | `12:158` |

Kotak krem bertuliskan "Foto …" di desain adalah **placeholder gambar**. Ganti dengan `next/image` dari data asli. Teks dalam kurung siku seperti `[ALAMAT KANTOR]`, `[NOMOR TELEPON]`, `[EMAIL RESMI]` adalah placeholder: ambil dari konfigurasi/env, jangan dikarang.

## 1. Konteks proyek

- Next.js **App Router** + TypeScript, folder `src/app`, styling **CSS Modules** (`*.module.css`) + `globals.css`.
- Struktur yang sudah ada:
  - `src/app/(Dashboard)/Admin/…` (JadwalFasilitas, KelolaFasilitas, Tambah) → **area Admin. JANGAN diubah.**
  - `src/components/(Admin)/…` (Dashboard, JadwalFasilitas, KelolaFasilitas, Navbar, Sidebar) → **JANGAN diubah.**
  - `src/app/page.tsx`, `layout.tsx`, `globals.css`, `layout.module.css`.
- Desain ini untuk **sisi pengguna (peminjam)**, bukan Admin. Buat route group baru, sejajar dengan `(Dashboard)`.
- Sebelum mulai, periksa: `package.json` (versi Next/React, library yang sudah ada), isi `globals.css`, `layout.tsx`, dan satu halaman Admin untuk meniru konvensi penamaan, impor, dan pola data fetching.

### Struktur yang disarankan (sesuaikan bila route sudah ada)

```
src/app/(User)/
  layout.tsx                  # Header + Footer
  beranda/page.tsx            # Beranda (atau pakai src/app/page.tsx bila masih placeholder)
  tempat/[id]/page.tsx        # Detail Fasilitas
  peminjaman/page.tsx         # Riwayat peminjaman
  peminjaman/ajukan/page.tsx  # Form 4 langkah
  profil/page.tsx             # Profil Saya
src/components/(User)/
  Header/  Footer/  Button/  SectionHeading/  StatusPill/  Chip/  Tabs/
  VenueCard/  BookingRow/  BookingCard/  Calendar/  TimeSlots/  Field/
  Stepper/  VenueSummary/  ReviewCard/  Modal/  HelpSection/
  Decor/ (Blob, Splat, TitleBrush, WaveDivider)
```

Satu komponen = satu folder berisi `index.tsx` dan `<Nama>.module.css`, seperti pola `components/(Admin)/Dashboard`. Jangan menaruh logika bisnis di komponen tampilan. Pertahankan semua fungsi, handler, API call, dan alur yang sudah ada.

## 2. Design tokens

Tambahkan ke `:root` di `globals.css` (jangan menimpa variabel yang sudah dipakai Admin; beri prefix `--pkp-`). Dilarang menulis hex langsung di CSS Module: selalu pakai variabel.

```css
:root {
  /* Brand */
  --pkp-orange: #E8470F;
  --pkp-orange-text: #C2410C;      /* teks oranye kecil (eyebrow, link) */
  --pkp-orange-dark: #9A3412;
  --pkp-orange-soft: #FFF3EC;      /* latar ikon/chip aktif */
  --pkp-peach: #FFC9AE;
  --pkp-peach-light: #F4B89E;

  /* Netral hangat */
  --pkp-ink: #1C1410;              /* teks utama, tombol gelap */
  --pkp-text: #3B2A20;
  --pkp-muted: #6B5A4E;
  --pkp-subtle: #8A786B;           /* placeholder input */
  --pkp-bg: #FBF7F2;               /* latar halaman */
  --pkp-surface: #FFFFFF;
  --pkp-border: #F0E7DE;
  --pkp-border-strong: #E7DCD1;
  --pkp-image-placeholder: #EADFD3;

  /* Footer — JANGAN pakai --pkp-ink untuk footer */
  --pkp-footer-bg: #F4EBE2;
  --pkp-footer-border: #E9DCCF;

  /* Slot jam / kalender */
  --pkp-booked-bg: #F3EEE9;
  --pkp-booked-text: #A8998D;
  --pkp-star: #F59E0B;

  /* Status */
  --pkp-st-berlangsung-bg: #FFEDD5;  --pkp-st-berlangsung-fg: #9A3412;
  --pkp-st-disetujui-bg:   #DBEAFE;  --pkp-st-disetujui-fg:   #1E40AF;
  --pkp-st-menunggu-bg:    #FEF3C7;  --pkp-st-menunggu-fg:    #92400E;
  --pkp-st-selesai-bg:     #DCFCE7;  --pkp-st-selesai-fg:     #166534;
  --pkp-st-dibatalkan-bg:  #F1F5F9;  --pkp-st-dibatalkan-fg:  #334155;
  --pkp-st-ditolak-bg:     #FEE2E2;  --pkp-st-ditolak-fg:     #991B1B;
  --pkp-online: #16A34A;  --pkp-online-bg: #F0FDF4;

  /* Radius */
  --pkp-r-input: 12px;
  --pkp-r-card: 20px;   /* kartu kecil, stat, review */
  --pkp-r-panel: 24px;  /* kartu besar, form, booking */
  --pkp-r-media: 28px;  /* foto hero/galeri */
  --pkp-r-modal: 28px;
  --pkp-r-pill: 999px;

  /* Shadow */
  --pkp-shadow: 0 1px 2px rgba(60,30,10,.05), 0 12px 32px rgba(60,30,10,.07);
  --pkp-shadow-modal: 0 24px 64px rgba(0,0,0,.22);

  /* Layout */
  --pkp-container: 1200px;
  --pkp-gutter: 120px;   /* padding samping di 1440px; mengecil di breakpoint */
}
```

### Tipografi

Muat lewat `next/font/google` di `layout.tsx` (bukan `<link>`), ekspos sebagai variabel CSS:
- **Plus Jakarta Sans** (700, 800) → judul. `--font-heading`
- **Inter** (400, 500, 600, 700) → teks isi, tombol, label. `--font-body`

| Peran | Font | Ukuran / line-height | Letter-spacing |
|---|---|---|---|
| H1 hero | PJS 800 | 64 / 104% | -3% |
| H2 section | PJS 700 | 44 / 110% | -2% |
| H1 halaman (Profil, Ajukan) | PJS 700 | 36–40 / 110% | -2% |
| H3 kartu / modal | PJS 700 | 20–26 | -1% |
| Angka harga besar | PJS 700 | 30–32 | -2% |
| Body | Inter 400 | 16 / 160–170% | 0 |
| Body kecil / meta | Inter 400–500 | 13–14 | 0 |
| Eyebrow | Inter 600 | 12, uppercase | +14% (warna `--pkp-orange-text`) |
| Tombol | Inter 600 | 15 | 0 |

Responsif: H1 hero turun ke 40px (tablet) dan 34px (mobile), H2 ke 32px / 28px.

## 3. Komponen dasar (spesifikasi)

**Button utama:** pill, bg `--pkp-orange`, teks putih 15/600, padding `14px 24px`, tinggi min 48px. Hover: gelapkan sedikit (`filter: brightness(.94)`), `transition: .2s`. Fokus: outline 2px `--pkp-orange`, offset 2px.
**Button ghost:** pill, bg putih, border 1px `--pkp-border-strong`, teks `--pkp-ink` 14/500, padding `12px 20px`.
**Header:** padding `24px var(--pkp-gutter)`, border-bottom 1px `--pkp-border`, bg `--pkp-bg`. Tiga bagian: brand (logo 36px + "PKP" ink + "Venue" oranye, PJS 800/24), nav pil (bg putih, border `--pkp-border`, padding 6; item padding `10px 18px`, aktif = bg `--pkp-ink` teks putih), user (nama 14/500 + avatar bulat 40px bg ink, inisial putih). Di mobile nav jadi menu hamburger.
**Eyebrow + judul section:** eyebrow di atas H2, jarak 12px.
**Card:** bg putih, border 1px `--pkp-border`, radius `--pkp-r-panel` (atau `--pkp-r-card`), shadow `--pkp-shadow` hanya pada kartu yang "mengambang" (venue card, booking card, form, FAQ, chat).
**Status pill:** pill padding `5px 12px`, font 12/600, warna dari token status.
**Chip filter / tab-pil:** pill, padding `10px 18px`, 14/500. Aktif = bg ink teks putih; tidak aktif = putih + border strong.
**Tabs garis (Profil):** garis bawah 1px `--pkp-border`; tab aktif teks ink 600 dengan garis bawah 2px oranye; item padding `12px 14px`.
**Field:** label 14/500 di atas, input padding `13px 16px`, radius 12, border 1px strong, bg putih, placeholder `--pkp-subtle`. Fokus: border oranye 1.5px. Hint 12px `--pkp-muted`. Textarea tinggi min 120px.
**Kalender (Oktober 2026 di contoh):** sel 40px (52px di form), radius 10, gap 4; hari lewat = teks `#B8A89B`; **hari ini** = outline oranye 1.5px; **sudah dipesan** = bg `--pkp-booked-bg` teks `--pkp-booked-text` (tidak bisa diklik); **dipilih** = bg oranye teks putih bold. Legenda tiga kotak kecil: Tersedia / Sudah dipesan / Dipilih.
**Slot jam:** tombol 36px tinggi, radius 10, label `HH.00`, gap 8, kolom 4 (detail) atau 6 (form). Tersedia: putih + border; dipilih: bg `--pkp-orange-soft` + border & teks oranye 600; dipesan: `--pkp-booked-*`, disabled.
**Slide indicator (Tempat):** pil aktif 32×8 oranye + 3 titik 8×8 `#E4DBD2`, gap 8, rata tengah di bawah grid kartu. Harus berfungsi sebagai carousel/pagination nyata (tombol, `aria-label`, `aria-current`).
**Modal:** overlay `rgba(28,20,16,.55)`, panel putih radius 28, shadow `--pkp-shadow-modal`, lebar 560 (Struk) / 600 (Detail). Tutup dengan Esc, klik overlay, dan tombol Tutup; fokus terkunci di dalam modal (`role="dialog"`, `aria-modal`).

## 4. Dekorasi bertema (khas desain ini)

Semua dekorasi: SVG inline di komponen `Decor/`, `aria-hidden="true"`, `pointer-events: none`, `position: absolute`, di belakang konten (`z-index: 0`, konten `z-index: 1`), dan section memakai `overflow: hidden`.

1. **Blob oranye** (`#E8470F`) besar ±270px yang hanya terlihat sebagian dari tepi layar, plus blob kecil peach (`--pkp-peach`) ±64px di bawahnya. Di Hero ada dua blob besar (kanan atas dan kiri bawah). **Zigzag per section:** Tempat = kanan, Peminjaman = kiri, Bantuan = kanan. Blob tidak boleh menutupi teks atau tombol.
2. **Bercak abstrak (Splat)** ±140×90px di dekat judul section (di atas, tepat setelah ujung judul): bercak oranye tak beraturan + titik kecil oranye/peach + satu goresan peach. Arahnya dicerminkan antar-section agar tidak terlihat identik.
3. **Title Brush:** goresan peach tipis di bawah judul H2 tiap section (lihat layer "Title Brush" di Figma; ambil bentuk persisnya dari `get_design_context`).
4. **Garis abstrak pemisah** (WaveDivider) antara section Peminjaman dan Bantuan: dua kurva bergelombang, lebar penuh container, gradient stroke oranye → transparan di kedua ujung, satu titik oranye + satu titik peach kecil di tengah. Tinggi 64px.

Di mobile, kecilkan blob (±60%) dan sembunyikan Splat bila mengganggu judul.

## 5. Spesifikasi per halaman

Desktop acuan = 1440px lebar, container 1200px (`padding-inline: var(--pkp-gutter)`).

### 5.1 Beranda (`1:2`)
Urutan dan latar (selang-seling): Header → **Hero** (krem) → **Tempat** (putih) → **Peminjaman** (krem) → WaveDivider → **Bantuan** (krem) → **Footer**.

- **Hero:** padding atas 56, bawah 120. Dua kolom, gap 56, rata tengah vertikal. Kiri (lebar ±528): eyebrow "Penyewaan venue · Pangkalpinang", H1 "Temukan **tempat** yang tepat untuk acara Anda" (kata "tempat" oranye), paragraf 18px `--pkp-muted` maks 480px, dua tombol (utama "Cek Ketersediaan", ghost "Lihat Semua Tempat"). Kanan: galeri 3 foto (1 tinggi 296×440 + 2 tumpuk 296×212, radius 28, gap 16).
- **Tempat:** latar putih, padding vertikal 110/96. Header: kiri (eyebrow, H2 "Tempat untuk acara Anda" dengan "acara" oranye, subjudul), kanan tombol ghost "Lihat semua →" rata bawah. Grid **4 kolom**, gap 24, `VenueCard` (padding 10, radius 20, foto 4:3 radius 14, label lokasi uppercase 12px, nama venue PJS 700/18, garis tipis, lalu kapasitas kiri & harga kanan, "Rp250.000" tebal + "/jam" muted). Di bawahnya **Slide Indicator**.
- **Peminjaman:** judul "Peminjaman Anda sebelumnya", chip filter di kanan (Semua aktif, Selesai, Berlangsung, Dibatalkan, Ditolak). Daftar `BookingRow` vertikal, gap 14: foto 120×84 radius 12, nama + meta (tanggal · acara · peserta), kanan status pill di atas harga tebal 18px, tombol ghost aksi ("Lihat Struk" untuk Berlangsung, "Pesan Lagi" untuk lainnya).
- **Bantuan:** padding atas 72, bawah 120. Judul "Butuh bantuan dengan peminjaman Anda?" (maks 640px) + subjudul. Grid 2 kolom sama lebar, gap 24, tinggi sama:
  - *Kartu Chat Admin:* ikon chat dalam kotak `--pkp-orange-soft`, judul "Chat langsung dengan admin", deskripsi, badge "Online · 08.00–16.00 WIB" (hijau), tombol oranye "Chat dengan Admin" + teks "Biasanya membalas dalam 5 menit".
  - *Kartu Pertanyaan Umum:* accordion 4 item, item pertama terbuka (ikon chevron-up oranye dalam kotak soft), lainnya chevron-down. Pakai `<details>`/`aria-expanded`, animasi tinggi halus.
- **Footer:** lihat 5.6.

### 5.2 Detail Fasilitas (`8:2`)
Header (nav aktif = Tempat) → breadcrumb → galeri (1 foto 792×460 + 2 foto 392×222, radius 28, gap 16) → body 2 kolom (kiri 768, kanan 384, gap 48, kolom kanan **sticky** `top: 24px`):
- Kiri: eyebrow jenis tempat, H1 nama (PJS 700/44), baris meta (lokasi · kapasitas · rating bintang + jumlah ulasan), garis, **Deskripsi**, **Kalender Ketersediaan** (kartu: kalender kiri, slot jam kanan dengan tanggal terpilih + jam operasional + legenda), **Fasilitas** (grid 3 kolom, tiap item kartu kecil dengan ikon centang dalam kotak soft), **Ketentuan Sewa** (daftar bernomor, nomor dalam lingkaran ink 24px).
- Kanan, **Booking Card** (padding 28, shadow): label "Harga sewa", harga besar + "/jam", field Tanggal, dua field Mulai/Selesai, kotak rincian (bg `--pkp-bg`: tarif × jam, biaya layanan, total tebal), tombol penuh "Ajukan Peminjaman", catatan "Permohonan diproses admin maksimal 2 hari kerja.", kotak bantuan soft ("Butuh bantuan? Chat dengan admin").
- Bawah: kartu **Penilaian & Ulasan** (angka rating besar, bintang, bar distribusi 5→1 dengan isi oranye, tombol "Tulis Penilaian & Ulasan"), chip filter bintang, grid 3 kolom `ReviewCard` (bg `--pkp-bg`, avatar inisial bulat soft, nama, tanggal, bintang, teks).

Total biaya = tarif × jumlah jam, dihitung dari field Mulai/Selesai. Slot yang sudah dipesan harus berasal dari data ketersediaan yang sudah ada.

### 5.3 Profil Saya (`9:2`, state sandi `9:325`)
Judul halaman + subjudul. Dua kolom: **sidebar 320** (kartu profil sticky: avatar 72px, nama, badge "Akun terverifikasi", info Email/Nomor HP/Instansi dengan ikon, tombol "Edit Profil", ghost "Pengaturan Akun") dan **konten 848**:
1. 4 kartu statistik (Total, Menunggu persetujuan, Aktif, Selesai), masing-masing lebar sama.
2. Kartu **Peminjaman Saya**: tabs status (Semua, Menunggu, Disetujui, Berlangsung, Ditolak, Dibatalkan, Selesai), baris booking (foto 168×124 radius 16, judul, tempat, tanggal & jam, alamat, tombol "Lihat Detail" membuka Modal Detail, "Lihat Struk" membuka Modal Struk; status pill di kanan atas).
3. **Jadwal Mendatang:** item dengan kotak tanggal (angka besar oranye + bulan) di kiri, judul + tempat, jam di kanan.
4. **Pengaturan Akun:** tabs "Informasi Pribadi" / "Kata Sandi". Tab Kata Sandi (`9:325`): tiga field lebar 480 dengan ikon mata (toggle show/hide), hint "Minimal 8 karakter, kombinasi huruf dan angka.", tombol "Simpan Perubahan".
5. **Riwayat Peminjaman:** tabel dengan header bg `--pkp-bg` radius 12, baris dipisah garis, kolom Acara / Tempat / Tanggal / Status. Di mobile ubah menjadi daftar kartu.

### 5.4 Ajukan Peminjaman (`11:15`, `11:139`, `11:406`, `11:552`)
Layout 3 kolom, gap 40: **Stepper 280** | **Form card 520** | **Ringkasan venue 320** (sticky).
- *Stepper:* eyebrow "Peminjaman baru", H1 "Ajukan peminjaman" (36px), deskripsi, lalu 4 langkah vertikal dengan garis penghubung 2px. Status: selesai (lingkaran oranye + centang, teks "Selesai" hijau), aktif (lingkaran ink, teks "Sedang diisi"), belum (lingkaran putih outline, "Belum diisi").
- *Form card* (padding 32, shadow): kepala dengan nomor langkah dalam kotak soft + "Langkah n dari 4" + judul, **progress bar 4 segmen** (terisi oranye), isi form, baris tombol "Kembali" (ghost, ikon kiri) dan tombol utama penuh. Langkah 1: Nama lengkap, Nomor HP, Email. Langkah 2: Nama acara, Jenis acara (select), Jumlah peserta (maks 200), Deskripsi opsional. Langkah 3: kalender 52px, slot jam 6 kolom, legenda, kotak ringkasan tanggal & jam terpilih (bg soft, border `#FBD5C2`). Langkah 4: tabel tinjau (label 140px muted, nilai 276px, estimasi biaya oranye bold), checkbox persetujuan ketentuan, tombol "Kirim Permohonan".
- *Ringkasan venue:* foto 296×180, nama, alamat, chip fasilitas, garis, baris info (jam operasional, hari buka, biaya sewa).

Pertahankan validasi, urutan langkah, dan logika submit yang sudah ada. Simpan state antar langkah (context/URL/store sesuai pola proyek).

### 5.5 Modal
- **Struk (`12:68`):** header oranye (logo kotak putih, "PKPVenue / Pangkalpinang", kanan "STRUK PEMINJAMAN" + nomor `PKP-2026-0006`), total pembayaran besar + status, peminjam & tanggal terbit, kotak acara (bg `--pkp-bg`, radius 18), tabel rincian (sewa tempat, tarif × jam, total oranye), garis putus-putus, catatan, tombol "Cetak" (ghost, `window.print()` dengan `@media print` yang hanya mencetak struk) dan "Tutup".
- **Detail (`12:158`):** foto sampul 200px dengan tombol tutup bulat di kanan atas, status pill, judul, grid info 2 kolom (jenis acara, peserta, jadwal, total harga sewa, tempat) dengan ikon dalam kotak soft, kotak deskripsi, tombol "Lihat Struk" dan "Tutup".

### 5.6 Footer (semua halaman)
Latar `--pkp-footer-bg` (#F4EBE2) dengan border atas 1px `--pkp-footer-border`; **bukan hitam/ink**. Teks judul kolom `--pkp-ink` 14/600, tautan & paragraf `--pkp-muted`, "Venue" pada logo oranye. Kolom: brand + deskripsi (maks 360px), Tautan, Layanan, Hubungi Kami; baris hak cipta di bawah. Padding `64px var(--pkp-gutter) 32px`.

## 6. Responsif

Desain di-handoff untuk desktop 1440px. Terapkan:
- `≥1200`: sesuai desain. `1024–1199`: `--pkp-gutter: 48px`, container penuh.
- `<1024` (tablet): gutter 32px; grid venue 2 kolom; Hero 1 kolom; Detail & Ajukan jadi 1 kolom (booking card dan ringkasan venue pindah di bawah/atas konten, tidak sticky); sidebar Profil di atas konten.
- `<640` (mobile): gutter 20px; grid 1 kolom; nav jadi hamburger; tabel jadi kartu; tabs & chip bisa digeser horizontal; tombol aksi penuh lebar; modal hampir layar penuh (bottom sheet).
- Target sentuh ≥ 44px. Gunakan `clamp()` untuk ukuran judul.

## 7. Aksesibilitas & kualitas

- Elemen semantik (`header`, `nav`, `main`, `section`, `footer`, `button`, `a`). Satu `h1` per halaman.
- Fokus terlihat di semua elemen interaktif. Kontras teks minimal WCAG AA.
- Ikon dekoratif `aria-hidden`; ikon tombol tanpa teks diberi `aria-label`.
- Hormati `prefers-reduced-motion`. Transisi hanya untuk respons aksi (hover, buka/tutup accordion, modal), durasi 150–250ms. Jangan menambah animasi masuk pada setiap section.
- Gambar memakai `next/image` dengan `alt` bermakna dan rasio tetap agar tidak ada layout shift.
- Ikon: gunakan satu set ikon garis (stroke 1.8, ukuran 16/18/20/24). Pakai library yang sudah ada di `package.json`; bila belum ada, buat komponen SVG kecil sendiri, **jangan** menambah dependensi besar tanpa persetujuan.

## 8. Aturan keras

1. **Jangan** mengubah apa pun di `(Dashboard)/Admin` dan `components/(Admin)`.
2. **Jangan** menghapus atau mengubah logika/API/handler yang sudah berjalan; ganti tampilan, bukan perilaku.
3. **Jangan** menulis warna, radius, atau shadow langsung; gunakan token di bagian 2.
4. **Jangan** memakai Tailwind, styled-components, atau library UI baru; tetap CSS Modules.
5. **Jangan** memakai inline style kecuali nilai benar-benar dinamis (mis. lebar progress bar).
6. Jangan mengarang data (alamat kantor, nomor telepon, isi ulasan, jawaban FAQ). Ambil dari backend/config; bila belum ada, buat konstanta bertanda `TODO`.
7. Satu halaman/komponen per commit kecil, dengan pesan commit yang jelas.

## 9. Alur kerja yang diminta

1. Baca file ini, `package.json`, `globals.css`, `layout.tsx`, dan satu halaman Admin untuk memahami konvensi.
2. Tambahkan token & font (bagian 2), lalu `Decor/` dan komponen dasar (bagian 3–4).
3. Bangun `(User)/layout.tsx` (Header + Footer).
4. Implementasikan halaman berurutan: Beranda → Detail Fasilitas → Ajukan Peminjaman → Profil → Modal.
5. Sambungkan ke data/API yang sudah ada; pertahankan state & validasi.
6. Terapkan responsif (bagian 6).
7. Verifikasi: `npm run lint`, `npx tsc --noEmit`, `npm run build`. Bandingkan hasil render dengan screenshot Figma pada 1440px, 1024px, dan 390px.

## 10. Definition of Done

- [ ] Setiap halaman cocok dengan frame Figma-nya (warna, jarak, tipografi, radius, shadow).
- [ ] Tidak ada hex/px "liar" di luar token.
- [ ] Footer berlatar `#F4EBE2`, bukan gelap.
- [ ] Blob zigzag, Splat, Title Brush, dan WaveDivider tampil dan tidak menutupi konten.
- [ ] Slide indicator di section Tempat berfungsi.
- [ ] Responsif di 1440 / 1024 / 390 tanpa scroll horizontal.
- [ ] Lint, typecheck, dan build lulus; Admin tidak berubah.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
