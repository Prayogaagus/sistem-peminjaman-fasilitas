
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaClock,
  FaEnvelope,
  FaFileAlt,
  FaMapMarkerAlt,
  FaPhone,
  FaUsers,
} from "react-icons/fa";

import { initialBookings } from "../data";
import { initialBookingDetails } from "../detail-data";
import type { BookingStatus } from "../types";
import styles from "./detail-peminjaman.module.css";

type DetailPeminjamanProps = {
  bookingId: string;
};

export default function DetailPeminjaman({
  bookingId,
}: DetailPeminjamanProps) {
  const booking = initialBookings.find(
    (item) => item.id === bookingId
  );

  const detail = initialBookingDetails[bookingId];

  if (!booking || !detail) {
    notFound();
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));
  }

  function formatDateTime(date: string) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  function formatRupiah(amount: number) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function getStatusClass(status: BookingStatus) {
    switch (status) {
      case "Menunggu":
        return styles.statusWaiting;
      case "Disetujui":
        return styles.statusApproved;
      case "Ditolak":
        return styles.statusRejected;
      case "Selesai":
        return styles.statusCompleted;
      default:
        return "";
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.pageContent}>
        <Link
          href="/Admin/DataPeminjaman"
          className={styles.backButton}
        >
          <FaArrowLeft />
          <span>Kembali ke daftar</span>
        </Link>

        <header className={styles.pageHeader}>
          <span className={styles.eyebrow}>PEMINJAMAN</span>
          <h1>Detail Peminjaman</h1>
          <p>
            Lihat informasi peminjam, kegiatan, fasilitas, dan
            jadwal penggunaan.
          </p>
        </header>

        <section className={styles.detailCard}>
          <div className={styles.cardHeader}>
            <div className={styles.bookingCode}>
              <span>KODE PEMINJAMAN</span>
              <h2>{booking.id}</h2>
            </div>

            <div className={styles.statusWrapper}>
              <span>STATUS PEMINJAMAN</span>
              <span
                className={`${styles.statusBadge} ${getStatusClass(
                  booking.status
                )}`}
              >
                {booking.status}
              </span>
            </div>
          </div>

          <div className={styles.detailLayout}>
            <div className={styles.leftColumn}>
              <section className={styles.infoCard}>
                <div className={styles.sectionHeading}>
                  <span className={styles.sectionNumber}>01</span>
                  <div>
                    <h3>Informasi Peminjam</h3>
                    <p>Identitas pengguna yang mengajukan peminjaman.</p>
                  </div>
                </div>

                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span>Nama Peminjam</span>
                    <strong>{booking.borrower}</strong>
                  </div>

                  <div className={styles.infoItem}>
                    <span>Instansi / Organisasi</span>
                    <strong>{detail.borrowerInstitution}</strong>
                  </div>

                  <div className={styles.infoItem}>
                    <span>Nomor HP</span>
                    <strong className={styles.iconValue}>
                      <FaPhone />
                      {detail.borrowerPhone}
                    </strong>
                  </div>

                  <div className={styles.infoItem}>
                    <span>Email</span>
                    <strong className={styles.iconValue}>
                      <FaEnvelope />
                      {detail.borrowerEmail}
                    </strong>
                  </div>
                </div>
              </section>

              <section className={styles.infoCard}>
                <div className={styles.sectionHeading}>
                  <span className={styles.sectionNumber}>02</span>
                  <div>
                    <h3>Informasi Kegiatan</h3>
                    <p>Rincian kegiatan yang akan dilaksanakan.</p>
                  </div>
                </div>

                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span>Nama Acara</span>
                    <strong>{detail.activityName}</strong>
                  </div>

                  <div className={styles.infoItem}>
                    <span>Jenis Acara</span>
                    <strong>{detail.activityType}</strong>
                  </div>

                  <div className={styles.infoItem}>
                    <span>Jumlah Peserta</span>
                    <strong className={styles.iconValue}>
                      <FaUsers />
                      {detail.participantCount} orang
                    </strong>
                  </div>

                  <div className={styles.infoItem}>
                    <span>Peralatan Tambahan</span>
                    <strong>{detail.additionalEquipment}</strong>
                  </div>

                  <div className={`${styles.infoItem} ${styles.fullWidth}`}>
                    <span>Deskripsi Kegiatan</span>
                    <strong className={styles.description}>
                      {detail.activityPurpose}
                    </strong>
                  </div>
                </div>
              </section>

              <section className={styles.infoCard}>
                <div className={styles.sectionHeading}>
                  <span className={styles.sectionNumber}>03</span>
                  <div>
                    <h3>Jadwal Peminjaman</h3>
                    <p>Waktu penggunaan fasilitas yang diajukan.</p>
                  </div>
                </div>

                <div className={styles.scheduleBox}>
                  <div className={styles.scheduleItem}>
                    <FaCalendarAlt />
                    <div>
                      <span>Tanggal Peminjaman</span>
                      <strong>{formatDate(booking.date)}</strong>
                    </div>
                  </div>

                  <div className={styles.scheduleItem}>
                    <FaClock />
                    <div>
                      <span>Waktu Peminjaman</span>
                      <strong>
                        {booking.startTime} – {booking.endTime} WIB
                      </strong>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <aside className={styles.rightColumn}>
              <section className={styles.facilityCard}>
                <div className={styles.facilityImage}>
                  {detail.facilityImage ? (
                    // Foto akan ditampilkan ketika URL gambar sudah tersedia.
                    <img
                      src={detail.facilityImage}
                      alt={`Foto ${booking.facility}`}
                    />
                  ) : (
                    <div className={styles.imagePlaceholder}>
                      <span>Foto Fasilitas</span>
                      <small>Belum tersedia</small>
                    </div>
                  )}
                </div>

                <div className={styles.facilityContent}>
                  <span className={styles.facilityLabel}>
                    FASILITAS YANG DIPILIH
                  </span>

                  <h3>{booking.facility}</h3>

                  <p className={styles.facilityLocation}>
                    <FaMapMarkerAlt />
                    {detail.facilityLocation}
                  </p>

                  <div className={styles.facilityCapacity}>
                    <span>Kapasitas fasilitas</span>
                    <strong>{detail.facilityCapacity} orang</strong>
                  </div>

                  <div className={styles.facilityDivider} />

                  <h4>Fasilitas Pendukung</h4>

                  <div className={styles.amenities}>
                    {detail.facilityAmenities.map((amenity) => (
                      <span key={amenity}>{amenity}</span>
                    ))}
                  </div>

                  <div className={styles.facilityDivider} />

                  <div className={styles.facilityMeta}>
                    <span>Jam operasional</span>
                    <strong>{detail.openingHours}</strong>
                  </div>

                  <div className={styles.facilityMeta}>
                    <span>Hari buka</span>
                    <strong>{detail.openingDays}</strong>
                  </div>

                  <div className={styles.facilityMeta}>
                    <span>Biaya sewa / jam</span>
                    <strong>{formatRupiah(detail.hourlyRate)}</strong>
                  </div>
                </div>
              </section>

              <section className={styles.costCard}>
                <span>ESTIMASI BIAYA PEMINJAMAN</span>
                <strong>{formatRupiah(detail.estimatedCost)}</strong>
                <small>
                  Estimasi berdasarkan durasi penggunaan fasilitas.
                </small>
              </section>
            </aside>
          </div>

        </section>
      </div>
    </main>
  );
}
