import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import AjukanPeminjamanForm from "../../../../../../components/(User)/AjukanPeminjamanForm";
import { getFasilitasBySlug, getJenisAcara } from "@/lib/data/fasilitas";
import { getPenggunaSaatIni } from "@/lib/data/pengguna";
import { getAturanPeminjaman } from "@/lib/data/aturan-peminjaman";
import { prisma } from "@/lib/prisma";
import { hariIniWIB, tambahHari, tanggalValid, waktuWIB } from "@/lib/waktu";
import { redirect } from "next/navigation";

type PageProps = {
  searchParams: Promise<{
    fasilitas?: string;
    tanggal?: string;
    mulai?: string;
    selesai?: string;
    jam_mulai?: string;
    jam_selesai?: string;
  }>;
};

function hourValue(value?: string) {
  const match = /^(\d{1,2}):00$/.exec(value ?? "");
  return match ? Number(match[1]) : -1;
}

export default function AjukanPeminjamanPage(props: PageProps) {
  return <Suspense fallback={<p role="status">Memuat formulir…</p>}><AjukanPeminjaman {...props} /></Suspense>;
}

async function AjukanPeminjaman({ searchParams }: PageProps) {
  await connection();
  const query = await searchParams;
  const slug = query.fasilitas;
  if (!slug) notFound();
  const [detail, eventTypes, rules, user] = await Promise.all([
    getFasilitasBySlug(slug), getJenisAcara(), getAturanPeminjaman(prisma), getPenggunaSaatIni(),
  ]);
  if (!detail) notFound();

  const requestedDate = tanggalValid(query.tanggal);
  const requestedStart = hourValue(query.mulai || query.jam_mulai);
  const requestedEnd = hourValue(query.selesai || query.jam_selesai);
  const hasRequestedHours = requestedStart >= 0 && requestedEnd > requestedStart && requestedEnd <= 24;
  if (!user) {
    const nextQuery = new URLSearchParams({ fasilitas: slug });
    if (requestedDate) {
      nextQuery.set("tanggal", requestedDate);
      if (hasRequestedHours) {
        nextQuery.set("jam_mulai", `${requestedStart}:00`);
        nextQuery.set("jam_selesai", `${requestedEnd}:00`);
      }
    }
    redirect(`/masuk?${new URLSearchParams({ next: `/peminjaman/ajukan?${nextQuery}` })}`);
  }
  if (user.role === "admin") redirect("/Admin");
  const now = new Date();
  const nowDate = hariIniWIB(now);
  const minDate = tambahHari(nowDate, rules.min_pengajuan_hari_sebelum);
  const earliestStartAt = Math.max(+now + 1, +waktuWIB(minDate, "00:00"));
  const initialDate = requestedDate && requestedDate >= minDate ? requestedDate : minDate;
  const initialTimeIsValid = requestedDate !== undefined && hasRequestedHours
    && +waktuWIB(requestedDate, `${requestedStart}:00`) >= earliestStartAt;
  return (
    <AjukanPeminjamanForm
      detail={detail}
      eventTypes={eventTypes}
      minDate={minDate}
      earliestStartAt={earliestStartAt}
      minDaysBefore={rules.min_pengajuan_hari_sebelum}
      maxDuration={rules.maks_durasi_jam}
      serviceFee={rules.biaya_layanan}
      user={{ ...user, no_hp: user.no_hp ?? "" }}
      initialDate={initialDate}
      initialStartHour={initialTimeIsValid ? requestedStart : -1}
      initialEndHour={initialTimeIsValid ? requestedEnd : -1}
    />
  );
}
