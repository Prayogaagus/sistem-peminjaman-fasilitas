"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import styles from "./Header.module.css";

const navigation = [
  { href: "/beranda#hero", label: "Beranda" },
  { href: "/beranda#tempat", label: "Tempat" },
  { href: "/beranda#peminjaman", label: "Peminjaman" },
  { href: "/beranda#bantuan", label: "Bantuan" },
];

export default function Header({ nama, role }: { nama?: string; role?: "admin" | "peminjam" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (label: string) => {
    if (label === "Beranda") return pathname === "/beranda";
    if (label === "Tempat") return pathname.startsWith("/tempat");
    if (label === "Peminjaman") return pathname.startsWith("/peminjaman");
    return false;
  };

  return (
    <header className={styles.header}>
      <Link className={styles.brand} href="/beranda" aria-label="PKP Venue, beranda">
        <span className={styles.logo} aria-hidden="true">Logo</span>
        <span className={styles.brandName}>PKP <span>Venue</span></span>
      </Link>

      <button
        aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        aria-expanded={menuOpen}
        className={styles.menuToggle}
        onClick={() => setMenuOpen((open) => !open)}
        type="button"
      >
        <span />
        <span />
        <span />
      </button>

      <nav aria-label="Navigasi utama" className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ""}`}>
        {navigation.map((item) => (
          <Link
            aria-current={isActive(item.label) ? "page" : undefined}
            className={isActive(item.label) ? styles.activeLink : styles.navLink}
            href={item.href}
            key={item.href}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <Link className={styles.user} aria-label={nama ? "Akun " + nama : undefined} href={nama ? (role === "admin" ? "/Admin" : "/profil") : "/masuk"}>
        <span className={nama ? styles.userName : undefined}>{nama ?? "Masuk/Daftar"}</span>
        {nama && <span aria-hidden="true" className={styles.avatar}>{nama.split(/\s+/).slice(0,2).map(x => x[0]).join("").toUpperCase()}</span>}
      </Link>
    </header>
  );
}
