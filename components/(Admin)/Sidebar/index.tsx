
import Link from "next/link";
import styles from "./sidebar.module.css";
import Image from "next/image";

const menuItems = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: "⌂",
  },
  {
    label: "Kelola Fasilitas",
    href: "/admin/KelolaFasilitas",
    icon: "▤",
  },
  {
    label: "Jadwal Fasilitas",
    href: "/admin/JadwalFasilitas",
    icon: "▦",
  },
  {
    label: "Data Peminjaman",
    href: "/admin/DataPeminjaman",
    icon: "▧",
  },
  {
    label: "Evaluasi Peminjaman",
    href: "/admin/EvaluasiPeminjaman",
    icon: "▣",
  },
];

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
          <div className={styles.brand}>
              
        <div className={styles.logo}>
          <Image
          src="/assets/Logo Pemkot.png"
         alt="Logo Pemerintah Kota Pangkal Pinang"
         width={55}
         height={55}
         priority
        />
        </div>

        <div className={styles.brandInfo}>
          <h2>PKPVenue</h2>
          <span>Kota Pangkal Pinang</span>
        </div>
      </div>

      <div className={styles.sidebarBody}>
        <nav className={styles.navigation}>
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${
                item.href === "/admin" ? styles.active : ""
              }`}
            >
              <span className={styles.navIcon}>
                {item.icon}
              </span>

              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <button
            type="button"
            className={styles.logoutButton}
          >
            <span>⇥</span>
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
