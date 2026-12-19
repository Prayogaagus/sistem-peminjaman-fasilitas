
"use client";

import { useMemo, useState } from "react";
import {
  FaChevronDown,
  FaStar,
  FaRegStar,
  FaUser,
} from "react-icons/fa";

import { initialReviews } from "./data";
import type { Review } from "./types";

import styles from "./evaluasi-peminjaman.module.css";
import { useRouter } from "next/navigation";
import { FaComments } from "react-icons/fa6";

const statusFilters = [
  { label: "Semua", value: "all" },
  { label: "Belum ditanggapi", value: "pending" },
  { label: "Sudah ditanggapi", value: "replied" },
] as const;

type StatusFilter = (typeof statusFilters)[number]["value"];

const facilities = [
  "Semua Fasilitas",
  "Lapangan Futsal",
  "Aula Pertemuan",
  "Lapangan Basket",
  "Taman Merdeka",
];

const quickReplies = [
  "Terima kasih atas masukannya",
  "Akan segera kami tindak lanjuti",
];

export default function EvaluasiPeminjaman() {
  const router = useRouter();

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [selectedFacility, setSelectedFacility] =
    useState("Semua Fasilitas");
  const [activeFilter, setActiveFilter] =
    useState<StatusFilter>("pending");
  const [selectedReviewId, setSelectedReviewId] =
    useState<number | null>(1);
  const [replyText, setReplyText] = useState("");

  // Filter evaluasi berdasarkan fasilitas.
  const facilityReviews = useMemo(() => {
    return reviews.filter(
      (review) =>
        selectedFacility === "Semua Fasilitas" ||
        review.facility === selectedFacility
    );
  }, [reviews, selectedFacility]);

  // Menghitung statistik berdasarkan fasilitas yang dipilih.
  const totalReviews = facilityReviews.length;

  const pendingReviews = facilityReviews.filter(
    (review) => review.status === "pending"
  ).length;

  const averageRating =
    totalReviews > 0
      ? (
          facilityReviews.reduce(
            (total, review) => total + review.rating,
            0
          ) / totalReviews
        ).toFixed(1)
      : "0.0";

  // Filter daftar evaluasi berdasarkan status.
  const filteredReviews = useMemo(() => {
    if (activeFilter === "pending") {
      return facilityReviews.filter(
        (review) => review.status === "pending"
      );
    }

    if (activeFilter === "replied") {
      return facilityReviews.filter(
        (review) => review.status === "replied"
      );
    }

    return facilityReviews;
  }, [facilityReviews, activeFilter]);

  // Evaluasi yang sedang dipilih.
  const selectedReview =
    filteredReviews.find(
      (review) => review.id === selectedReviewId
    ) ??
    filteredReviews[0] ??
    null;

  // Format tanggal evaluasi.
  function formatDate(date: string) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));
  }

  // Mengambil inisial nama peminjam.
  function getInitial(name: string) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");
  }

  // Menampilkan bintang rating.
  function renderStars(rating: number) {
    return (
      <div
        className={styles.stars}
        aria-label={`Rating ${rating} dari 5`}
      >
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index}>
            {index < rating ? (
              <FaStar className={styles.filledStar} />
            ) : (
              <FaRegStar className={styles.emptyStar} />
            )}
          </span>
        ))}
      </div>
    );
  }

  // Memilih evaluasi untuk ditanggapi.
  function handleSelectReview(review: Review) {
    setSelectedReviewId(review.id);
    setReplyText(review.reply);
  }

  // Mengubah filter status dan memilih evaluasi pertama yang sesuai.
  function handleFilterChange(filter: StatusFilter) {
    setActiveFilter(filter);

    const nextReviews =
      filter === "pending"
        ? facilityReviews.filter(
            (review) => review.status === "pending"
          )
        : filter === "replied"
          ? facilityReviews.filter(
              (review) => review.status === "replied"
            )
          : facilityReviews;

    const firstReview = nextReviews[0] ?? null;

    setSelectedReviewId(firstReview?.id ?? null);
    setReplyText(firstReview?.reply ?? "");
  }

  // Mengubah fasilitas dan memperbarui evaluasi terpilih.
  function handleFacilityChange(facility: string) {
    const nextFacilityReviews = reviews.filter(
      (review) =>
        facility === "Semua Fasilitas" ||
        review.facility === facility
    );

    const nextReviews =
      activeFilter === "pending"
        ? nextFacilityReviews.filter(
            (review) => review.status === "pending"
          )
        : activeFilter === "replied"
          ? nextFacilityReviews.filter(
              (review) => review.status === "replied"
            )
          : nextFacilityReviews;

    const firstReview = nextReviews[0] ?? null;

    setSelectedFacility(facility);
    setSelectedReviewId(firstReview?.id ?? null);
    setReplyText(firstReview?.reply ?? "");
  }

  // Memasukkan balasan cepat ke textarea.
  function handleQuickReply(reply: string) {
    setReplyText(reply);
  }

  // Mengirim atau memperbarui tanggapan Admin.
  function handleSubmitReply() {
    if (!selectedReview || !replyText.trim()) {
      return;
    }

    setReviews((currentReviews) =>
      currentReviews.map((review) =>
        review.id === selectedReview.id
          ? {
              ...review,
              reply: replyText.trim(),
              status: "replied",
            }
          : review
      )
    );

    // Reset pilihan agar daftar menyesuaikan status terbaru.
    setSelectedReviewId(null);
    setReplyText("");
  }

  // Mengembalikan isi textarea ke balasan sebelumnya.
  function handleCancelReply() {
    setReplyText(selectedReview?.reply ?? "");
  }

  return (
    <main className={styles.page}>
      <div className={styles.pageContent}>
        {/* Header halaman */}
        <header className={styles.pageHeader}>
          <div className={styles.headerText}>
            <span className={styles.eyebrow}>
              ULASAN PENYEWA
            </span>

            <h1>Evaluasi Peminjaman</h1>

            <p>
              Lihat dan tanggapi evaluasi dari penyewa.
            </p>
          </div>

          <div className={styles.facilitySelect}>
            <select
              value={selectedFacility}
              onChange={(event) =>
                handleFacilityChange(event.target.value)
              }
              aria-label="Filter berdasarkan fasilitas"
            >
              {facilities.map((facility) => (
                <option key={facility} value={facility}>
                  {facility}
                </option>
              ))}
            </select>

            <FaChevronDown aria-hidden="true" />
          </div>

          {/* Tombol navigasi ke halaman Chat */}
          <button
            type="button"
            className={styles.chatButton}
            onClick={() =>
              router.push("/Admin/EvaluasiPeminjaman/Chat")
            }
          >
            <FaComments />
            Chat
          </button>
        </header>

        {/* Statistik evaluasi */}
        <section
          className={styles.statistics}
          aria-label="Statistik evaluasi"
        >
          <article className={`${styles.statCard} ${styles.ratingCard}`}>
            <h3>Rata-rata Rating</h3>

            <div className={styles.ratingValue}>
              <strong>{averageRating}</strong>
            </div>

            <div className={styles.ratingDescription}>
              <span>dari 5</span>
              {renderStars(Math.round(Number(averageRating)))}
            </div>
          </article>

          <article className={styles.statCard}>
            <h3>Total Evaluasi</h3>

            <strong className={styles.statNumber}>
              {totalReviews}
            </strong>

            <p>Seluruh evaluasi fasilitas</p>
          </article>

          <article className={styles.statCard}>
            <h3>Belum ditanggapi</h3>

            <strong className={styles.statNumber}>
              {pendingReviews}
            </strong>

            <p>Perlu balasan Admin</p>
          </article>
        </section>

        {/* Filter status evaluasi */}
        <nav
          className={styles.statusFilters}
          aria-label="Filter status evaluasi"
        >
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`${styles.filterButton} ${
                activeFilter === filter.value
                  ? styles.activeFilter
                  : ""
              }`}
              onClick={() => handleFilterChange(filter.value)}
              aria-pressed={activeFilter === filter.value}
            >
              {filter.label}
            </button>
          ))}
        </nav>

        {/* Daftar evaluasi dan panel tanggapan */}
        <section className={styles.evaluationContainer}>
          {/* Daftar evaluasi */}
          <div className={styles.reviewList}>
            {filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <article
                  key={review.id}
                  className={`${styles.reviewCard} ${
                    selectedReview?.id === review.id
                      ? styles.selectedReview
                      : ""
                  }`}
                >
                  <div className={styles.reviewHeader}>
                    <div className={styles.borrowerInfo}>
                      <div className={styles.avatar}>
                        {getInitial(review.borrower)}
                      </div>

                      <div className={styles.borrowerDetails}>
                        <h3>{review.borrower}</h3>
                        <p>
                          {review.bookingCode} · {review.facility}
                        </p>
                      </div>
                    </div>

                    <div className={styles.ratingBadge}>
                      <FaStar aria-hidden="true" />
                      <span>{review.rating}/5</span>
                    </div>
                  </div>

                  <div className={styles.reviewBody}>
                    <p>{review.comment}</p>
                    <time dateTime={review.date}>
                      {formatDate(review.date)}
                    </time>
                  </div>

                  <div className={styles.reviewFooter}>
                    {review.status === "replied" && (
                      <span className={styles.repliedLabel}>
                        Sudah ditanggapi
                      </span>
                    )}

                    <button
                      type="button"
                      className={styles.respondButton}
                      onClick={() => handleSelectReview(review)}
                      aria-label={`Tanggapi evaluasi dari ${review.borrower}`}
                    >
                      Tanggapi
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className={styles.emptyState}>
                Belum ada evaluasi pada kategori ini.
              </div>
            )}
          </div>

          {/* Panel tanggapan */}
          <aside className={styles.replyPanel}>
            <div className={styles.replyHeader}>
              <h3>Tanggapi Evaluasi</h3>
              <p>Balasan akan terlihat oleh peminjam.</p>
            </div>

            {selectedReview ? (
              <>
                {/* Ringkasan evaluasi terpilih */}
                <div className={styles.selectedReviewCard}>
                  <div className={styles.selectedBorrower}>
                    <div className={styles.smallAvatar}>
                      {getInitial(selectedReview.borrower)}
                    </div>

                    <div className={styles.selectedBorrowerDetails}>
                      <strong>{selectedReview.borrower}</strong>
                      <p>
                        {selectedReview.bookingCode} ·{" "}
                        {selectedReview.facility}
                      </p>
                    </div>
                  </div>

                  <div className={styles.selectedRating}>
                    <FaStar aria-hidden="true" />
                    <strong>{selectedReview.rating}/5</strong>
                  </div>

                  <p className={styles.selectedComment}>
                    {selectedReview.comment}
                  </p>

                  <time dateTime={selectedReview.date}>
                    {formatDate(selectedReview.date)}
                  </time>
                </div>

                {/* Balasan cepat */}
                <div className={styles.quickReplySection}>
                  <label>Balasan cepat</label>

                  <div className={styles.quickReplies}>
                    {quickReplies.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => handleQuickReply(reply)}
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Form tanggapan Admin */}
                <div className={styles.adminReplySection}>
                  <label htmlFor="adminReply">
                    Tanggapan Admin
                  </label>

                  <textarea
                    id="adminReply"
                    placeholder="Tulis tanggapan Anda..."
                    value={replyText}
                    onChange={(event) =>
                      setReplyText(event.target.value)
                    }
                    rows={5}
                  />
                </div>

                {/* Tombol aksi */}
                <div className={styles.replyActions}>
                  <button
                    type="button"
                    className={styles.sendButton}
                    onClick={handleSubmitReply}
                    disabled={!replyText.trim()}
                  >
                    {selectedReview.status === "replied"
                      ? "Perbarui Tanggapan"
                      : "Kirim Tanggapan"}
                  </button>

                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={handleCancelReply}
                  >
                    Batal
                  </button>
                </div>
              </>
            ) : (
              <div className={styles.noSelection}>
                Pilih evaluasi untuk melihat detail dan memberikan
                tanggapan.
              </div>
            )}
          </aside>
        </section>
      </div>
    </main>
  );
}
