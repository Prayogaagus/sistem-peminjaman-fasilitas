import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer({ settings }: { settings: Record<string,string> }) {
  return (
    <footer className={styles.footer} id="footer">
      <div className={styles.columns}>
        <div className={styles.brandColumn}>
          <Link className={styles.brand} href="/beranda" aria-label="PKP Venue, beranda">
            <span className={styles.logo} aria-hidden="true">P</span>
            <span>PKP <span className={styles.venue}>Venue</span></span>
          </Link>
          <p className={styles.copy}>Sistem peminjaman fasilitas publik Kota Pangkalpinang. Cari, cek, dan ajukan peminjaman tempat secara online.</p>
        </div>

        <div className={styles.column}>
          <h2 className={styles.columnTitle}>Tautan</h2>
          <Link href="/beranda">Beranda</Link>
          <Link href="/tempat">Tempat</Link>
          <Link href="/peminjaman">Peminjaman</Link>
          <Link href="/beranda#bantuan">Bantuan</Link>
        </div>

        <div className={styles.column}>
          <h2 className={styles.columnTitle}>Layanan</h2>
          <Link href="/tempat">Sewa fasilitas</Link>
          <Link href="/tempat">Cek ketersediaan</Link>
          <Link href="/peminjaman">Riwayat peminjaman</Link>
          <Link href="/beranda#bantuan">Pusat bantuan</Link>
        </div>

        <div className={styles.column}>
          <h2 className={styles.columnTitle}>Hubungi Kami</h2>
          {settings.nama_kantor && <p>{settings.nama_kantor}</p>}
          {settings.kontak_alamat && <p>{settings.kontak_alamat}</p>}
          {settings.kontak_telepon && <p>{settings.kontak_telepon}</p>}
          {settings.kontak_email && <p>{settings.kontak_email}</p>}
        </div>
      </div>
      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} Sistem Peminjaman Fasilitas Kota Pangkalpinang. Semua hak dilindungi.</p>
      </div>
    </footer>
  );
}
