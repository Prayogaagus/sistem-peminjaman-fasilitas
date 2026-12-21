import EvaluasiPeminjaman from "../../../../../components/(Admin)/EvaluasiPeminjaman";
import { ulasanAdmin } from "@/lib/data/admin/peminjaman";

export default async function EvaluasiPeminjamanPage() {
  const rows = await ulasanAdmin();
  return <EvaluasiPeminjaman reviews={rows.map(row => ({ ...row, borrower: row.name, status: row.reply ? "replied" : "pending" }))} />;
}
