
"use client";

import { useState } from "react";
import Link from "next/link";
import AturKetersediaan from "./AturKetersediaan";

import {
    FaChevronLeft,
    FaChevronRight,
    FaChevronDown,
    FaPlus,
} from "react-icons/fa6";

import styles from "./jadwal-fasilitas.module.css";

const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
];

const calendarYear = 2026;
const DAYS_PER_PERIOD = 7;

type Facility = {
    id: number;
    name: string;
    bookingDates?: number[];
    maintenance?: boolean;
};

const facilities: Facility[] = [
    { id: 1, name: "Taman Merdeka", bookingDates: [2] },
    { id: 2, name: "Gor Depati Bahrein", bookingDates: [3] },
    { id: 3, name: "Taman Sari", maintenance: true },
    { id: 4, name: "Taman Mini" },
    { id: 5, name: "Lapangan Futsal" },
    { id: 6, name: "Lapangan Golf Girimaya", bookingDates: [4] },
    { id: 7, name: "Taman Wilhelmina" },
    { id: 8, name: "Gor Sahabudin" },
    { id: 9, name: "Lapangan Tenis", bookingDates: [6, 7] },
];

export default function JadwalFasilitas() {
    const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(9);
    const [startDay, setStartDay] = useState(1);

    // Menghitung jumlah hari pada bulan yang dipilih.
    const daysInMonth = new Date(
        calendarYear,
        selectedMonth + 1,
        0
    ).getDate();

    // Menghitung jumlah tanggal yang ditampilkan.
    const visibleDays = Math.min(
        DAYS_PER_PERIOD,
        daysInMonth - startDay + 1
    );

    // Membuat daftar tanggal kalender.
    const days = Array.from(
        { length: visibleDays },
        (_, index) => {
            const currentDate = new Date(
                calendarYear,
                selectedMonth,
                startDay + index
            );

            return {
                key: `${selectedMonth}-${startDay + index}`,
                name: new Intl.DateTimeFormat("id-ID", {
                    weekday: "short",
                })
                    .format(currentDate)
                    .toUpperCase(),
                date: startDay + index,
            };
        }
    );

    // Format tanggal pada toolbar kalender.
    const dateFormatter = new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
    });

    const firstDate = new Date(
        calendarYear,
        selectedMonth,
        startDay
    );

    const lastDate = new Date(
        calendarYear,
        selectedMonth,
        startDay + visibleDays - 1
    );

    const dateRange = `${dateFormatter.format(firstDate)} - ${dateFormatter.format(lastDate)} ${calendarYear}`;

    // Periode sebelumnya.
    function handlePreviousWeek() {
        setStartDay((current) =>
            Math.max(1, current - DAYS_PER_PERIOD)
        );
    }

    // Periode berikutnya.
    function handleNextWeek() {
        setStartDay((current) => {
            const nextStart = current + DAYS_PER_PERIOD;

            return nextStart <= daysInMonth
                ? nextStart
                : current;
        });
    }

    // Mengganti bulan dan mengembalikan kalender ke tanggal 1.
    function handleMonthChange(month: number) {
        if (month < 0 || month > 11) return;

        setSelectedMonth(month);
        setStartDay(1);
    }

    // Menentukan apakah masih ada periode berikutnya.
    const hasNextPeriod =
        startDay + visibleDays <= daysInMonth;

    return (
        <main className={styles.page}>
            <div className={styles.pageContent}>
                {/* Header halaman */}
                <header className={styles.pageHeader}>
                    <div className={styles.headerText}>
                        <span className={styles.pageEyebrow}>
                            KETERSEDIAAN
                        </span>

                        <h1>Jadwal Fasilitas</h1>

                        <p>
                            Pantau pemakaian dan atur ketersediaan fasilitas
                        </p>
                    </div>

                    <button
                        type="button"
                        className={styles.availabilityButton}
                        onClick={() => setIsAvailabilityOpen(true)}
                    >
                        <FaPlus />
                        <span>Atur Ketersediaan</span>
                    </button>
                </header>

                {/* Kalender jadwal */}
                <section
                    className={styles.scheduleSection}
                    aria-label="Kalender jadwal fasilitas"
                >
                    {/* Toolbar kalender */}
                    <div className={styles.calendarToolbar}>
                        <div className={styles.dateNavigation}>
                            <button
                                type="button"
                                className={styles.navigationIcon}
                                onClick={handlePreviousWeek}
                                disabled={startDay === 1}
                                aria-label="Periode sebelumnya"
                            >
                                <FaChevronLeft />
                            </button>

                            <strong>{dateRange}</strong>

                            <button
                                type="button"
                                className={styles.navigationIcon}
                                onClick={handleNextWeek}
                                disabled={!hasNextPeriod}
                                aria-label="Periode berikutnya"
                            >
                                <FaChevronRight />
                            </button>
                        </div>

                        {/* Dropdown bulan */}
                        <div className={styles.viewSelector}>
                            <select
                                value={selectedMonth}
                                onChange={(event) =>
                                    handleMonthChange(
                                        Number(event.target.value)
                                    )
                                }
                                aria-label="Pilih bulan"
                            >
                                {months.map((month, index) => (
                                    <option key={month} value={index}>
                                        {month}
                                    </option>
                                ))}
                            </select>

                            <FaChevronDown />
                        </div>
                    </div>

                    {/* Tabel kalender */}
                    <div className={styles.calendarCard}>
                        <div className={styles.tableWrapper}>
                            <table className={styles.scheduleTable}>
                                <thead>
                                    <tr>
                                        <th className={styles.facilityHeader}>
                                            FASILITAS
                                        </th>

                                        {days.map((day) => (
                                            <th key={day.key}>
                                                <span className={styles.dayName}>
                                                    {day.name}
                                                </span>

                                                <strong className={styles.dayDate}>
                                                    {day.date}
                                                </strong>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {facilities.map((facility) => (
                                        <tr key={facility.id}>
                                            <td className={styles.facilityName}>
                                                {facility.name}
                                            </td>

                                            {facility.maintenance ? (
                                                <td
                                                    colSpan={days.length}
                                                    className={styles.maintenance}
                                                >
                                                    Fasilitas sedang diperbaiki
                                                </td>
                                            ) : (
                                                days.map((day) => (
                                                    <td
                                                        key={day.key}
                                                        className={styles.scheduleCell}
                                                    >
                                                        {facility.bookingDates?.includes(
                                                            day.date
                                                        ) && (
                                                            <Link
                                                                href="/Admin/JadwalFasilitas/DetailJadwal"
                                                                className={styles.booking}
                                                                aria-label={`Lihat detail jadwal ${facility.name}, ${day.date} ${months[selectedMonth]} ${calendarYear}`}
                                                            >
                                                                07:30 - 09:30
                                                            </Link>
                                                        )}
                                                    </td>
                                                ))
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Legenda kalender */}
                        <div className={styles.calendarFooter}>
                            <div className={styles.legend}>
                                <div className={styles.legendItem}>
                                    <span className={styles.pendingColor} />
                                    <span>Menunggu persetujuan</span>
                                </div>

                                <div className={styles.legendItem}>
                                    <span className={styles.availableColor} />
                                    <span>Tersedia</span>
                                </div>

                                <div className={styles.legendItem}>
                                    <span className={styles.maintenanceColor} />
                                    <span>Sedang diperbaiki</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Popup Atur Ketersediaan */}
            {isAvailabilityOpen && (
                <AturKetersediaan
                    onClose={() => setIsAvailabilityOpen(false)}
                />
            )}
        </main>
    );
}
