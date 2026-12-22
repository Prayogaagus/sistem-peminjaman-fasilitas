"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import Button from "../Button";
import ReviewCard from "../ReviewCard";
import { simpanUlasan } from "@/app/(Dashboard)/(User)/profil/actions";
import type { RatingDistributionRow, UlasanDetail } from "@/types/venue";
import styles from "./ReviewSection.module.css";

type ReviewSectionProps = {
  rating: string;
  count: number;
  distribution: RatingDistributionRow[];
  reviews: UlasanDetail[];
  reviewBookingId: string | null;
  existingReview: { rating: number; komentar: string | null; terlihat: boolean } | null;
  reviewBlocked: boolean;
};

export default function ReviewSection({ rating, count, distribution, reviews, reviewBookingId, existingReview, reviewBlocked }: ReviewSectionProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<number | "semua">("semua");
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, startTransition] = useTransition();
  const visibleReviews = filter === "semua" ? reviews : reviews.filter((review) => review.rating === filter);
  const maxCount = Math.max(1, ...distribution.map((item) => item.jumlah));

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reviewBookingId) return;
    const form = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await simpanUlasan(Number(reviewBookingId), Number(form.get("rating")), String(form.get("komentar") ?? ""), Boolean(existingReview));
        setMessage(result.ok ? (existingReview ? "Ulasan berhasil diperbarui." : "Ulasan berhasil dikirim.") : result.message);
        if (result.ok) {
          setWriting(false);
          router.refresh();
        }
      } catch {
        setMessage("Ulasan belum dapat dikirim. Silakan coba lagi.");
      }
    });
  }

  return (
    <section aria-labelledby="reviews-title" className={styles.section}>
      <div className={styles.heading}>
        <div>
          <h2 id="reviews-title">Penilaian &amp; Ulasan</h2>
          <p>Pendapat pengunjung yang pernah meminjam tempat ini.</p>
        </div>
        {reviewBookingId && !reviewBlocked ? <Button type="button" onClick={() => { setWriting(value => !value); setMessage(""); }}>
          {writing ? "Tutup Form" : existingReview?.terlihat ? "Ubah Penilaian & Ulasan" : "Tulis Penilaian & Ulasan"}
        </Button> : null}
      </div>
      {existingReview && !existingReview.terlihat ? <p className={styles.reviewHint}>Ada ulasan lama yang disembunyikan moderator pada booking ini. Kiriman Anda akan menggantinya dan tetap menunggu tinjauan Admin.</p> : null}
      {reviewBlocked ? <p className={styles.reviewHint}>Booking selesai Anda sudah terhubung dengan ulasan akun lain. Admin perlu memeriksa relasi datanya sebelum ulasan baru dapat dikirim.</p> : null}
      {!reviewBookingId ? <p className={styles.reviewHint}>Form tersedia setelah Anda memiliki peminjaman selesai.</p> : null}
      {message && !writing ? <p className={styles.reviewMessage} role="status">{message}</p> : null}
      {writing && reviewBookingId ? <form className={styles.reviewForm} onSubmit={submitReview}>
        <label htmlFor="venue-review-rating">Rating</label>
        <select id="venue-review-rating" name="rating" required defaultValue={existingReview?.terlihat ? existingReview.rating : ""}>
          <option value="" disabled>Pilih rating</option>
          {[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} dari 5</option>)}
        </select>
        <label htmlFor="venue-review-comment">Ulasan (opsional)</label>
        <textarea id="venue-review-comment" name="komentar" maxLength={1000} rows={4} defaultValue={existingReview?.terlihat ? existingReview.komentar ?? "" : ""} placeholder="Ceritakan pengalaman Anda menggunakan fasilitas ini." />
        {message ? <p className={styles.reviewMessage} role="status">{message}</p> : null}
        <Button type="submit" disabled={busy}>{busy ? "Mengirim…" : "Kirim Ulasan"}</Button>
      </form> : null}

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
