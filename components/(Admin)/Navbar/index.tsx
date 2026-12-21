
"use client";

import { useEffect, useState } from "react";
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
];

type Notification = {
    id: number;
    message: string;
    date: string;
    isRead: boolean;
};

type NotificationFilter = "Semua" | "Belum dibaca" | "Sudah dibaca";

const initialNotifications: Notification[] = [
    {
        id: 1,
        message: "Ada permohonan peminjaman fasilitas terbaru",
        date: "19 Oktober 2026",
        isRead: false,
    },
    {
        id: 2,
        message: "Ada Evaluasi terbaru",
        date: "18 Oktober 2026",
        isRead: false,
    },
    {
        id: 3,
        message: "Ada permohonan peminjaman fasilitas terbaru",
        date: "19 Oktober 2026",
        isRead: false,
    },
    {
        id: 4,
        message: "Permohonan peminjaman Taman Sari telah disetujui",
        date: "17 Oktober 2026",
        isRead: true,
    },
    {
        id: 5,
        message: "Jadwal Lapangan Futsal diperbarui",
        date: "16 Oktober 2026",
        isRead: true,
    },
];

export default function Navbar() {
    const pathname = usePathname();

    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [notifications, setNotifications] =
        useState<Notification[]>(initialNotifications);

    const [activeFilter, setActiveFilter] =
        useState<NotificationFilter>("Semua");

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    // Menentukan menu yang sedang aktif
    function isMenuActive(href: string) {
        if (href === "/Admin") {
            return pathname === "/Admin";
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    }

    // Menutup popup menggunakan tombol Escape
    useEffect(() => {
        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsNotificationOpen(false);
            }
        }

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // Menyaring notifikasi berdasarkan kategori
    const filteredNotifications = notifications.filter((notification) => {
        if (activeFilter === "Belum dibaca") {
            return !notification.isRead;
        }

        if (activeFilter === "Sudah dibaca") {
            return notification.isRead;
        }

        return true;
    });

    // Menandai satu notifikasi sebagai sudah dibaca
    function markAsRead(id: number) {
        setNotifications((previous) =>
            previous.map((notification) =>
                notification.id === id
                    ? { ...notification, isRead: true }
                    : notification
            )
        );
    }

    // Menandai seluruh notifikasi sebagai sudah dibaca
    function markAllAsRead() {
        setNotifications((previous) =>
            previous.map((notification) => ({
                ...notification,
                isRead: true,
            }))
        );
    }

    return (
        <>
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
                                } ${bookingDetailActive ? styles.bookingDetailActive : ""}`}
                                aria-current={active ? "page" : undefined}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* NOTIFIKASI DAN PROFIL */}
                <div className={styles.rightSection}>
                    <div className={styles.notificationWrapper}>
                        <button
                            type="button"
                            className={styles.notificationButton}
                            aria-label={`Notifikasi, ${unreadCount} belum dibaca`}
                            aria-expanded={isNotificationOpen}
                            aria-controls="admin-notifications"
                            onClick={() =>
                                setIsNotificationOpen(true)
                            }
                        >
                            <span>Notifikasi</span>

                            {unreadCount > 0 && (
                                <span className={styles.notificationBadge}>
                                    {unreadCount}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* PROFIL ADMIN */}
                    <Link href="/Admin/Profil" className={styles.adminProfile}
                        aria-label="Profil Admin" aria-current={pathname === "/Admin/Profil" ? "page" : undefined}>
                        <span className={styles.adminName}>Admin</span>

                        <span className={styles.avatar} aria-hidden="true">
                            AD
                        </span>
                    </Link>
                </div>
            </header>

            {/* NOTIFICATION MODAL */}
            {isNotificationOpen && (
                <div
                    className={styles.notificationOverlay}
                    onClick={() => setIsNotificationOpen(false)}
                >
                    <section
                        id="admin-notifications"
                        className={styles.notificationModal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="notification-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* MODAL HEADER */}
                        <div className={styles.modalHeader}>
                            <div>
                                <span className={styles.modalEyebrow}>
                                    PEMBERITAHUAN
                                </span>

                                <h2 id="notification-title">
                                    Notifikasi
                                </h2>

                                <p>
                                    Aktivitas terbaru terkait peminjaman
                                    dan evaluasi
                                </p>
                            </div>

                            <button
                                type="button"
                                className={styles.markAllButton}
                                onClick={markAllAsRead}
                                disabled={unreadCount === 0}
                            >
                                Tandai semua dibaca
                            </button>
                        </div>

                        {/* FILTER */}
                        <div className={styles.notificationFilters}>
                            {(
                                [
                                    "Semua",
                                    "Belum dibaca",
                                    "Sudah dibaca",
                                ] as NotificationFilter[]
                            ).map((filter) => (
                                <button
                                    key={filter}
                                    type="button"
                                    className={`${styles.filterButton} ${
                                        activeFilter === filter
                                            ? styles.filterActive
                                            : ""
                                    }`}
                                    onClick={() => setActiveFilter(filter)}
                                    aria-pressed={activeFilter === filter}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>

                        {/* NOTIFICATION LIST */}
                        <div className={styles.modalNotificationList}>
                            {filteredNotifications.length > 0 ? (
                                filteredNotifications.map((notification) => (
                                    <button
                                        key={notification.id}
                                        type="button"
                                        className={styles.modalNotificationItem}
                                        onClick={() =>
                                            markAsRead(notification.id)
                                        }
                                    >
                                        <span className={styles.modalAvatar}>
                                            {notification.message
                                                .charAt(0)
                                                .toUpperCase()}
                                        </span>

                                        <span className={styles.modalNotificationContent}>
                                            <strong>
                                                {notification.message}
                                            </strong>

                                            <span>
                                                {notification.date}
                                            </span>
                                        </span>

                                        {!notification.isRead && (
                                            <span
                                                className={styles.unreadDot}
                                                aria-label="Belum dibaca"
                                            />
                                        )}
                                    </button>
                                ))
                            ) : (
                                <div className={styles.emptyNotifications}>
                                    Tidak ada notifikasi pada kategori ini.
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}
