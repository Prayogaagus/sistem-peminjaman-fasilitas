import { Suspense } from "react";
import ProfileDashboard from "../../../../../components/(User)/ProfileDashboard";
import { getProfileBookings, mockPeminjamanProfil, mockProfilPengguna } from "@/lib/mock/profil";
import styles from "./page.module.css";

export default function ProfilPage() {
  // TODO: replace mock identity with the authenticated session, then filter every
  // query by that user's id as in DATABASE.md section 5.
  const user = mockProfilPengguna;
  const rows = getProfileBookings(user.id);
  const total = rows.length;
  const count = (status: string) => rows.filter(({ peminjaman }) => peminjaman.status === status).length;
  const stats = [
    { label: "Total peminjaman", value: total, icon: "all" as const },
    { label: "Menunggu persetujuan", value: count("menunggu"), icon: "wait" as const },
    { label: "Peminjaman aktif", value: count("disetujui") + count("berlangsung"), icon: "active" as const },
    { label: "Peminjaman selesai", value: count("selesai"), icon: "done" as const },
  ];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const upcomingIds = mockPeminjamanProfil.filter((row) => row.pengguna_id === user.id && row.status === "disetujui" && row.tanggal >= today)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.jam_mulai.localeCompare(b.jam_mulai)).slice(0, 5).map((row) => row.id);
  return <div className={styles.shell}><Suspense fallback={<div className={styles.loading}>Memuat profil…</div>}><ProfileDashboard user={user} bookings={rows} stats={stats} upcomingIds={upcomingIds}/></Suspense></div>;
}
