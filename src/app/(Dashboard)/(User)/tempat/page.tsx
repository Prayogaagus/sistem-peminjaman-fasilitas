import { connection } from "next/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import FacilityExplorer from "../../../../../components/(User)/FacilityExplorer";
import { getFasilitasList } from "@/lib/data/fasilitas";
import type { FasilitasFilter } from "@/types/venue";
import { hariIniWIB, tanggalValid } from "@/lib/waktu";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Semua Tempat | PKPVenue",
  description: "Jelajahi dan bandingkan fasilitas untuk acara Anda di Pangkalpinang.",
  alternates: { canonical: "/tempat" },
};
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
const integer = (value: string | undefined) => value && /^\d+$/.test(value) ? Math.min(Number(value), 2147483647) : undefined;
export default async function SemuaTempatPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const raw = await searchParams;
  const facilityFilter: FasilitasFilter = {
    q: first(raw.q), kategori: first(raw.kategori), tanggal: tanggalValid(first(raw.tanggal)),
    kapasitas: first(raw.kapasitas), hargaMin: integer(first(raw.hargaMin)), hargaMax: integer(first(raw.hargaMax)),
    sarana: (first(raw.sarana) ?? "").split(",").filter(Boolean).map(Number).filter(n => Number.isInteger(n) && n > 0 && n <= 2147483647),
    urut: first(raw.urut), hal: integer(first(raw.hal)),
  };
  const result = await getFasilitasList(facilityFilter);
  const today = hariIniWIB();
  return <div className={styles.page}><Suspense fallback={<div className={styles.loading} aria-live="polite">Memuat daftar tempat…</div>}>
    <FacilityExplorer items={result.items} total={result.total} page={result.page} pageCount={result.pageCount} categories={result.categories} amenities={result.amenities} today={today}/>
  </Suspense></div>;
}
