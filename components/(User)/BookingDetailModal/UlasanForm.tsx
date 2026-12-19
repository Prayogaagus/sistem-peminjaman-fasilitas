"use client";
import { useState, useTransition, type FormEvent } from "react";
import { simpanUlasan } from "@/app/(Dashboard)/(User)/profil/actions";
import type { ProfileBooking } from "@/types/venue";
import Button from "../Button";
import styles from "./BookingDetailModal.module.css";

export default function UlasanForm({ item }: { item: ProfileBooking }) {
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const review = item.ulasan;
  if (item.peminjaman.status !== "selesai") return null;
  if (review && !review.tampil) return <p>Ulasan disembunyikan oleh moderator.</p>;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await simpanUlasan(Number(item.peminjaman.id), Number(form.get("rating")), String(form.get("komentar") ?? ""), !!review);
        setMessage(result.ok ? "Ulasan berhasil disimpan." : result.message);
      } catch {
        setMessage("Ulasan belum tersimpan. Coba lagi.");
      }
    });
  }

  return <form onSubmit={submit} className={styles.reviewForm} aria-label="Penilaian dan ulasan">
    <h3>{review ? "Ubah ulasan" : "Tulis ulasan"}</h3>
    <label>Rating
      <select name="rating" required defaultValue={review?.rating ?? ""}>
        <option value="" disabled>Pilih rating</option>
        {[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} dari 5</option>)}
      </select>
    </label>
    <label>Komentar (opsional)
      <textarea name="komentar" maxLength={1000} rows={3} defaultValue={review?.komentar ?? ""} />
    </label>
    {message && <p role="status">{message}</p>}
    <Button type="submit" variant="ghost" disabled={busy}>Simpan ulasan</Button>
  </form>;
}
