import ProfileDashboard from "../../../../../components/(User)/ProfileDashboard";
import { getPenggunaSaatIni } from "@/lib/data/pengguna";
import { getPeminjamanPengguna, getStatistikPengguna, getJadwalMendatang } from "@/lib/data/peminjaman";
import { redirect } from "next/navigation";
import { keluarAction } from "@/app/(Auth)/actions";
import styles from "./page.module.css";

export default async function ProfilPage() {
  const user = await getPenggunaSaatIni();
  if (!user) redirect("/masuk?next=%2Fprofil");
  if (user.role === "admin") redirect("/Admin");
  const [rows, counts, upcomingIds] = await Promise.all([getPeminjamanPengguna(), getStatistikPengguna(), getJadwalMendatang()]);
  const stats = [
    { label: "Total peminjaman", value: counts.total, icon: "all" as const },
    { label: "Menunggu persetujuan", value: counts.menunggu, icon: "wait" as const },
    { label: "Peminjaman aktif", value: counts.aktif, icon: "active" as const },
    { label: "Peminjaman selesai", value: counts.selesai, icon: "done" as const },
  ];
  return <div className={styles.shell}><ProfileDashboard user={user} bookings={rows} stats={stats} upcomingIds={upcomingIds}/>
    <form className={styles.logout} action={keluarAction}><button type="submit">Keluar dari akun</button></form></div>;
}
