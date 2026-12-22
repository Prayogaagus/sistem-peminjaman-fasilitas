import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, MapPin, Star, Users } from "lucide-react";
import BookingCard, { BookingStateProvider } from "../../../../../../components/(User)/BookingCard";
import Calendar from "../../../../../../components/(User)/Calendar";
import TimeSlots from "../../../../../../components/(User)/TimeSlots";
import ReviewSection from "../../../../../../components/(User)/ReviewSection";
import { getFasilitasBySlug } from "@/lib/data/fasilitas";
import { getPeminjamanUntukUlasan } from "@/lib/data/peminjaman";
import { hariIniWIB, tambahHari, waktuWIB } from "@/lib/waktu";
import { getPengaturan } from "@/lib/data/pengaturan";
import { getAturanPeminjaman } from "@/lib/data/aturan-peminjaman";
import { prisma } from "@/lib/prisma";
import styles from "./page.module.css";


type PageProps = { params: Promise<{ slug: string }> };
export default function DetailFasilitasPage(props: PageProps) {
  return <Suspense fallback={<p role="status">Memuat detail fasilitas…</p>}><DetailFasilitas {...props} /></Suspense>;
}

async function DetailFasilitas({ params }: PageProps) {
  await connection();
  const { slug } = await params;
  const [detail, settings, rules] = await Promise.all([
    getFasilitasBySlug(slug), getPengaturan(), getAturanPeminjaman(prisma),
  ]);
  if (!detail) notFound();
  const reviewBookingId = await getPeminjamanUntukUlasan(Number(detail.fasilitas.id));
  const now = new Date();
  const today = hariIniWIB(now);
  const minBookingDate = tambahHari(today, rules.min_pengajuan_hari_sebelum);
  const earliestStartAt = Math.max(+now + 1, +waktuWIB(minBookingDate, "00:00"));

  const { fasilitas, foto_fasilitas: photos } = detail;
  const gallery = [...photos].sort((a, b) => a.urutan - b.urutan);
  const placeholder = "/images/venue-placeholder.svg";
  const imageAt = (index: number) => gallery[index]?.url || placeholder;
  const altAt = (index: number) => gallery[index]?.teks_alt || `${fasilitas.nama}, foto ${index + 1}`;
  const rating = Number(fasilitas.rating_rata).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const amenities = detail.fasilitas_sarana.map(({ sarana }) => sarana);
  const firstOpenDay = detail.jam_operasional.find((hours) => hours.buka);
  const operatingLabel = firstOpenDay
    ? `Jam operasional ${firstOpenDay.jam_buka.slice(0, 5).replace(":", ".")}–${firstOpenDay.jam_tutup.slice(0, 5).replace(":", ".")}`
    : "Jam operasional belum tersedia";

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href="/tempat">Tempat</Link><ArrowRight aria-hidden="true" size={14} /><span>{fasilitas.nama}</span>
        </nav>

        <section aria-label={`Galeri ${fasilitas.nama}`} className={styles.gallery}>
          <div className={styles.mainPhoto}>
            <Image alt={altAt(0)} className={styles.photo} fill priority sizes="(max-width: 1023px) 100vw, 66vw" src={imageAt(0)} />
            {gallery[0]?.url === placeholder && <span className={styles.photoLabel}>Foto utama</span>}
          </div>
          {[1, 2].map((index) => (
            <div className={styles.smallPhoto} key={index}>
              <Image alt={altAt(index)} className={styles.photo} fill sizes="(max-width: 639px) 50vw, 33vw" src={imageAt(index)} />
              {gallery[index]?.url === placeholder && <span className={styles.photoLabel}>Foto {index + 1}</span>}
            </div>
          ))}
        </section>

        <header className={styles.titleBlock}>
          <span className={styles.eyebrow}>{detail.kategori.nama}</span>
          <h1>{fasilitas.nama}</h1>
          <div className={styles.meta}>
            <span><MapPin aria-hidden="true" size={17} />{fasilitas.label_lokasi || fasilitas.alamat}</span>
            <span><Users aria-hidden="true" size={17} />Kapasitas {fasilitas.kapasitas} orang</span>
            <span className={styles.rating}><Star aria-hidden="true" size={17} fill="currentColor" />{rating} <small>({fasilitas.jumlah_ulasan} ulasan)</small></span>
          </div>
        </header>

        <BookingStateProvider key={fasilitas.slug} initialDate={today} closedSlots={detail.jadwal_ditutup} operatingHours={detail.jam_operasional} bookedSlots={detail.slot_peminjaman} earliestStartAt={earliestStartAt} maxDuration={rules.maks_durasi_jam} selectionMode="range">
          <div className={styles.contentGrid}>
            <div className={styles.details}>
              <section className={styles.contentSection}>
                <h2>Deskripsi</h2>
                <p className={styles.description}>{fasilitas.deskripsi || "Informasi deskripsi fasilitas belum tersedia."}</p>
                {fasilitas.alamat && <p className={styles.address}><MapPin aria-hidden="true" size={16} />{fasilitas.alamat}</p>}
              </section>

              <section className={styles.contentSection}>
                <div className={styles.sectionIntro}>
                  <div><h2>Kalender Ketersediaan</h2><p>Pilih tanggal dan jam yang tersedia untuk peminjaman.</p></div>
                  <span className={styles.openingHours}>{operatingLabel}</span>
                </div>
                <div className={styles.availabilityCard}><Calendar minDate={today} /><TimeSlots /></div>
              </section>

              <section className={styles.contentSection}>
                <h2>Fasilitas</h2>
                {amenities.length ? <ul className={styles.amenities}>{amenities.map((item) => <li key={item.id}><span><Check aria-hidden="true" size={16} /></span>{item.nama}</li>)}</ul> : <p className={styles.empty}>Informasi fasilitas pendukung belum tersedia.</p>}
              </section>

              <section className={styles.contentSection}>
                <h2>Ketentuan Sewa</h2>
                {detail.aturan_fasilitas.length ? <ol className={styles.rules}>{detail.aturan_fasilitas.slice().sort((a, b) => a.urutan - b.urutan).map((rule) => <li key={rule.id}><span>{rule.urutan}</span><p>{rule.isi}</p></li>)}</ol> : <p className={styles.empty}>Informasi ketentuan belum tersedia.</p>}
              </section>
            </div>
            <BookingCard settings={settings} biayaLayanan={rules.biaya_layanan} fasilitas={fasilitas} minDate={minBookingDate} />
          </div>
        </BookingStateProvider>

        <ReviewSection count={fasilitas.jumlah_ulasan} distribution={detail.rating_distribution} rating={rating} reviews={detail.ulasan}
          reviewBookingId={reviewBookingId?.id ?? null} existingReview={reviewBookingId?.ulasan ?? null}
          reviewBlocked={reviewBookingId?.blocked ?? false} />
        <Link className={styles.backLink} href="/tempat"><ArrowLeft aria-hidden="true" size={16} />Kembali ke daftar tempat</Link>
      </div>
    </div>
  );
}
