import { Suspense } from "react";
import { connection } from "next/server";
import Beranda from "./Beranda";
import { getFasilitasBeranda } from "@/lib/data/fasilitas";
import { getFaq } from "@/lib/data/bantuan";
import { getPengaturan } from "@/lib/data/pengaturan";
import { getPeminjamanPengguna } from "@/lib/data/peminjaman";

export default function BerandaPage() {
  return <Suspense fallback={<p role="status">Memuat beranda…</p>}><BerandaContent /></Suspense>;
}

async function BerandaContent() {
  await connection();
  const [list, rows, faq, settings] = await Promise.all([getFasilitasBeranda(), getPeminjamanPengguna(), getFaq(), getPengaturan()]);
  const venues = list.map(({ fasilitas, foto_sampul }) => ({ ...fasilitas, foto_sampul }));
  return <Beranda venues={venues} bookings={rows} faq={faq} settings={settings}/>;
}
