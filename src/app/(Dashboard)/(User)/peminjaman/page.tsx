import { Suspense } from "react";
import { getPeminjamanPengguna } from "@/lib/data/peminjaman";
import { getPengaturan } from "@/lib/data/pengaturan";
import { redirect } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import Button from "../../../../../components/(User)/Button";
import styles from "./page.module.css";

type PageProps = { searchParams: Promise<{ status?: string; kode?: string }> };

export default function PeminjamanPage(props: PageProps) {
  return <Suspense fallback={<p role="status">Memuat konfirmasi…</p>}><KonfirmasiPeminjaman {...props} /></Suspense>;
}

async function KonfirmasiPeminjaman({ searchParams }: PageProps) {
  const query = await searchParams;
  if (query.status !== "terkirim" || !query.kode) redirect("/profil");

  const [rows, settings] = await Promise.all([getPeminjamanPengguna(), getPengaturan()]);
  const submitted = rows.find(row => row.peminjaman.kode === query.kode);
  if (!submitted) redirect("/profil");

  return (
    <div className={styles.page}>
      <section aria-labelledby="peminjaman-title" className={styles.card}>
        <div aria-hidden="true" className={styles.successIcon}><Check size={27} strokeWidth={2} /></div>
        <p className={styles.notice} role="status">
          Permohonan terkirim.{settings.sla_proses_hari_kerja ? ` Admin memproses maksimal ${settings.sla_proses_hari_kerja} hari kerja.` : ""}
        </p>
        <h1 id="peminjaman-title">Permohonan Anda sedang diproses</h1>
        <p className={styles.code}>Kode peminjaman <strong>{submitted.peminjaman.kode}</strong></p>
        <p className={styles.copy}>Simpan kode ini untuk melihat status permohonan Anda.</p>
        <Button href="/beranda">Kembali ke Beranda <ArrowRight aria-hidden="true" size={16} /></Button>
      </section>
    </div>
  );
}
