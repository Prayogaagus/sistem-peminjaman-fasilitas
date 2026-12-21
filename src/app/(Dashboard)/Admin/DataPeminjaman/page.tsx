import View from "../../../../../components/(Admin)/DataPeminjaman";
import { daftarPeminjamanAdmin } from "@/lib/data/admin/peminjaman";

export default async function DataPeminjamanPage() {
  return <View bookings={await daftarPeminjamanAdmin()} />;
}
