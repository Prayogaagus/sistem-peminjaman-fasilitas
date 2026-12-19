import ProfileDashboard from "../../../../../components/(User)/ProfileDashboard";
import { getPenggunaSaatIni } from "@/lib/data/pengguna";
import { getPeminjamanPengguna, getStatistikPengguna, getJadwalMendatang } from "@/lib/data/peminjaman";
import { login, logout } from "./actions";
import styles from "./page.module.css";

export default async function ProfilPage({ searchParams }: { searchParams: Promise<{ masuk?: string }> }) {
  const user = await getPenggunaSaatIni();
  if (!user) return <section className={styles.login}><h1>Masuk sebagai peminjam</h1>
    <form action={login}>
      <label>Email<input type="email" name="email" autoComplete="username" required /></label>
      <label>Kata sandi<input type="password" name="password" autoComplete="current-password" required /></label>
      {(await searchParams).masuk === "gagal" && <p role="alert">Email atau kata sandi tidak sesuai.</p>}
      <button type="submit">Masuk</button>
    </form></section>;
  const [rows, counts, upcomingIds] = await Promise.all([getPeminjamanPengguna(), getStatistikPengguna(), getJadwalMendatang()]);
  const stats = [
    { label: "Total peminjaman", value: counts.total, icon: "all" as const },
    { label: "Menunggu persetujuan", value: counts.menunggu, icon: "wait" as const },
    { label: "Peminjaman aktif", value: counts.aktif, icon: "active" as const },
    { label: "Peminjaman selesai", value: counts.selesai, icon: "done" as const },
  ];
  return <div className={styles.shell}><ProfileDashboard user={user} bookings={rows} stats={stats} upcomingIds={upcomingIds}/>
    <form className={styles.logout} action={logout}><button type="submit">Keluar dari akun</button></form></div>;
}
