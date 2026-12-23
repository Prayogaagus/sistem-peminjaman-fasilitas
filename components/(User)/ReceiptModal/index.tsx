"use client";
import Image from "next/image";
import { Printer } from "lucide-react";
import Modal from "../Modal";
import Button from "../Button";
import StatusPill from "../StatusPill";
import type { ProfileBooking } from "../BookingDetailModal";
import styles from "./ReceiptModal.module.css";
type Props = { item: ProfileBooking; onClose: () => void };
const money = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));
const date = (value: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
export default function ReceiptModal({ item, onClose }: Props) {
  const b = item.peminjaman; const receipt = item.struk;
  if (!receipt) return null;
  return <Modal titleId="receipt-title" onClose={onClose} width={560} className={`${styles.modal} pkp-print-modal`}>
    <article className={styles.receipt}>
      <header className={styles.header}><div className={styles.brand}><span className={styles.logo}><Image src="/assets/Logo%20Pemkot.png" alt="Logo Pemerintah Kota Pangkalpinang" width={40} height={40} priority/></span><span><b>PKP<span>Venue</span></b><small>Pangkalpinang</small></span></div><div className={styles.receiptNo}><strong id="receipt-title">STRUK PEMINJAMAN</strong><span>{receipt.nomor_struk}</span></div></header>
      <div className={styles.body}><div className={styles.total}><div><small>Total pembayaran</small><strong>{money(receipt.total)}</strong></div><StatusPill status={b.status}/></div>
        <div className={styles.meta}><p><small>Peminjam</small><strong>{b.nama_peminjam}</strong>{b.instansi && <span>{b.instansi}</span>}</p><p><small>Tanggal terbit</small><strong>{date(receipt.tanggal_terbit.slice(0,10))}</strong></p></div>
        <section className={styles.event}><h3>Informasi acara</h3><dl><dt>Kode peminjaman</dt><dd>{b.kode}</dd><dt>Acara</dt><dd>{b.nama_acara}</dd><dt>Tempat</dt><dd>{item.fasilitas.nama}<small>{item.fasilitas.alamat}</small></dd><dt>Tanggal</dt><dd>{date(b.tanggal)}</dd><dt>Waktu</dt><dd>{b.jam_mulai.slice(0,5)}–{b.jam_selesai.slice(0,5)} ({b.durasi_jam} jam)</dd></dl></section>
        <section className={styles.cost}><h3>Rincian pembayaran</h3><div><span>Sewa tempat ({money(b.harga_per_jam)} × {b.durasi_jam} jam)</span><strong>{money(receipt.subtotal)}</strong></div>{Number(receipt.biaya_layanan)>0 && <div><span>Biaya layanan</span><strong>{money(receipt.biaya_layanan)}</strong></div>}<div className={styles.final}><span>Total</span><strong>{money(receipt.total)}</strong></div></section>
        <div className={styles.note}>Tunjukkan struk ini kepada petugas saat menggunakan tempat. Terima kasih telah memilih PKPVenue.</div>
        <div className={styles.actions}><Button type="button" variant="ghost" onClick={() => window.print()}><Printer size={17}/> Cetak</Button><Button type="button" onClick={onClose}>Tutup</Button></div>
      </div>
    </article>
  </Modal>;
}
