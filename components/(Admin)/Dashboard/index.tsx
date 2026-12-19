
"use client";

import { useEffect, useState } from "react";
import { FaMagnifyingGlass } from "react-icons/fa6";

import StatisticsCards from "./StatisticsCard";
import RecentBookings from "./RecentBookings";
import TodaySchedule from "./Schedule";
import RecentReviews from "./Reviews";
import AddFacilityModal from "./TambahFasilitas";

import styles from "./dashboard.module.css";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dateLabel, setDateLabel] = useState("");

  // Menampilkan tanggal saat ini
  useEffect(() => {
    const today = new Date();

    const formattedDate = new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(today);

    setDateLabel(formattedDate);
  }, []);

  return (
    <main className={styles.dashboard}>
      {/* DASHBOARD HEADER */}
      <section className={styles.dashboardHeader}>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>
            RINGKASAN ADMIN
          </span>

          <h1 className={styles.headerTitle}>
            Dashboard
          </h1>

          <p className={styles.headerDescription}>
            Ringkasan aktivitas peminjaman fasilitas
            {dateLabel && ` · ${dateLabel}`}
          </p>
        </div>

        <div className={styles.headerActions}>
          {/* SEARCH */}
          <div className={styles.searchBox}>
            <FaMagnifyingGlass
              className={styles.searchIcon}
              aria-hidden="true"
            />

            <input
              type="search"
              placeholder="Cari peminjam atau fasilitas"
              aria-label="Cari peminjam atau fasilitas"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              className={styles.searchInput}
            />
          </div>

          {/* ADD FACILITY */}
          <button
            type="button"
            className={styles.addButton}
            onClick={() => setIsModalOpen(true)}
          >
            <span aria-hidden="true">+</span>
            Tambah Fasilitas
          </button>
        </div>
      </section>

      {/* STATISTICS */}
      <StatisticsCards />

      {/* MAIN CONTENT */}
      <div className={styles.dashboardContent}>
        <div className={styles.bookingsSection}>
          <RecentBookings searchQuery={searchQuery} />
        </div>

        <div className={styles.dashboardSidebar}>
          <TodaySchedule />
          <RecentReviews />
        </div>
      </div>

      {/* ADD FACILITY MODAL */}
      {isModalOpen && (
        <AddFacilityModal
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </main>
  );
}
