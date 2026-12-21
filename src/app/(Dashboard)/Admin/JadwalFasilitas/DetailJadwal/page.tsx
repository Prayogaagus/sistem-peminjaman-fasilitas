import { notFound } from "next/navigation";
import DetailJadwal from "../../../../../../components/(Admin)/JadwalFasilitas/DetailJadwal";
import { detailPeminjamanAdmin } from "@/lib/data/admin/peminjaman";

export default async function DetailJadwalPage({ searchParams }: PageProps<"/Admin/JadwalFasilitas/DetailJadwal">) {
  const { kode } = await searchParams;
  const data = typeof kode === "string" ? await detailPeminjamanAdmin(kode) : null;
  if (!data || !["Disetujui", "Berlangsung"].includes(data.booking.status)) notFound();
  const { booking, detail, duration } = data;
  const date = new Date(booking.date);
  const format = (month: "short" | "long") => new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month, year: "numeric", timeZone: "UTC",
  }).format(date);
  return <DetailJadwal schedule={{ facility: booking.facility, date: format("long"), shortDate: format("short"),
    time: `${booking.startTime} - ${booking.endTime}`, duration: `${duration} Jam`, image: detail.facilityImage }} />;
}
