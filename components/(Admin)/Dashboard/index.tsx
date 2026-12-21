
"use client";

import { useState } from "react";
import { FaMagnifyingGlass } from "react-icons/fa6";

import StatisticsCards from "./StatisticsCard";
import RecentBookings from "./RecentBookings";
import TodaySchedule from "./Schedule";
import RecentReviews from "./Reviews";
import AddFacilityModal from "./TambahFasilitas";

import styles from "./dashboard.module.css";

import type { dashboardAdmin } from "@/lib/data/admin/peminjaman";
import type { FacilityOptions } from "../KelolaFasilitas/types";

export default function Dashboard({ data, options }: { data: Awaited<ReturnType<typeof dashboardAdmin>>; options: FacilityOptions }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dateLabel = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(data.today));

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
      <StatisticsCards stats={data.stats} />

      {/* MAIN CONTENT */}
      <div className={styles.dashboardContent}>
        <div className={styles.bookingsSection}>
          <RecentBookings bookings={data.bookings} searchQuery={searchQuery} />
        </div>

        <div className={styles.dashboardSidebar}>
          <TodaySchedule schedules={data.schedules} />
          <RecentReviews reviews={data.reviews} />
        </div>
      </div>

      {/* ADD FACILITY MODAL */}
      {isModalOpen && (
        <AddFacilityModal options={options}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </main>
  );
}
