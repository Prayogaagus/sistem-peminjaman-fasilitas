import { Suspense } from "react";
import type { Metadata } from "next";
import AuthPage from "../../../../components/(Auth)/AuthPage";

export const metadata: Metadata = { title: "Masuk | PKPVenue" };
export default function MasukPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <Suspense fallback={<main aria-busy="true">Memuat…</main>}><Masuk searchParams={searchParams} /></Suspense>;
}
async function Masuk({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <AuthPage mode="masuk" next={typeof next === "string" ? next : undefined} />;
}
