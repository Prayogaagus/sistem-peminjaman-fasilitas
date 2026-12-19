import Image from "next/image";
import Link from "next/link";
import { Star, Users } from "lucide-react";
import type { FasilitasBeranda } from "@/types/venue";
import styles from "./VenueCard.module.css";

type VenueCardProps = {
  venue: FasilitasBeranda;
  rating?: number;
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(value));

export default function VenueCard({ venue, rating = venue.rating_rata }: VenueCardProps) {
  const photo = venue.foto_sampul;

  return (
    <article className={styles.card}>
      <Link className={styles.link} href={`/tempat/${venue.slug}`} aria-label={`Lihat detail ${venue.nama}`}>
        <div className={styles.photo}>
          <Image
            alt={photo?.teks_alt ?? `Foto ${venue.nama}`}
            className={styles.image}
            fill
            sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) calc((100vw - 80px) / 2), 25vw"
            src={photo?.url ?? "/images/venue-placeholder.svg"}
          />
          <span className={styles.rating}><Star size={14} aria-hidden="true"/> {Number(rating).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
        </div>
        <div className={styles.nameBlock}>
          <p className={styles.location}>{venue.label_lokasi ?? ""}</p>
          <h3 className={styles.name}>{venue.nama}</h3>
        </div>
        <div className={styles.meta}>
          <span className={styles.capacity}><Users size={15} aria-hidden="true"/>{venue.kapasitas} tamu</span>
          <span className={styles.price}>
            <strong>Rp{formatRupiah(venue.harga_per_jam)}</strong><span>/jam</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
