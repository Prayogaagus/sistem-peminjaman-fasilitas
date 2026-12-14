
"use client";

import { useState } from "react";
import AturKetersediaan from "./AturKetersediaan";

import {
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaPlus,
} from "react-icons/fa6";

import styles from "./jadwal-fasilitas.module.css";

const days = [
  { name: "SEN", date: "1" },
  { name: "SEL", date: "2" },
  { name: "RAB", date: "3" },
  { name: "KAM", date: "4" },
  { name: "JUM", date: "5" },
  { name: "SAB", date: "6" },
  { name: "MIN", date: "7" },
];

type Facility = {
  id: number;
  name: string;
  bookings?: number[];
  maintenance?: boolean;
};

const facilities: Facility[] = [
  { id: 1, name: "Taman Merdeka", bookings: [1] },
  { id: 2, name: "Gor Depati Bahrein", bookings: [2] },
  { id: 3, name: "Taman Sari", maintenance: true },
  { id: 4, name: "Taman Mini" },
  { id: 5, name: "Lapangan Futsal" },
  { id: 6, name: "Lapangan Golf Girimaya", bookings: [3] },
  { id: 7, name: "Taman Wihelmina" },
  // { id: 8, name: "Gor Sahabudin" },
  // { id: 9, name: "Lapangan Tenis", bookings: [4, 6] },
];

export default function JadwalFasilitas() {
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);

  return (
    <main className={styles.page}>
      <div className={styles.pageContent}>
        {/* Header halaman */}
        <header className={styles.pageHeader}>
          <div>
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
        <section className={styles.scheduleSection}>
          <div className={styles.calendarToolbar}>
            <div className={styles.dateNavigation}>
              <span className={styles.navigationIcon}>
                <FaChevronLeft />
              </span>

              <strong>1 Okt - 6 Okt 2026</strong>

              <span className={styles.navigationIcon}>
                <FaChevronRight />
              </span>
            </div>

            <div className={styles.viewSelector}>
              <span>Bulan</span>
              <FaChevronDown />
            </div>
          </div>

          <div className={styles.calendarCard}>
            <div className={styles.tableWrapper}>
              <table className={styles.scheduleTable}>
                <thead>
                  <tr>
                    <th className={styles.facilityHeader}>
                      Fasilitas
                    </th>

                    {days.map((day) => (
                      <th key={day.name}>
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
                          colSpan={7}
                          className={styles.maintenance}
                        >
                          Fasilitas sedang diperbaiki
                        </td>
                      ) : (
                        days.map((day, index) => (
                          <td
                            key={day.name}
                            className={styles.scheduleCell}
                          >
                            {facility.bookings?.includes(index) && (
                              <span className={styles.booking}>
                                07:30 - 09:30
                              </span>
                            )}
                          </td>
                        ))
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legenda */}
            <div className={styles.calendarFooter}>
              <div className={styles.scrollHint}>
                <span></span>
              </div>

              <div className={styles.legend}>
                <div className={styles.legendItem}>
                  <span className={styles.pendingColor}></span>
                  <span>Menunggu Persetujuan</span>
                </div>

                <div className={styles.legendItem}>
                  <span className={styles.availableColor}></span>
                  <span>Tersedia</span>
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
