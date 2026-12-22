
"use client";

import { useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import {
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaSearch,
  FaTimes,
} from "react-icons/fa";

import type { BookingStatus } from "./types";
import styles from "./data-peminjaman.module.css";

const statusFilters = [
  "Semua",
  "Menunggu",
  "Disetujui",
  "Berlangsung",
  "Ditolak",
  "Dibatalkan",
  "Selesai",
] as const;

type StatusFilter = (typeof statusFilters)[number];

const ITEMS_PER_PAGE = 5;

export default function DataPeminjaman({ bookings }: { bookings: import("./types").Booking[] }) {
  const [activeStatus, setActiveStatus] =
    useState<StatusFilter>("Semua");

  const [selectedFacility, setSelectedFacility] =
    useState("Semua Fasilitas");

  const [selectedDate, setSelectedDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Mengambil daftar fasilitas secara otomatis dari data peminjaman.
  const facilities = useMemo(() => {
    const uniqueFacilities = Array.from(
      new Set(bookings.map((booking) => booking.facility))
    );

    return ["Semua Fasilitas", ...uniqueFacilities];
  }, [bookings]);

  // Filter berdasarkan status, fasilitas, tanggal, dan pencarian.
  const filteredBookings = useMemo(() => {
    const search = appliedSearch.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesStatus =
        activeStatus === "Semua" ||
        booking.status === (activeStatus as BookingStatus);

      const matchesFacility =
        selectedFacility === "Semua Fasilitas" ||
        booking.facility === selectedFacility;

      const matchesDate =
        !selectedDate || booking.date === selectedDate;

      const matchesSearch =
        !search ||
        booking.borrower.toLowerCase().includes(search) ||
        booking.id.toLowerCase().includes(search) ||
        booking.facility.toLowerCase().includes(search);

      return (
        matchesStatus &&
        matchesFacility &&
        matchesDate &&
        matchesSearch
      );
    });
  }, [
    bookings,
    activeStatus,
    selectedFacility,
    selectedDate,
    appliedSearch,
  ]);

  // Pagination.
  const totalPages = Math.ceil(
    filteredBookings.length / ITEMS_PER_PAGE
  );

  const currentBookings = filteredBookings.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  function handleStatusChange(status: StatusFilter) {
    setActiveStatus(status);
    setCurrentPage(1);
  }

  function handleFacilityChange(value: string) {
    setSelectedFacility(value);
    setCurrentPage(1);
  }

  function handleDateChange(value: string) {
    setSelectedDate(value);
    setCurrentPage(1);
  }

  // Menjalankan pencarian ketika form dikirim.
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchQuery.trim());
    setCurrentPage(1);
  }

  // Menghapus kata pencarian.
  function handleResetSearch() {
    setSearchQuery("");
    setAppliedSearch("");
    setCurrentPage(1);
    searchInputRef.current?.focus();
  }

  // Format tanggal ke format Indonesia.
  function formatDate(date: string) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));
  }

  // Menentukan warna status.
  function getStatusClass(status: BookingStatus) {
    switch (status) {
      case "Menunggu":
        return styles.statusWaiting;

      case "Disetujui":
        return styles.statusApproved;

      case "Ditolak":
        return styles.statusRejected;

      case "Selesai":
        return styles.statusCompleted;

      default:
        return "";
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.pageContent}>
        <header className={styles.pageHeader}>
          <span className={styles.pageEyebrow}>
            PEMINJAMAN
          </span>

          <h1>Data Peminjaman</h1>

          <p>
            Pantau dan proses seluruh permohonan peminjaman fasilitas
          </p>
        </header>

        {/* Filter status dan tombol riwayat */}
        <div className={styles.filterToolbar}>
          <nav
            className={styles.statusFilters}
            aria-label="Filter status peminjaman"
          >
            {statusFilters.map((status) => (
              <button
                key={status}
                type="button"
                className={`${styles.filterButton} ${
                  activeStatus === status ? styles.activeFilter : ""
                }`}
                onClick={() => handleStatusChange(status)}
                aria-pressed={activeStatus === status}
              >
                {status}
              </button>
            ))}
          </nav>

          <Link
            href="/Admin/DataPeminjaman/Riwayat"
            className={styles.historyButton}
          >
            Riwayat Peminjaman
          </Link>
        </div>

        <section
          className={styles.bookingCard}
          aria-label="Daftar peminjaman"
        >
          <div className={styles.cardHeader}>
            <h2>Daftar Peminjaman</h2>

            <span className={styles.bookingCount}>
              {filteredBookings.length} peminjaman
            </span>
          </div>

          <div className={styles.toolbar}>
            <div className={styles.filterControls}>
              <div className={styles.selectWrapper}>
                <select
                  value={selectedFacility}
                  onChange={(event) =>
                    handleFacilityChange(event.target.value)
                  }
                  aria-label="Filter fasilitas"
                >
                  {facilities.map((facility) => (
                    <option key={facility} value={facility}>
                      {facility}
                    </option>
                  ))}
                </select>

                <FaChevronDown aria-hidden="true" />
              </div>

              <input
                type="date"
                className={styles.dateFilter}
                value={selectedDate}
                onChange={(event) =>
                  handleDateChange(event.target.value)
                }
                aria-label="Filter tanggal peminjaman"
              />

              {selectedDate && (
                <button
                  type="button"
                  className={styles.resetDate}
                  onClick={() => handleDateChange("")}
                >
                  Reset tanggal
                </button>
              )}
            </div>

            <form
              className={styles.searchBox}
              onSubmit={handleSearch}
              role="search"
            >
              <input
                ref={searchInputRef}
                type="search"
                placeholder="Cari peminjaman atau kode"
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                aria-label="Cari peminjam, kode, atau fasilitas"
              />

              {searchQuery && (
                <button
                  type="button"
                  className={styles.clearSearch}
                  onClick={handleResetSearch}
                  aria-label="Hapus pencarian"
                >
                  <FaTimes />
                </button>
              )}

              <button type="submit" aria-label="Cari peminjaman">
                <FaSearch aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.bookingTable}>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Peminjam</th>
                  <th>Fasilitas</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {currentBookings.length > 0 ? (
                  currentBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td className={styles.bookingCode}>
                        {booking.id}
                      </td>

                      <td className={styles.borrowerName}>
                        {booking.borrower}
                      </td>

                      <td>{booking.facility}</td>

                      <td>
                        {formatDate(booking.date)}
                        <span className={styles.bookingTime}>
                          {booking.startTime} - {booking.endTime}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`${styles.statusBadge} ${getStatusClass(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td className={styles.actionCell}>
                        <Link
                          href={`/Admin/DataPeminjaman/${encodeURIComponent(
                            booking.id
                          )}`}
                          className={styles.reviewButton}
                          aria-label={`Tinjau peminjaman ${booking.id}`}
                        >
                          Tinjau
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className={styles.emptyState}>
                      Tidak ada data peminjaman yang ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <footer className={styles.pagination}>
            <span className={styles.paginationInfo}>
              Menampilkan{" "}
              {filteredBookings.length > 0
                ? (currentPage - 1) * ITEMS_PER_PAGE + 1
                : 0}
              {" - "}
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredBookings.length
              )}
              {" dari "}
              {filteredBookings.length} data
            </span>

            <div className={styles.paginationButtons}>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                disabled={currentPage === 1 || totalPages === 0}
                aria-label="Halaman sebelumnya"
              >
                <FaChevronLeft />
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  className={
                    currentPage === page ? styles.activePage : ""
                  }
                  onClick={() => setCurrentPage(page)}
                  aria-label={`Halaman ${page}`}
                  aria-current={
                    currentPage === page ? "page" : undefined
                  }
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                disabled={
                  currentPage === totalPages || totalPages === 0
                }
                aria-label="Halaman berikutnya"
              >
                <FaChevronRight />
              </button>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
