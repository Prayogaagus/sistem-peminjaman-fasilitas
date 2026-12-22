import Image from "next/image";
import Link from "next/link";
import StatusPill, { type BookingStatus } from "../StatusPill";
import type { ProfileBooking } from "@/types/venue";
import styles from "./BookingRow.module.css";

type BookingRowProps = { booking: ProfileBooking; onOpen: (type: "detail" | "struk") => void };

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

export default function BookingRow({ booking, onOpen }: BookingRowProps) {
  const { peminjaman: data, fasilitas, foto: photo, struk } = booking;
  const date = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${data.tanggal}T00:00:00Z`));
  const reorder = ["selesai", "dibatalkan", "ditolak"].includes(data.status);
  const detail = data.status !== "selesai";
  const receipt = !!struk && ["selesai", "disetujui", "berlangsung"].includes(data.status);

  return (
    <article className={styles.row}>
      <div className={styles.photo}>
        <Image
          alt={photo?.teks_alt ?? `Foto ${fasilitas.nama}`}
          className={styles.image}
          fill
          sizes="120px"
          src={photo?.url ?? "/images/venue-placeholder.svg"}
        />
      </div>
      <div className={styles.description}>
        <h3 className={styles.title}>{fasilitas.nama}</h3>
        <p className={styles.meta}>
          {date} · {data.nama_acara} · {data.jumlah_peserta} peserta
        </p>
      </div>
      <div className={styles.details}>
        <StatusPill status={data.status} label={statusLabels[data.status]} />
        <strong className={styles.price}>Rp{formatRupiah(data.total_biaya)}</strong>
      </div>
      <div className={styles.actions}>
        {reorder && <Link className={styles.action} href={`/tempat/${fasilitas.slug}`}>Pesan Lagi</Link>}
        {detail && <button className={styles.action} type="button" onClick={() => onOpen("detail")}>Lihat Detail</button>}
        {receipt && <button className={styles.action} type="button" onClick={() => onOpen("struk")}>Lihat Struk</button>}
      </div>
    </article>
  );
}
