"use client";

import { useState, type FormEvent } from "react";
import { Star, X } from "lucide-react";
import Button from "../Button";
import Modal from "../Modal";
import styles from "./ReviewModal.module.css";

type Props = {
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  busy: boolean;
  message: string;
  existingReview: { rating: number; komentar: string | null } | null;
};

const ratings = ["Sangat buruk", "Buruk", "Cukup", "Baik", "Sangat baik"];

export default function ReviewModal({ onClose, onSubmit, busy, message, existingReview }: Props) {
  const [rating, setRating] = useState(existingReview?.rating ?? 0);
  const [preview, setPreview] = useState(0);
  const displayed = preview || rating;

  return (
    <Modal titleId="review-modal-title" onClose={onClose} width={560}>
      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.icon}><Star aria-hidden="true" size={22} strokeWidth={1.8} /></div>
          <button className={styles.close} type="button" onClick={onClose} aria-label="Tutup popup">
            <X aria-hidden="true" size={20} strokeWidth={1.8} />
          </button>
        </div>
        <h2 id="review-modal-title">{existingReview ? "Ubah penilaian & ulasan" : "Tulis penilaian & ulasan"}</h2>
        <p className={styles.description}>Bagikan pengalaman Anda menggunakan fasilitas ini.</p>
        <form className={styles.form} onSubmit={onSubmit}>
          <fieldset className={styles.ratingField} onMouseLeave={() => setPreview(0)}>
            <legend>Penilaian Anda</legend>
            <div className={styles.stars}>
              {ratings.map((label, index) => {
                const value = index + 1;
                return (
                  <label key={value} className={styles.starOption} onMouseEnter={() => setPreview(value)}>
                    <input type="radio" name="rating" value={value} checked={rating === value} required
                      onChange={() => setRating(value)} aria-label={`${value} dari 5, ${label}`} />
                    <span className={value <= displayed ? styles.selected : ""}>
                      <Star aria-hidden="true" size={26} strokeWidth={1.8} />
                    </span>
                  </label>
                );
              })}
            </div>
            <p className={styles.ratingLabel}>{displayed ? ratings[displayed - 1] : "Pilih jumlah bintang"}</p>
          </fieldset>
          <div className={styles.comment}>
            <label htmlFor="venue-review-comment">Ulasan <span>(opsional)</span></label>
            <textarea id="venue-review-comment" name="komentar" maxLength={1000} rows={4}
              defaultValue={existingReview?.komentar ?? ""}
              placeholder="Ceritakan pengalaman Anda menggunakan fasilitas ini." />
            <small>Maksimal 1.000 karakter</small>
          </div>
          {message ? <p className={styles.error} role="alert">{message}</p> : null}
          <div className={styles.actions}>
            <Button type="button" variant="ghost" onClick={onClose}>Batal</Button>
            <Button type="submit" disabled={busy}>{busy ? "Mengirim…" : "Kirim Ulasan"}</Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
