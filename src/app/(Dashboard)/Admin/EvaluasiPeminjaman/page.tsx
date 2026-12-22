import EvaluasiPeminjaman from "../../../../../components/(Admin)/EvaluasiPeminjaman";
import { ulasanAdmin } from "@/lib/data/admin/peminjaman";

export default async function EvaluasiPeminjamanPage() {
  const rows = await ulasanAdmin();
  return <EvaluasiPeminjaman reviews={rows.map(row => ({
    id: row.id, borrower: row.name, bookingCode: row.bookingCode, facility: row.facility,
    rating: row.rating, comment: row.comment, date: row.date,
  }))} />;
}
