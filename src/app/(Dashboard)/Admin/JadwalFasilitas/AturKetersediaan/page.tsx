import View from "../../../../../../components/(Admin)/JadwalFasilitas/AturKetersediaan";
import { jadwalAdmin } from "@/lib/data/admin/fasilitas";
import { hariIniWIB } from "@/lib/waktu";

export default async function JadwalPage() {
  const facilities = await jadwalAdmin();
  return <View today={hariIniWIB()} facilities={facilities} />;
}
