
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { simpanJadwalAdmin } from "@/app/(Dashboard)/Admin/actions";
import type { jadwalAdmin } from "@/lib/data/admin/fasilitas";
import { HoursFields, readHours } from "../../KelolaFasilitas/FacilityFields";
import styles from "./atur-ketersediaan.module.css";

type AturKetersediaanProps = {
  onClose?: () => void;
  facilities: Awaited<ReturnType<typeof jadwalAdmin>>;
  today: string;
};

export default function AturKetersediaan({
  onClose, facilities, today,
}: AturKetersediaanProps) {
  const router = useRouter();
  const close = onClose ?? (() => router.replace("/Admin/JadwalFasilitas"));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [facility, setFacility] = useState(String(facilities[0]?.id ?? ""));
  const selected = facilities.find(row => String(row.id) === facility);
  const [closure, setClosure] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("19:00");
  const [status, setStatus] = useState("blocked");
  const [note, setNote] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const id = Number(facility);
    if (status === "available" && !selected?.closures.length) {
      setMessage("Belum ada blokir tanggal untuk fasilitas ini. Hari tutup mingguan diatur lewat Ubah jam operasional mingguan.");
      return;
    }
    const input = status === "blocked" ? { mode: "closure", id, startDate, endDate, startTime, endTime, note }
      : status === "available" ? { mode: "remove", id, closure: Number(closure) }
      : { mode: "weekly", id, hours: readHours(new FormData(event.currentTarget)) };
    setBusy(true);
    try {
      const result = await simpanJadwalAdmin(input);
      if (result.ok) close();
      else setMessage(result.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.overlay} onClick={close}>
      <div
        className={styles.formContainer}
        onClick={(event) => event.stopPropagation()}
      >
        <form className={styles.formCard} onSubmit={handleSubmit}>
          {/* Header */}
          <div className={styles.formHeader}>
            <div>
              <h1>Atur Jam &amp; Blokir Tanggal</h1>
              <p>Atur hari buka mingguan atau blokir tanggal tertentu untuk perbaikan.</p>
            </div>

            <button
              type="button"
              className={styles.closeButton}
              onClick={close}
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
              onChange={(event) => { setFacility(event.target.value); setClosure(""); setStatus("blocked"); setMessage(""); }}
              required
            >
              {facilities.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
            </select>
          </div>

          {status === "blocked" && <>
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

          </>}
          {/* Status jadwal */}
          <fieldset className={styles.statusGroup}>
            <legend>Status jadwal</legend>

            <label className={styles.statusOption}>
              <input
                type="radio"
                name="status"
                value="available"
                checked={status === "available"}
                disabled={busy || !selected?.closures.length}
                onChange={(event) => setStatus(event.target.value)}
              />

              <span>Buka kembali blokir tanggal perbaikan</span>
            </label>

            <label className={styles.statusOption}>
              <input
                type="radio"
                name="status"
                value="blocked"
                checked={status === "blocked"}
                disabled={busy}
                onChange={(event) => setStatus(event.target.value)}
              />

              <span>Blokir tanggal dan jam tertentu</span>
            </label>
            <label className={styles.statusOption}>
              <input type="radio" name="status" value="weekly" checked={status === "weekly"} disabled={busy}
                onChange={event => setStatus(event.target.value)} />
              <span>Ubah jam operasional mingguan</span>
            </label>
            <p className={styles.statusHint}>
              Buka kembali hanya menghapus blokir tanggal perbaikan. Hari yang tutup rutin diubah melalui jam operasional mingguan.
            </p>
          </fieldset>

          {status === "weekly" && selected && <HoursFields key={facility} hours={selected.hours} />}
          {status === "available" && <label className={styles.formGroup}>Penutupan yang akan dibuka
            <select value={closure} onChange={event => setClosure(event.target.value)} required>
              <option value="" disabled>Pilih penutupan</option>
              {selected?.closures.map(row => {
                const format = (date: string) => new Date(date).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });
                return <option key={row.id} value={row.id}>{format(row.from)} – {format(row.to)} · {row.note}</option>;
              })}
            </select>
          </label>}
          {status === "blocked" && (
          <div className={styles.formGroup}>
            <label htmlFor="note">Alasan / Catatan</label>

            <textarea
              id="note"
              rows={4}
              required
              maxLength={200}
              placeholder="Masukkan alasan atau catatan..."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          )}
          {message && <p role="alert" className={styles.formGroup}>{message.split("\n").map((line, i) => <span key={i}>{line}<br /></span>)}</p>}
          {/* Tombol */}
          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.saveButton}
              disabled={busy || !selected || (status === "available" && !selected.closures.length)}
            >
              Simpan Jadwal
            </button>

            <button
              type="button"
              className={styles.cancelButton}
              onClick={close}
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
