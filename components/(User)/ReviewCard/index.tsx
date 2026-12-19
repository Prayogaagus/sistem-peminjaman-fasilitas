import { Star } from "lucide-react";
import type { UlasanDetail } from "@/types/venue";
import styles from "./ReviewCard.module.css";

type ReviewCardProps = { review: UlasanDetail };

const getInitials = (name: string) => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

export default function ReviewCard({ review }: ReviewCardProps) {
  const date = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(new Date(review.dibuat_pada));

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <span aria-hidden="true" className={styles.avatar}>{getInitials(review.pengguna.nama_lengkap)}</span>
        <div className={styles.identity}>
          <h3>{review.pengguna.nama_lengkap}</h3>
          <p>{date}</p>
        </div>
      </div>
      <div aria-label={`Rating ${review.rating} dari 5`} className={styles.stars}>
        {Array.from({ length: 5 }, (_, index) => (
          <Star aria-hidden="true" className={index < review.rating ? styles.filledStar : styles.emptyStar} key={index} size={14} strokeWidth={1.7} />
        ))}
      </div>
      {review.komentar ? <p className={styles.comment}>{review.komentar}</p> : null}
    </article>
  );
}
