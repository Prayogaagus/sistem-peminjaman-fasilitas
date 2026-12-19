import { Suspense } from "react";
import { connection } from "next/server";
import Beranda from "./Beranda";
import { getFasilitasList } from "@/lib/data/fasilitas";
import { getFaq } from "@/lib/data/bantuan";
import { getPengaturan } from "@/lib/data/pengaturan";
import { getPeminjamanPengguna } from "@/lib/data/peminjaman";

export default function BerandaPage() {
  return <Suspense fallback={<p role="status">Memuat beranda…</p>}><BerandaContent /></Suspense>;
}

async function BerandaContent() {
  await connection();
  const [list, rows, faq, settings] = await Promise.all([getFasilitasList(), getPeminjamanPengguna(), getFaq(), getPengaturan()]);
  const venues = list.items.slice(0, 4).map(({ fasilitas, foto_sampul }) => ({ ...fasilitas, foto_sampul }));
  const bookings = rows.map(({ peminjaman, fasilitas, foto }) => ({
    id: peminjaman.id, status: peminjaman.status, nama_acara: peminjaman.nama_acara, jumlah_peserta: peminjaman.jumlah_peserta,
    tanggal: peminjaman.tanggal, total_biaya: peminjaman.total_biaya, fasilitas: { nama: fasilitas.nama, slug: fasilitas.slug, foto_sampul: foto },
  }));
  return <Beranda venues={venues} bookings={bookings} faq={faq} settings={settings}/>;
}
