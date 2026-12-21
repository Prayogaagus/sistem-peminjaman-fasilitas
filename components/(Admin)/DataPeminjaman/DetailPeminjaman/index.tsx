import Link from "next/link";
import { FaArrowLeft, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaRegHourglass, FaWhatsapp } from "react-icons/fa";
import type { detailPeminjamanAdmin } from "@/lib/data/admin/peminjaman";
import type { StatusPeminjaman } from "@/generated/prisma/client";
import { buatLinkWhatsapp } from "@/lib/whatsapp";
import ActionPanel from "./ActionPanel";
import StatusPill from "./StatusPill";
import StatusTimeline from "./StatusTimeline";
import styles from "./detail-peminjaman.module.css";

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" });
const submittedFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" });
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const statusDescription: Record<StatusPeminjaman, string> = {
  menunggu: "Pengajuan menunggu keputusan admin.",
  disetujui: "Jadwal fasilitas telah dikunci.",
  ditolak: "Pengajuan telah ditolak.",
  dibatalkan: "Jadwal fasilitas telah dilepas.",
  berlangsung: "Peminjaman sedang berlangsung.",
  selesai: "Peminjaman telah selesai.",
};

function durasiJadwal(mulai: string, selesai: string) {
  const menit = (jam: string) => Number(jam.slice(0, 2)) * 60 + Number(jam.slice(3, 5));
  const durasi = menit(selesai) - menit(mulai);
  const jam = Math.floor(durasi / 60);
  const sisa = durasi % 60;
  return [jam ? `${jam} jam` : "", sisa ? `${sisa} menit` : ""].filter(Boolean).join(" ") || "—";
}

