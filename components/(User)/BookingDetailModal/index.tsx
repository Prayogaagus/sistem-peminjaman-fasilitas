"use client";
import { useState, useTransition, type FormEvent } from "react";
import { batalkanPeminjaman } from "@/app/(Dashboard)/(User)/profil/actions";
import UlasanForm from "./UlasanForm";
import Image from "next/image";
import { CalendarDays, Clock3, MapPin, Users, Banknote, Tag, X } from "lucide-react";
import Modal from "../Modal";
import StatusPill from "../StatusPill";
import Button from "../Button";
import type { ProfileBooking } from "@/types/venue";
export type { ProfileBooking } from "@/types/venue";
import styles from "./BookingDetailModal.module.css";
type Props = { item: ProfileBooking; onClose: () => void; onReceipt: () => void };
const rupiah = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));
const date = (value: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
export default function BookingDetailModal({ item, onClose, onReceipt }: Props) {
  const booking = item.peminjaman;
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, startTransition] = useTransition();
  const canCancel = booking.status === "menunggu" || booking.status === "disetujui";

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
  const canReceipt = ["disetujui", "berlangsung", "selesai"].includes(booking.status) && !!item.struk;
  return <Modal titleId="booking-detail-title" onClose={onClose} width={600}>
    <div className={styles.cover}><Image src={item.foto?.url ?? "/images/venue-placeholder.svg"} alt={item.foto?.teks_alt ?? `Foto ${item.fasilitas.nama}`} fill sizes="(max-width: 640px) 100vw, 600px" /><button className={styles.closeIcon} type="button" aria-label="Tutup detail" onClick={onClose}><X size={19}/></button></div>
    <div className={styles.content}><StatusPill status={booking.status}/><h2 id="booking-detail-title">{booking.nama_acara}</h2>
      <div className={styles.grid}>
        <Info icon={<Tag/>} title="Jenis acara">{item.jenis_acara.nama}</Info><Info icon={<Users/>} title="Peserta">{booking.jumlah_peserta} orang</Info>
        <Info icon={<CalendarDays/>} title="Jadwal">{date(booking.tanggal)}</Info><Info icon={<Clock3/>} title="Waktu">{booking.jam_mulai.slice(0,5)}–{booking.jam_selesai.slice(0,5)} ({booking.durasi_jam} jam)</Info>
        <Info icon={<Banknote/>} title="Total harga sewa">{rupiah(booking.total_biaya)}</Info><Info icon={<MapPin/>} title="Tempat">{item.fasilitas.nama}<small>{item.fasilitas.alamat}</small></Info>
      </div>
      {booking.deskripsi_acara && <div className={styles.description}><strong>Deskripsi acara</strong><p>{booking.deskripsi_acara}</p></div>}
      {booking.alasan_penolakan && <div className={styles.reason}><strong>Alasan penolakan</strong><p>{booking.alasan_penolakan}</p></div>}
      {booking.alasan_pembatalan && <div className={styles.reason}><strong>Alasan pembatalan</strong><p>{booking.alasan_pembatalan}</p></div>}
      <UlasanForm item={item} />
      {message && <p role="status">{message}</p>}
      {canCancel && confirming && <form onSubmit={cancel} className={styles.reviewForm}>
        <p>Batalkan peminjaman dan lepaskan slot yang dipilih?</p>
        <label>Alasan (opsional)<textarea name="alasan" rows={2} maxLength={300} /></label>
        <div className={styles.actions}>
          <Button type="button" variant="ghost" disabled={busy} onClick={() => setConfirming(false)}>Kembali</Button>
          <Button type="submit" disabled={busy}>Ya, batalkan</Button>
        </div>
      </form>}
      <div className={styles.actions}>{canCancel && !confirming && <Button variant="ghost" type="button" onClick={() => setConfirming(true)}>Batalkan peminjaman</Button>}{canReceipt && <Button variant="ghost" type="button" onClick={onReceipt}>Lihat Struk</Button>}<Button type="button" onClick={onClose}>Tutup</Button></div>
    </div>
  </Modal>;
}
function Info({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) { return <div className={styles.info}><span className={styles.icon}>{icon}</span><div><small>{title}</small><div>{children}</div></div></div>; }
