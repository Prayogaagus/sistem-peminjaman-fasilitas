import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, Check, Star } from "lucide-react";
import { databaseTidakTersedia } from "@/lib/auth/database-error";
import { getFasilitasBySlug } from "@/lib/data/fasilitas";
import AuthSwitch from "../AuthSwitch";
import AuthForm from "./AuthForm";
import styles from "./AuthPage.module.css";

export default async function AuthPage({ mode, next }: { mode: "masuk" | "daftar"; next?: string }) {
  await connection();
  const venue = await getFasilitasBySlug("wilhelmina-park").catch((error: unknown) => {
    if (!databaseTidakTersedia(error)) throw error;
    return null;
  });
  const photo = venue?.foto_fasilitas[0];
  const register = mode === "daftar";
  return <main className={styles.page}>
    <div className={styles.shell}>
      <div className={styles.top}>
        <Link href="/beranda" className={styles.brand}>
          <Image src="/assets/Logo Pemkot.png" alt="" width={40} height={40} />
          <span>PKP<strong>Venue</strong></span>
        </Link>
        <Link className={styles.back} href="/beranda"><ArrowLeft size={16} aria-hidden="true" /> Kembali ke beranda</Link>
      </div>
      <div className={styles.grid}>
        <aside className={styles.intro}>
          <p className={styles.eyebrow}>Penyewaan venue · Pangkalpinang</p>
          <h2>{register ? <>Mulai pinjam <em>tempat</em> dalam hitungan menit</> : <>Pinjam <em>tempat</em> acara dengan mudah</>}</h2>
          <p className={styles.description}>Satu akun untuk menjelajahi venue, mengecek jadwal, dan mengajukan peminjaman secara online.</p>
          <ul>{["Cek jadwal langsung", "Ajukan dalam 4 langkah", "Struk digital"].map(text =>
            <li key={text}><Check size={16} aria-hidden="true" />{text}</li>)}</ul>
          <figure className={styles.feature}>
            <div className={styles.photo}><Image src={photo?.url ?? "/images/venue-placeholder.svg"} alt={photo?.teks_alt ?? venue?.fasilitas.nama ?? ""} fill sizes="320px" /></div>
            {venue && <figcaption>{venue.fasilitas.nama}</figcaption>}
            {venue && venue.fasilitas.jumlah_ulasan > 0 && <div className={styles.rating}><Star size={18} aria-hidden="true" />
              <span><strong>{venue.fasilitas.rating_rata.toLocaleString("id-ID", { minimumFractionDigits: 1 })}</strong><br />{venue.fasilitas.jumlah_ulasan} ulasan</span></div>}
          </figure>
        </aside>
        <section className={styles.card} aria-labelledby="auth-title">
          <AuthSwitch mode={mode} />
          <h1 id="auth-title">{register ? <>Buat <em>akun baru</em></> : <>Selamat datang <em>kembali</em></>}</h1>
          <p className={styles.subtitle}>{register ? "Daftar gratis untuk mulai meminjam tempat acara." : "Masuk untuk mengajukan dan memantau peminjaman Anda."}</p>
          <AuthForm mode={mode} next={next} />
        </section>
      </div>
    </div>
  </main>;
}
