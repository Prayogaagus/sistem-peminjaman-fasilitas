
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FaArrowLeft,
  FaChevronLeft,
  FaChevronRight,
  FaImage,
} from "react-icons/fa";

import { initialBookings } from "../data";
import {
  initialBookingHistory,
  type HistoryStatus,
} from "./data";

import styles from "./riwayat-peminjaman.module.css";

const statusFilters = [
  "Semua",
  "Selesai",
  "Berlangsung",
  "Dibatalkan",
  "Ditolak",
] as const;

type StatusFilter = (typeof statusFilters)[number];

const ITEMS_PER_PAGE = 5;

export default function RiwayatPeminjaman() {
  const [activeStatus, setActiveStatus] =
    useState<StatusFilter>("Semua");

  const [currentPage, setCurrentPage] = useState(1);

  const filteredHistory = useMemo(() => {
    return initialBookingHistory.filter((booking) => {
      return (
        activeStatus === "Semua" ||
        booking.status === (activeStatus as HistoryStatus)
      );
    });
  }, [activeStatus]);

  const totalPages = Math.ceil(
    filteredHistory.length / ITEMS_PER_PAGE
  );

  const currentHistory = filteredHistory.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));
  }

  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function getStatusClass(status: HistoryStatus) {
    switch (status) {
      case "Berlangsung":
        return styles.statusOngoing;

      case "Selesai":
        return styles.statusCompleted;

      case "Dibatalkan":
        return styles.statusCancelled;

      case "Ditolak":
        return styles.statusRejected;

      default:
        return "";
    }
  }

  function handleStatusChange(status: StatusFilter) {
    setActiveStatus(status);
    setCurrentPage(1);
  }

  return (
    <main className={styles.page}>
      <div className={styles.pageContent}>
        <Link
          href="/Admin/DataPeminjaman"
          className={styles.backButton}
        >
          <FaArrowLeft />
          Kembali ke Data Peminjaman
        </Link>

        <header className={styles.pageHeader}>
          <span className={styles.pageEyebrow}>
            PEMINJAMAN
          </span>

          <h1>Riwayat Peminjaman</h1>

          <p>
            Daftar peminjaman fasilitas yang telah diajukan
            sebelumnya.
          </p>
        </header>

        <nav
          className={styles.statusFilters}
          aria-label="Filter riwayat peminjaman"
        >
          {statusFilters.map((status) => (
            <button
              key={status}
              type="button"
              className={`${styles.filterButton} ${
                activeStatus === status
                  ? styles.activeFilter
                  : ""
              }`}
              onClick={() => handleStatusChange(status)}
              aria-pressed={activeStatus === status}
            >
              {status}
            </button>
          ))}
        </nav>

        <section className={styles.historyCard}>
          <header className={styles.cardHeader}>
            <h2>Daftar Riwayat</h2>

            <span className={styles.historyCount}>
              {filteredHistory.length} peminjaman
            </span>
          </header>

          <div className={styles.historyList}>
            {currentHistory.length > 0 ? (
              currentHistory.map((history) => {
                const booking = initialBookings.find(
                  (item) => item.id === history.id
                );

                if (!booking) return null;

                return (
                  <article
                    key={history.id}
                    className={styles.historyItem}
                  >
                    <div className={styles.facilityImage}>
                      {history.facilityImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={history.facilityImage}
                          alt={booking.facility}
                        />
                      ) : (
                        <div className={styles.imagePlaceholder}>
                          <FaImage />
                          <span>Foto</span>
                        </div>
                      )}
                    </div>

                    <div className={styles.bookingInformation}>
                      <h3>{booking.facility}</h3>

                      <p>
                        {formatDate(booking.date)}
                        {" · "}
                        {history.activityName}
                        {" · "}
                        {history.institution}
                        {" · "}
                        {history.participantCount} peserta
                      </p>

                      <span className={styles.bookingCode}>
                        {booking.id}
                      </span>
                    </div>

                    <div className={styles.bookingSummary}>
                      <span
                        className={`${styles.statusBadge} ${getStatusClass(
                          history.status
                        )}`}
                      >
                        {history.status}
                      </span>

                      <strong>
                        {formatCurrency(history.totalCost)}
                      </strong>
                    </div>

                    <div className={styles.actionArea}>
                      <Link
                        href={`/Admin/DataPeminjaman/${encodeURIComponent(
                          booking.id
                        )}`}
                        className={styles.detailButton}
                      >
                        Lihat Detail
                      </Link>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className={styles.emptyState}>
                <FaImage />
                <h3>Riwayat tidak ditemukan</h3>
                <p>
                  Belum ada riwayat dengan status tersebut.
                </p>
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <footer className={styles.pagination}>
              <span>
                Menampilkan{" "}
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                {" - "}
                {Math.min(
                  currentPage * ITEMS_PER_PAGE,
                  filteredHistory.length
                )}
                {" dari "}
                {filteredHistory.length} data
              </span>

              <div className={styles.paginationButtons}>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.max(1, page - 1)
                    )
                  }
                  disabled={currentPage === 1}
                  aria-label="Halaman sebelumnya"
                >
                  <FaChevronLeft />
                </button>

                <span>
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  disabled={currentPage === totalPages}
                  aria-label="Halaman berikutnya"
                >
                  <FaChevronRight />
                </button>
              </div>
            </footer>
          )}
        </section>
      </div>
    </main>
  );
}
