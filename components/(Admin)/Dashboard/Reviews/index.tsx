
import Link from "next/link";
import styles from "./reviews.module.css";

import { tampilkanUlasan } from "@/app/(Dashboard)/Admin/actions";
import type { ulasanAdmin } from "@/lib/data/admin/peminjaman";

export default function RecentReviews({ reviews }: { reviews: Awaited<ReturnType<typeof ulasanAdmin>> }) {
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
              <button type="button" className={styles.viewAll} onClick={async () => {
                const result = await tampilkanUlasan({ id: review.id, visible: !review.isVisible });
                if (!result.ok) alert(result.message);
              }}>{review.isVisible ? "Sembunyikan" : "Tampilkan"}</button>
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
