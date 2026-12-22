"use client";

import { useState, useTransition, type FormEvent } from "react";
import { AlertCircle, ClipboardList, Clock3, MapPin, X } from "lucide-react";
import { batalkanPeminjaman } from "@/app/(Dashboard)/(User)/profil/actions";
import type { ProfileBooking } from "@/types/venue";
import UlasanForm from "./UlasanForm";
import Modal from "../Modal";
import StatusPill from "../StatusPill";
import Button from "../Button";
import styles from "./BookingDetailModal.module.css";

export type { ProfileBooking } from "@/types/venue";
type Props = { item: ProfileBooking; onClose: () => void; onReceipt: () => void };
const rupiah = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));
const date = (value: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { ...options, timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
const time = (value: string) => value.slice(0, 5).replace(":", ".");

export default function BookingDetailModal({ item, onClose, onReceipt }: Props) {
  const booking = item.peminjaman;
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, startTransition] = useTransition();
  const canCancel = booking.status === "menunggu" || booking.status === "disetujui";
  const canReceipt = ["disetujui", "berlangsung", "selesai"].includes(booking.status) && !!item.struk;
  const schedule = date(booking.tanggal, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const hours = `${time(booking.jam_mulai)}–${time(booking.jam_selesai)} WIB`;

  function cancel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get("alasan") ?? "");
    startTransition(async () => {
      try {
        const result = await batalkanPeminjaman(Number(booking.id), reason);
        setMessage(result.ok ? "Peminjaman dibatalkan." : result.message);
        if (result.ok) setConfirming(false);
      } catch {
        setMessage("Peminjaman belum dapat dibatalkan. Coba lagi.");
      }
    });
  }

  return <Modal titleId="booking-detail-title" onClose={onClose} width={600}>
    {confirming ? <form onSubmit={cancel}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <span className={styles.headerIcon}><AlertCircle size={20} aria-hidden="true" /></span>
          <span className={styles.eyebrow}>Konfirmasi pembatalan</span>
          <button className={styles.closeIcon} type="button" aria-label="Tutup konfirmasi" onClick={() => setConfirming(false)} disabled={busy}><X size={18}/></button>
        </div>
        <h2 id="booking-detail-title">Batalkan peminjaman?</h2>
      </header>
      <div className={styles.content}>
        <p className={styles.intro}>Slot yang Anda pilih akan dilepas setelah peminjaman dibatalkan.</p>
        <div className={styles.schedule}><Clock3 className={styles.scheduleIcon} size={20} aria-hidden="true"/><div><strong>{item.fasilitas.nama}</strong><p>{schedule} · {hours}</p></div></div>
        <label className={styles.reasonField}>Alasan pembatalan <span>(opsional)</span>
          <textarea name="alasan" rows={3} maxLength={300} placeholder="Tulis alasan jika diperlukan" disabled={busy}/>
        </label>
        {message && <p className={styles.message} role="status">{message}</p>}
      </div>
      <footer className={styles.footer}>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => { setConfirming(false); setMessage(""); }}>Kembali</Button>
        <Button type="submit" disabled={busy}>{busy ? "Membatalkan..." : "Ya, batalkan"}</Button>
      </footer>
    </form> : <>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <span className={styles.headerIcon}><ClipboardList size={20} aria-hidden="true" /></span>
          <span className={styles.eyebrow}>Detail peminjaman</span>
          <button className={styles.closeIcon} type="button" aria-label="Tutup detail" onClick={onClose}><X size={18}/></button>
        </div>
        <h2 id="booking-detail-title">{booking.nama_acara}</h2>
        <div className={styles.meta}><span aria-label={`Kode peminjaman ${booking.kode}`}>{booking.kode}</span><StatusPill status={booking.status} label={booking.status === "menunggu" ? "Menunggu persetujuan" : undefined}/></div>
      </header>
      <div className={styles.content}>
        <div className={styles.schedule}>
          <div className={styles.dateBadge} aria-hidden="true"><strong>{date(booking.tanggal, { day: "2-digit" })}</strong><span>{date(booking.tanggal, { month: "short" }).toUpperCase()}</span></div>
          <div><p>Jadwal peminjaman</p><strong>{schedule}</strong><div className={styles.time}><Clock3 size={15} aria-hidden="true"/> {hours} · {booking.durasi_jam} jam</div></div>
        </div>
        <div className={styles.grid}>
          <div><small>Jenis acara</small><strong>{item.jenis_acara.nama}</strong></div>
          <div><small>Jumlah peserta</small><strong>{booking.jumlah_peserta} orang</strong></div>
        </div>
        <div className={styles.location}><MapPin size={18} aria-hidden="true"/><div><small>Lokasi</small><strong>{item.fasilitas.nama}</strong><p>{item.fasilitas.alamat}</p></div></div>
        <div className={styles.total}><span>Total biaya sewa</span><strong>{rupiah(booking.total_biaya)}</strong></div>
        {booking.deskripsi_acara && <div className={styles.description}><strong>Deskripsi acara</strong><p>{booking.deskripsi_acara}</p></div>}
        {booking.alasan_penolakan && <div className={styles.description}><strong>Alasan penolakan</strong><p>{booking.alasan_penolakan}</p></div>}
        {booking.alasan_pembatalan && <div className={styles.description}><strong>Alasan pembatalan</strong><p>{booking.alasan_pembatalan}</p></div>}
        <UlasanForm item={item}/>
        {message && <p className={styles.message} role="status">{message}</p>}
      </div>
      <footer className={styles.footer}>
        {canCancel && <Button type="button" variant="ghost" className={styles.cancelLink} onClick={() => { setMessage(""); setConfirming(true); }}>Batalkan peminjaman</Button>}
        <div className={styles.footerRight}>{canReceipt && <Button variant="ghost" type="button" onClick={onReceipt}>Lihat Struk</Button>}<Button type="button" onClick={onClose}>Tutup</Button></div>
      </footer>
    </>}
  </Modal>;
}
