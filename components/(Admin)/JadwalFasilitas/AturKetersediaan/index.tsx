
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import styles from "./atur-ketersediaan.module.css";

type AturKetersediaanProps = {
  onClose: () => void;
};

export default function AturKetersediaan({
  onClose,
}: AturKetersediaanProps) {
  const [facility, setFacility] = useState("Lapangan Basket");
  const [startDate, setStartDate] = useState("2026-10-17");
  const [endDate, setEndDate] = useState("2026-10-17");
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("19:00");
  const [status, setStatus] = useState("blocked");
  const [note, setNote] = useState("Perawatan Lapangan");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Penyimpanan jadwal akan dihubungkan ke data aplikasi pada tahap berikutnya.
    alert("Form Atur Ketersediaan berhasil diisi.");
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.formContainer}
        onClick={(event) => event.stopPropagation()}
      >
        <form className={styles.formCard} onSubmit={handleSubmit}>
          {/* Header */}
          <div className={styles.formHeader}>
            <div>
              <h1>Atur Ketersediaan</h1>
              <p>Blokir jadwal untuk maintenance</p>
            </div>

            <button
              type="button"
              className={styles.closeButton}
              onClick={onClose}
              aria-label="Tutup popup"
            >
              ×
            </button>
          </div>

          {/* Nama fasilitas */}
          <div className={styles.formGroup}>
            <label htmlFor="facility">Nama Fasilitas</label>

            <select
              id="facility"
              value={facility}
              onChange={(event) => setFacility(event.target.value)}
              required
            >
              <option value="Lapangan Basket">Lapangan Basket</option>
              <option value="Taman Merdeka">Taman Merdeka</option>
              <option value="Gor Depati Bahrein">
                Gor Depati Bahrein
              </option>
              <option value="Taman Sari">Taman Sari</option>
              <option value="Taman Mini">Taman Mini</option>
              <option value="Lapangan Futsal">Lapangan Futsal</option>
              <option value="Lapangan Golf Girimaya">
                Lapangan Golf Girimaya
              </option>
              <option value="Taman Wihelmina">Taman Wihelmina</option>

              {/* 
              <option value="Gor Sahabudin">Gor Sahabudin</option>
              <option value="Lapangan Tenis">Lapangan Tenis</option>
              */}
            </select>
          </div>

          {/* Tanggal */}
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="startDate">Tanggal mulai</label>

              <input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="endDate">Tanggal selesai</label>

              <input
                id="endDate"
                type="date"
                min={startDate}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                required
              />
            </div>
          </div>

          {/* Jam */}
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="startTime">Jam mulai</label>

              <input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="endTime">Jam selesai</label>

              <input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                required
              />
            </div>
          </div>

          {/* Status jadwal */}
          <fieldset className={styles.statusGroup}>
            <legend>Status jadwal</legend>

            <label className={styles.statusOption}>
              <input
                type="radio"
                name="status"
                value="available"
                checked={status === "available"}
                onChange={(event) => setStatus(event.target.value)}
              />

              <span>Tersedia untuk dipinjam</span>
            </label>

            <label className={styles.statusOption}>
              <input
                type="radio"
                name="status"
                value="blocked"
                checked={status === "blocked"}
                onChange={(event) => setStatus(event.target.value)}
              />

              <span>Blokir (Tidak bisa dipinjam)</span>
            </label>
          </fieldset>

          {/* Catatan */}
          <div className={styles.formGroup}>
            <label htmlFor="note">Alasan / Catatan</label>

            <textarea
              id="note"
              rows={4}
              placeholder="Masukkan alasan atau catatan..."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          {/* Tombol */}
          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.saveButton}
            >
              Simpan Jadwal
            </button>

            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
