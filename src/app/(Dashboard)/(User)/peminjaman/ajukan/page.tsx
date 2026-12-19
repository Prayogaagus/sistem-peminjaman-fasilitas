import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import AjukanPeminjamanForm from "../../../../../../components/(User)/AjukanPeminjamanForm";
import { getFasilitasBySlug, getJenisAcara } from "@/lib/data/fasilitas";
import { getPenggunaSaatIni } from "@/lib/data/pengguna";
import { getPengaturan } from "@/lib/data/pengaturan";
import { hariIniWIB, tambahHari, tanggalValid } from "@/lib/waktu";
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
  const [detail, eventTypes, settings, user] = await Promise.all([
    getFasilitasBySlug(slug), getJenisAcara(), getPengaturan(), getPenggunaSaatIni(),
  ]);
  if (!detail) notFound();

  if (!user) redirect("/masuk?next=" + encodeURIComponent("/peminjaman/ajukan?fasilitas=" + encodeURIComponent(slug)));
  if (user.role === "admin") redirect("/Admin");
  const nowDate = hariIniWIB();
  const minDate = tambahHari(nowDate, Number(settings.min_pengajuan_hari_sebelum));
  const requestedDate = tanggalValid(query.tanggal);
  const initialDate = requestedDate && requestedDate >= minDate ? requestedDate : minDate;
  const initialTimeIsValid = requestedDate !== undefined && requestedDate >= minDate;
  return (
    <AjukanPeminjamanForm
      detail={detail}
      eventTypes={eventTypes}
      minDate={minDate}
      minDaysBefore={Number(settings.min_pengajuan_hari_sebelum)}
      maxDuration={Number(settings.maks_durasi_jam)}
      serviceFee={Number(settings.biaya_layanan)}
      user={{ ...user, no_hp: user.no_hp ?? "" }}
      initialDate={initialDate}
      initialStartHour={initialTimeIsValid ? hourValue(query.mulai || query.jam_mulai) : -1}
      initialEndHour={initialTimeIsValid ? hourValue(query.selesai || query.jam_selesai) : -1}
    />
  );
}
