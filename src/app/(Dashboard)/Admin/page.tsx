import Dashboard from "../../../../components/(Admin)/Dashboard";
import { dashboardAdmin } from "@/lib/data/admin/peminjaman";
import { opsiFasilitasAdmin } from "@/lib/data/admin/fasilitas";

export default async function AdminDashboardPage() {
  const [data, options] = await Promise.all([dashboardAdmin(), opsiFasilitasAdmin()]);
  return <Dashboard data={data} options={options} />;
}
