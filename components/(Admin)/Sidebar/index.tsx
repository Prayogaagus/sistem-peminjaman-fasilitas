
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  FaHouse,
  FaClipboardList,
  FaCalendarDays,
  FaTableCells,
  FaComments,
} from "react-icons/fa6";

import styles from "./sidebar.module.css";

const menuItems = [
  {
    name: "Dashboard",
    href: "/Admin",
    icon: <FaHouse />,
  },
  {
    name: "Kelola Fasilitas",
    href: "/Admin/KelolaFasilitas",
    icon: <FaClipboardList />,
  },
  {
    name: "Jadwal Fasilitas",
    href: "/Admin/JadwalFasilitas",
    icon: <FaCalendarDays />,
  },
  {
    name: "Data Peminjaman",
    href: "/Admin/DataPeminjaman",
    icon: <FaTableCells />,
  },
  {
    name: "Evaluasi Peminjaman",
    href: "/Admin/EvaluasiPeminjaman",
    icon: <FaComments />,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      {/* Brand / Logo */}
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

      {/* Navigasi Sidebar */}
      <div className={styles.sidebarBody}>
        <nav className={styles.navigation} aria-label="Navigasi Admin">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${
                  isActive ? styles.active : ""
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className={styles.navIcon} aria-hidden="true">
                  {item.icon}
                </span>

                <span className={styles.navText}>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Sidebar */}
        <div className={styles.sidebarFooter}>
          <button
            type="button"
            className={styles.logoutButton}
          >
            <span className={styles.logoutIcon} aria-hidden="true">
              ⇥
            </span>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
