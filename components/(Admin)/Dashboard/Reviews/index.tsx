
import Link from "next/link";
import styles from "./reviews.module.css";

const reviews = [
  {
    id: "EVL001",
    name: "Agus Prayoga",
    rating: 5,
    comment: "Lapangannya sudah bagus hanya saja kurang penerangan",
  },
  {
    id: "EVL002",
    name: "Doni Setiawan",
    rating: 5,
    comment: "Lapangannya sudah bagus hanya saja kurang penerangan",
  },
  {
    id: "EVL003",
    name: "Evan Mahesa",
    rating: 4,
    comment: "Lapangannya sudah bagus hanya saja kurang penerangan",
  },
];

export default function RecentReviews() {
  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2>Evaluasi Terbaru</h2>

        <Link
          href="/Admin/EvaluasiPeminjaman"
          className={styles.viewAll}
        >
          Lihat semua
        </Link>
      </div>

      <div className={styles.reviewList}>
        {reviews.map((review) => (
          <article
            key={review.id}
            className={styles.reviewItem}
          >
            <div className={styles.avatar}>
              {review.name.charAt(0)}
            </div>

            <div className={styles.reviewContent}>
              <strong>{review.name}</strong>
              <p>{review.comment}</p>
            </div>

            <span
              className={styles.rating}
              aria-label={`Rating ${review.rating} dari 5`}
            >
              <span className={styles.star}>★</span>
              {review.rating}/5
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
