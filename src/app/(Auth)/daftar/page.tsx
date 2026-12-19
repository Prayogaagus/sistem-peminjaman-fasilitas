import { Suspense } from "react";
import type { Metadata } from "next";
import AuthPage from "../../../../components/(Auth)/AuthPage";

export const metadata: Metadata = { title: "Daftar | PKPVenue" };
export default function DaftarPage() {
  return <Suspense fallback={<main aria-busy="true">Memuat…</main>}><AuthPage mode="daftar" /></Suspense>;
}
