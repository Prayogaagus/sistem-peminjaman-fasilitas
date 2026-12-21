import View from "../../../../../../components/(Admin)/DataPeminjaman/RiwayatPeminjaman";
import { riwayatPeminjamanAdmin } from "@/lib/data/admin/peminjaman";

export default async function RiwayatPeminjamanPage() {
  return <View bookings={await riwayatPeminjamanAdmin()} />;
}