export default function DetailPeminjaman({ data }: { data: NonNullable<Awaited<ReturnType<typeof detailPeminjamanAdmin>>> }) {
  const { booking, detail, bookingId, duration, adminNote, history, status } = data;
  const date = dateFormat.format(new Date(booking.date));
  const whatsapp = buatLinkWhatsapp(detail.borrowerPhone,
    `Halo ${booking.borrower}, kami admin PKPVenue terkait peminjaman ${booking.id} (${detail.activityName}, ${booking.facility}, ${date} pukul ${booking.startTime}-${booking.endTime} WIB). Kami ingin membahas peminjaman tersebut.`);

  return (
    <article className={styles.page}>
      <Link href="/Admin/DataPeminjaman" className={styles.backButton}>
        <FaArrowLeft aria-hidden="true" /> Kembali ke daftar
      </Link>
      <header className={styles.pageHeader}>
        <span className={styles.eyebrow}>PEMINJAMAN</span>
        <h1>Detail Peminjaman</h1>
        <p>Lihat informasi peminjam, kegiatan, fasilitas, dan jadwal penggunaan.</p>
      </header>

      <section className={styles.summaryCard} aria-labelledby="booking-code">
        <div className={styles.summaryHeader}>
          <div>
            <span className={styles.metaLabel}>Kode peminjaman</span>
            <h2 id="booking-code">{booking.id}</h2>
            <p>Diajukan <time dateTime={detail.submittedAt}>{submittedFormat.format(new Date(detail.submittedAt))} WIB</time></p>
          </div>
          <div className={styles.summaryStatus}>
            <span className={styles.metaLabel}>Status peminjaman</span>
            <StatusPill status={status} />
            <p>{statusDescription[status]}</p>
          </div>
        </div>
        <ActionPanel id={bookingId} status={status} note={adminNote} name={booking.borrower} phone={detail.borrowerPhone} whatsapp={whatsapp} />
      </section>

      <div className={styles.detailLayout}>
        <div className={styles.column}>
          <section className={styles.infoCard} aria-labelledby="borrower-heading">
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber} aria-hidden="true">01</span>
              <h3 id="borrower-heading">Informasi Peminjam</h3>
            </div>
            <dl className={styles.infoGrid}>
              <div><dt>Nama Peminjam</dt><dd>{booking.borrower}</dd></div>
              <div><dt>Instansi / Organisasi</dt><dd>{detail.borrowerInstitution}</dd></div>
              <div><dt>Nomor HP</dt><dd className={styles.phone}>{detail.borrowerPhone || "—"}
                {whatsapp && <a className={styles.chatBadge} href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat dengan peminjam via WhatsApp"><FaWhatsapp aria-hidden="true" /> Chat</a>}
              </dd></div>
              <div><dt>Email</dt><dd>{detail.borrowerEmail}</dd></div>
            </dl>
          </section>

          <section className={styles.infoCard} aria-labelledby="activity-heading">
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber} aria-hidden="true">02</span>
              <h3 id="activity-heading">Informasi Kegiatan</h3>
            </div>
            <dl className={styles.infoGrid}>
              <div><dt>Nama Acara</dt><dd>{detail.activityName}</dd></div>
              <div><dt>Jenis Acara</dt><dd>{detail.activityType}</dd></div>
              <div><dt>Jumlah Peserta</dt><dd>{detail.participantCount} orang</dd></div>
              <div><dt>Peralatan Tambahan</dt><dd>{detail.additionalEquipment}</dd></div>
              <div className={styles.fullWidth}><dt>Deskripsi Kegiatan</dt><dd className={styles.note}>{detail.activityPurpose}</dd></div>
            </dl>
          </section>

          <section className={styles.infoCard} aria-labelledby="schedule-heading">
            <div className={styles.sectionHeading}>
              <span className={styles.sectionNumber} aria-hidden="true">03</span>
              <h3 id="schedule-heading">Jadwal Peminjaman</h3>
            </div>
            <dl className={styles.scheduleGrid}>
              <div><FaCalendarAlt aria-hidden="true" /><dt>Tanggal</dt><dd><time dateTime={booking.date}>{date}</time></dd></div>
              <div><FaClock aria-hidden="true" /><dt>Waktu</dt><dd>{booking.startTime}–{booking.endTime} WIB</dd></div>
              <div><FaRegHourglass aria-hidden="true" /><dt>Durasi</dt><dd>{durasiJadwal(booking.startTime, booking.endTime)}</dd></div>
            </dl>
          </section>
          <StatusTimeline entries={history} />
        </div>

        <aside className={styles.column} aria-label="Fasilitas dan estimasi biaya">
          <section className={styles.facilityCard} aria-labelledby="facility-heading">
            <div className={styles.facilityImage}>
              {detail.facilityImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={detail.facilityImage} alt={`Foto ${booking.facility}`} />
              ) : <span>Foto fasilitas belum tersedia</span>}
            </div>
            <div className={styles.facilityContent}>
              <span className={styles.eyebrow}>Fasilitas yang dipilih</span>
              <h3 id="facility-heading">{booking.facility}</h3>
              <p className={styles.location}><FaMapMarkerAlt aria-hidden="true" />{detail.facilityLocation}</p>
              <dl className={styles.facilityMeta}>
                <div><dt>Kapasitas</dt><dd>{detail.facilityCapacity} orang</dd></div>
                <div><dt>Jam operasional</dt><dd>{detail.openingHours}</dd></div>
                <div><dt>Hari buka</dt><dd>{detail.openingDays}</dd></div>
                <div><dt>Biaya sewa / jam</dt><dd>{rupiah.format(detail.hourlyRate)}</dd></div>
              </dl>
              {detail.facilityAmenities.length > 0 && (
                <div className={styles.amenities}>
                  <h4>Fasilitas Pendukung</h4>
                  <ul>{detail.facilityAmenities.map(amenity => <li key={amenity}>{amenity}</li>)}</ul>
                </div>
              )}
            </div>
          </section>
          <section className={styles.costCard} aria-labelledby="cost-heading">
            <h3 id="cost-heading">Estimasi Biaya</h3>
            <dl className={styles.facilityMeta}>
              <div><dt>Sewa · {rupiah.format(detail.hourlyRate)} × {duration} jam</dt><dd>{rupiah.format(detail.hourlyRate * duration)}</dd></div>
              <div><dt>Biaya layanan</dt><dd>{rupiah.format(detail.serviceFee)}</dd></div>
              <div className={styles.costTotal}><dt>Total estimasi</dt><dd>{rupiah.format(detail.estimatedCost)}</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </article>
  );
}
