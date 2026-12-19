"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import Button from "../Button";
import ReviewCard from "../ReviewCard";
import type { RatingDistributionRow, UlasanDetail } from "@/types/venue";
import styles from "./ReviewSection.module.css";

type ReviewSectionProps = {
  rating: string;
  count: number;
  distribution: RatingDistributionRow[];
  reviews: UlasanDetail[];
};

export default function ReviewSection({ rating, count, distribution, reviews }: ReviewSectionProps) {
  const [filter, setFilter] = useState<number | "semua">("semua");
  const visibleReviews = filter === "semua" ? reviews : reviews.filter((review) => review.rating === filter);
  const maxCount = Math.max(1, ...distribution.map((item) => item.jumlah));

  return (
    <section aria-labelledby="reviews-title" className={styles.section}>
      <div className={styles.heading}>
        <div>
          <h2 id="reviews-title">Penilaian &amp; Ulasan</h2>
          <p>Pendapat pengunjung yang pernah meminjam tempat ini.</p>
        </div>
        <Button href="/profil">Tulis Penilaian &amp; Ulasan</Button>
      </div>

      <div className={styles.summary}>
        <div className={styles.score}>
          <strong>{rating.replace(".", ",")}</strong>
          <span aria-label={`Rating ${rating} dari 5`} className={styles.scoreStars}>
            {Array.from({ length: 5 }, (_, index) => <Star aria-hidden="true" className={index < Math.round(Number(rating.replace(",", "."))) ? styles.filledStar : styles.emptyStar} key={index} size={17} strokeWidth={1.7} />)}
          </span>
          <small>Dari {count} ulasan</small>
        </div>
        <div aria-label="Distribusi rating" className={styles.distribution}>
          {distribution.slice().sort((a, b) => b.rating - a.rating).map((item) => (
            <div className={styles.ratingRow} key={item.rating}>
              <span>{item.rating}</span>
              <div className={styles.bar}><i style={{ width: `${(item.jumlah / maxCount) * 100}%` }} /></div>
              <span>{item.jumlah}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.reviewToolbar}>
        <h3>Apa kata mereka?</h3>
        <div aria-label="Filter berdasarkan rating" className={styles.filters}>
          <button aria-pressed={filter === "semua"} className={filter === "semua" ? styles.activeFilter : ""} onClick={() => setFilter("semua")} type="button">Semua</button>
          {[5, 4, 3, 2, 1].map((value) => (
            <button aria-pressed={filter === value} className={filter === value ? styles.activeFilter : ""} key={value} onClick={() => setFilter(value)} type="button">
              {value} <Star aria-hidden="true" size={12} strokeWidth={1.7} />
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite" className={styles.grid}>
        {visibleReviews.map((review) => <ReviewCard key={review.id} review={review} />)}
        {!visibleReviews.length ? <p className={styles.empty}>Belum ada ulasan dengan rating ini.</p> : null}
      </div>
    </section>
  );
}
