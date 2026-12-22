"use client";

import { useMemo, useState } from "react";
import { FaChevronDown, FaStar, FaRegStar } from "react-icons/fa";
import type { Review } from "./types";
import styles from "./evaluasi-peminjaman.module.css";

export default function EvaluasiPeminjaman({ reviews }: { reviews: Review[] }) {
  const facilities = ["Semua Fasilitas", ...new Set(reviews.map(row => row.facility))];
  const [selectedFacility, setSelectedFacility] = useState("Semua Fasilitas");
  const [selectedReviewId, setSelectedReviewId] = useState<number | null>(null);
  const facilityReviews = useMemo(() => reviews.filter(review =>
    selectedFacility === "Semua Fasilitas" || review.facility === selectedFacility
  ), [reviews, selectedFacility]);
  const selectedReview = facilityReviews.find(review => review.id === selectedReviewId) ?? facilityReviews[0] ?? null;
  const totalReviews = facilityReviews.length;
  const averageRating = totalReviews
    ? (facilityReviews.reduce((total, review) => total + review.rating, 0) / totalReviews).toFixed(1)
    : "0.0";

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" })
      .format(new Date(`${date}T00:00:00`));
  }

  function getInitial(name: string) {
    return name.trim().split(/\s+/).slice(0, 2).map(word => word.charAt(0).toUpperCase()).join("");
  }

  function renderStars(rating: number) {
    return <div className={styles.stars} aria-label={`Rating ${rating} dari 5`}>
      {Array.from({ length: 5 }, (_, index) => <span key={index}>
        {index < rating ? <FaStar className={styles.filledStar} /> : <FaRegStar className={styles.emptyStar} />}
      </span>)}
    </div>;
  }

  return (
    <main className={styles.page}>
      <div className={styles.pageContent}>
        <header className={styles.pageHeader}>
          <div className={styles.headerText}>
            <span className={styles.eyebrow}>ULASAN PENYEWA</span>
            <h1>Evaluasi Peminjaman</h1>
            <p>Lihat evaluasi dan penilaian dari penyewa.</p>
          </div>
          <div className={styles.facilitySelect}>
            <select value={selectedFacility} onChange={event => {
              setSelectedFacility(event.target.value);
              setSelectedReviewId(null);
            }} aria-label="Filter berdasarkan fasilitas">
              {facilities.map(facility => <option key={facility} value={facility}>{facility}</option>)}
            </select>
            <FaChevronDown aria-hidden="true" />
          </div>
        </header>

        <section className={styles.statistics} aria-label="Statistik evaluasi">
          <article className={`${styles.statCard} ${styles.ratingCard}`}>
            <h3>Rata-rata Rating</h3>
            <div className={styles.ratingValue}><strong>{averageRating}</strong></div>
            <div className={styles.ratingDescription}><span>dari 5</span>{renderStars(Math.round(Number(averageRating)))}</div>
          </article>
          <article className={styles.statCard}>
            <h3>Total Evaluasi</h3>
            <strong className={styles.statNumber}>{totalReviews}</strong>
            <p>Seluruh evaluasi fasilitas</p>
          </article>
          <article className={styles.statCard}>
            <h3>Rating Tertinggi</h3>
            <strong className={styles.statNumber}>5/5</strong>
            <p>Nilai maksimum penilaian</p>
          </article>
        </section>

        <section className={styles.evaluationContainer} aria-label="Daftar evaluasi">
          <div className={styles.reviewList}>
            {facilityReviews.length ? facilityReviews.map(review => (
              <article key={review.id} className={`${styles.reviewCard} ${selectedReview?.id === review.id ? styles.selectedReview : ""}`}>
                <div className={styles.reviewHeader}>
                  <div className={styles.borrowerInfo}>
                    <div className={styles.avatar}>{getInitial(review.borrower)}</div>
                    <div className={styles.borrowerDetails}>
                      <h3>{review.borrower}</h3>
                      <p>{review.bookingCode} · {review.facility}</p>
                    </div>
                  </div>
                  <div className={styles.ratingBadge}><FaStar aria-hidden="true" /><span>{review.rating}/5</span></div>
                </div>
                <div className={styles.reviewBody}>
                  <p>{review.comment || "Tidak ada komentar."}</p>
                  <time dateTime={review.date}>{formatDate(review.date)}</time>
                </div>
                <div className={styles.reviewFooter}>
                  <button type="button" className={styles.respondButton}
                    onClick={() => setSelectedReviewId(review.id)}
                    aria-label={`Lihat detail evaluasi dari ${review.borrower}`}>
                    Lihat detail
                  </button>
                </div>
              </article>
            )) : <div className={styles.emptyState}>Belum ada evaluasi pada kategori ini.</div>}
          </div>

          <aside className={styles.replyPanel} aria-label="Detail evaluasi">
            <div className={styles.replyHeader}>
              <h3>Detail Evaluasi</h3>
              <p>Ulasan penyewa hanya ditampilkan untuk ditinjau Admin.</p>
            </div>
            {selectedReview ? <div className={styles.selectedReviewCard}>
              <div className={styles.selectedBorrower}>
                <div className={styles.smallAvatar}>{getInitial(selectedReview.borrower)}</div>
                <div className={styles.selectedBorrowerDetails}>
                  <strong>{selectedReview.borrower}</strong>
                  <p>{selectedReview.bookingCode} · {selectedReview.facility}</p>
                </div>
              </div>
              <div className={styles.selectedRating}><FaStar aria-hidden="true" /><strong>{selectedReview.rating}/5</strong></div>
              <p className={styles.selectedComment}>{selectedReview.comment || "Tidak ada komentar."}</p>
              <time dateTime={selectedReview.date}>{formatDate(selectedReview.date)}</time>
            </div> : <div className={styles.noSelection}>Belum ada evaluasi untuk ditampilkan.</div>}
          </aside>
        </section>
      </div>
    </main>
  );
}
