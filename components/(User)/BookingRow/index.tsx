import Image from "next/image";
import Link from "next/link";
import StatusPill, { type BookingStatus } from "../StatusPill";
import type { PeminjamanBeranda } from "@/types/venue";
import styles from "./BookingRow.module.css";

type BookingRowProps = { booking: PeminjamanBeranda };

const statusLabels: Record<BookingStatus, string> = {
  berlangsung: "Berlangsung",
  disetujui: "Disetujui",
  menunggu: "Menunggu",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
  ditolak: "Ditolak",
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(value));

export default function BookingRow({ booking }: BookingRowProps) {
  const photo = booking.fasilitas.foto_sampul;
  const date = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${booking.tanggal}T00:00:00Z`));
  const action = booking.status === "berlangsung" ? "Lihat Detail" : "Pesan Lagi";
  const href = booking.status === "berlangsung" ? `/profil?detail=${booking.id}` : `/tempat/${booking.fasilitas.slug}`;

  return (
    <article className={styles.row}>
      <div className={styles.photo}>
        <Image
          alt={photo?.teks_alt ?? `Foto ${booking.fasilitas.nama}`}
          className={styles.image}
          fill
          sizes="120px"
          src={photo?.url ?? "/images/venue-placeholder.svg"}
        />
      </div>
      <div className={styles.description}>
        <h3 className={styles.title}>{booking.fasilitas.nama}</h3>
        <p className={styles.meta}>
          {date} · {booking.nama_acara} · {booking.jumlah_peserta} peserta
        </p>
      </div>
      <div className={styles.details}>
        <StatusPill status={booking.status} label={statusLabels[booking.status]} />
        <strong className={styles.price}>Rp{formatRupiah(booking.total_biaya)}</strong>
      </div>
      <Link className={styles.action} href={href}>{action}</Link>
    </article>
  );
}
