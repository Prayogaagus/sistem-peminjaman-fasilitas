
"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { MouseEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import {
    FaXmark,
    FaCalendarDays,
    FaCircle,
} from "react-icons/fa6";

import styles from "./detail-jadwal.module.css";

const subscribe = () => () => {};
export default function DetailJadwal({ schedule }: {
    schedule: { facility: string; date: string; shortDate: string; time: string; duration: string; image: string | null };
}) {
    const mounted = useSyncExternalStore(subscribe, () => true, () => false);
    const router = useRouter();


    // Mengunci scroll halaman belakang selama modal terbuka
    useEffect(() => {
        const previousBodyOverflow = document.body.style.overflow;
        const previousHtmlOverflow = document.documentElement.style.overflow;

        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                router.push("/Admin/JadwalFasilitas");
            }
        }

        window.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousBodyOverflow;
            document.documentElement.style.overflow = previousHtmlOverflow;

            window.removeEventListener("keydown", handleEscape);
        };
    }, [router]);

    // Menutup modal ketika area luar diklik
    function handleOverlayClick() {
        router.push("/Admin/JadwalFasilitas");
    }

    // Mencegah klik di dalam kartu menutup modal
    function handleCardClick(event: MouseEvent<HTMLElement>) {
        event.stopPropagation();
    }

    if (!mounted) return null;

    return createPortal(
        <main
            className={styles.page}
            onClick={handleOverlayClick}
        >
            <div className={styles.pageContent}>

                {/* Breadcrumb */}
                <div className={styles.breadcrumb}>
                    Detail Jadwal Fasilitas
                </div>

                {/* Panel Detail */}
                <section
                    className={styles.detailCard}
                    onClick={handleCardClick}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="detail-jadwal-title"
                >

                    {/* Header */}
                    <header className={styles.header}>
                        <div>
                            <h1 id="detail-jadwal-title">
                                Detail Jadwal
                            </h1>

                            <p>
                                Informasi jadwal fasilitas terpilih
                            </p>
                        </div>

                        <Link
                            href="/Admin/JadwalFasilitas"
                            className={styles.closeButton}
                            aria-label="Tutup detail jadwal"
                        >
                            <FaXmark />
                        </Link>
                    </header>

                    {/* Ringkasan Fasilitas */}
                    <section className={styles.summaryCard}>
                        <h2>{schedule.facility}</h2>

                        <div className={styles.summaryInfo}>
                            <div className={styles.summaryItem}>
                                <span className={styles.summaryLabel}>
                                    Tanggal
                                </span>

                                <div className={styles.summaryValue}>
                                    <FaCalendarDays />
                                    <span>{schedule.shortDate}</span>
                                </div>
                            </div>

                            <div className={styles.summaryItem}>
                                <span className={styles.summaryLabel}>
                                    Jam
                                </span>

                                <div className={styles.summaryValue}>
                                    <FaCircle />
                                    <span>{schedule.time}</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Informasi Detail */}
                    <section className={styles.information}>
                        <h3>Detail Jadwal</h3>

                        <div className={styles.informationRow}>
                            <span>Fasilitas</span>
                            <strong>{schedule.facility}</strong>
                        </div>

                        <div className={styles.informationRow}>
                            <span>Tanggal</span>
                            <strong>{schedule.date}</strong>
                        </div>

                        <div className={styles.informationRow}>
                            <span>Waktu Penggunaan</span>
                            <strong>{schedule.time} WIB</strong>
                        </div>

                        <div className={styles.informationRow}>
                            <span>Durasi</span>
                            <strong>{schedule.duration}</strong>
                        </div>
                    </section>

                    {/* Foto Fasilitas */}
                    <div className={styles.imageWrapper}>
                        {schedule.image && <Image
                            src={schedule.image}
                            alt={`Foto ${schedule.facility}`}
                            width={700}
                            height={600}
                            className={styles.facilityImage}
                        />}
                    </div>

                    {/* Tombol Kembali */}
                    <Link
                        href="/Admin/JadwalFasilitas"
                        className={styles.backButton}
                    >
                        Kembali ke Kalender
                    </Link>

                </section>
            </div>
        </main>,
        document.body
    );
}
