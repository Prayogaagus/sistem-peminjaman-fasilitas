
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import styles from "./navbar.module.css";

const menuItems = [
    { name: "Dashboard", href: "/Admin" },
    { name: "Kelola Fasilitas", href: "/Admin/KelolaFasilitas" },
    { name: "Jadwal Fasilitas", href: "/Admin/JadwalFasilitas" },
    { name: "Data Peminjaman", href: "/Admin/DataPeminjaman" },
    { name: "Evaluasi", href: "/Admin/EvaluasiPeminjaman" },
    { name: "Pengaturan", href: "/Admin/PengaturanBantuan" },
];

export default function Navbar() {
    const pathname = usePathname();

    // Menentukan menu yang sedang aktif
    function isMenuActive(href: string) {
        if (href === "/Admin") {
            return pathname === "/Admin";
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    }

    return (
        <header className={styles.navbar}>
                {/* BRAND DAN LOGO PEMKOT */}
                <Link href="/Admin" className={styles.brand}>
                    <div className={styles.brandLogo}>
                        <Image
                            src="/assets/Logo Pemkot.png"
                            alt="Logo Pemerintah Kota Pangkal Pinang"
                            width={28}
                            height={28}
                            priority
                            className={styles.logoImage}
                        />
                    </div>

                    <div className={styles.brandName}>
                        <strong>
                            PKP<span>Venue</span>
                        </strong>
                    </div>

                    <span className={styles.adminLabel}>Admin</span>
                </Link>

                {/* MENU NAVIGASI */}
                <nav
                    className={styles.navigation}
                    aria-label="Navigasi Admin"
                >
                    {menuItems.map((item) => {
                        const active = isMenuActive(item.href);
                        const bookingDetailActive = active && item.href === "/Admin/DataPeminjaman" &&
                            /^\/Admin\/DataPeminjaman\/(?!Riwayat\/?$)[^/]+\/?$/.test(pathname);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.navLink} ${
                                    active ? styles.active : ""
                                } ${bookingDetailActive ? styles.bookingDetailActive : ""} ${active && item.href === "/Admin/PengaturanBantuan" ? styles.settingsActive : ""}`}
                                aria-current={active ? "page" : undefined}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* PROFIL ADMIN */}
                <div className={styles.rightSection}>
                    <Link href="/Admin/Profil" className={styles.adminProfile}
                        aria-label="Profil Admin" aria-current={pathname === "/Admin/Profil" ? "page" : undefined}>
                        <span className={styles.adminName}>Admin</span>

                        <span className={styles.avatar} aria-hidden="true">
                            AD
                        </span>
                    </Link>
                </div>
        </header>
    );
}
