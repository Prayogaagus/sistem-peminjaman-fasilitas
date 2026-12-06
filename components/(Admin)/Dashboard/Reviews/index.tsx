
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
        <button type="button">Lihat semua</button>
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
              <div className={styles.reviewHeader}>
                <strong>{review.name}</strong>

                <span className={styles.rating}>
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </span>
              </div>

              <p>{review.comment}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
