
"use client";

import { useState } from "react";
import type { Facility } from "./types";

import { hapusFasilitasAdmin } from "@/app/(Dashboard)/Admin/actions";
import type { fasilitasAdmin } from "@/lib/data/admin/fasilitas";

import styles from "./kelola-fasilitas.module.css";
import AddFacilityModal from "../Dashboard/TambahFasilitas";

import {
    FaPenToSquare,
    FaTrashCan,
    FaMagnifyingGlass,
} from "react-icons/fa6";

type ConfirmAction =
    | { type: "delete"; facility: Facility }
    | null;

const ITEMS_PER_PAGE = 5;

const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);

export default function KelolaFasilitas({ facilities, options }: Awaited<ReturnType<typeof fasilitasAdmin>>) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("Semua Status");
    const [page, setCurrentPage] = useState(1);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [confirmAction, setConfirmAction] =
        useState<ConfirmAction>(null);
    const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

    // Pencarian dan filter fasilitas.
    const filteredFacilities = facilities.filter((facility) => {
        const keyword = searchTerm.trim().toLowerCase();

        const matchesSearch =
            facility.name.toLowerCase().includes(keyword) ||
            facility.location.toLowerCase().includes(keyword);

        const matchesStatus =
            statusFilter === "Semua Status" ||
            facility.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Pagination.
    const totalPages = Math.ceil(
        filteredFacilities.length / ITEMS_PER_PAGE,
    );

    const currentPage = Math.max(1, Math.min(totalPages, page));
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    const currentFacilities = filteredFacilities.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE,
    );


    // Membuka popup edit fasilitas.
    function handleEdit(facility: Facility) {
        setSelectedId(facility.id);
    }

    // Membatalkan form edit.
    function handleCancel() {
        setSelectedId(null);
    }

    // Membuka popup konfirmasi hapus.
    function handleDelete(facility: Facility) {
        setConfirmAction({
            type: "delete",
            facility,
        });
    }

    // Menjalankan tindakan setelah konfirmasi.
    async function handleConfirmAction() {
        if (!confirmAction || saving) return;

        // Konfirmasi hapus.
        if (confirmAction.type === "delete") {
            const facilityId = confirmAction.facility.id;

            setSaving(true);
            try {
                const result = await hapusFasilitasAdmin(Number(facilityId));
                setNotice({ type: result.ok ? "success" : "error", message: result.message });
                if (!result.ok) return;
            } finally {
                setSaving(false);
            }

            if (selectedId === facilityId) {
                handleCancel();
            }
        }

        setConfirmAction(null);
    }

    const selectedFacility = facilities.find(row => row.id === selectedId);

    return (
        <main className={styles.container}>
            {/* Header halaman */}
            <header className={styles.header}>
                <div className={styles.pageTitle}>
                    <p>
                        Kelola informasi, harga, dan ketersediaan fasilitas.
                    </p>
                </div>

                <div className={styles.headerActions}>
                    {/* Pencarian fasilitas */}
                    <div className={styles.searchBox}>
                        <input
                            type="search"
                            placeholder="Cari nama fasilitas atau lokasi..."
                            value={searchTerm}
                            onChange={(event) => {
                                setSearchTerm(event.target.value);
                                setCurrentPage(1);
                            }}
                            aria-label="Cari nama fasilitas atau lokasi"
                        />

                        <button
                            type="button"
                            aria-label="Cari fasilitas"
                            onClick={() => setCurrentPage(1)}
                        >
                            <FaMagnifyingGlass />
                        </button>
                    </div>

                    {/* Tombol tambah fasilitas */}
                    <button
                        type="button"
                        className={styles.addButton}
                        onClick={() => setIsModalOpen(true)}
                    >
                        <span>+</span>
                        Tambah Fasilitas
                    </button>
                </div>
            </header>

            {/* Konten utama */}
            <section className={styles.content}>
                {/* Tabel fasilitas */}
                <div className={styles.tableCard}>
                    <div className={styles.filterContainer}>
                        <h2 className={styles.tableHeading}>Daftar Fasilitas</h2>
                        <select
                            value={statusFilter}
                            onChange={(event) => {
                                setStatusFilter(event.target.value);
                                setCurrentPage(1);
                            }}
                            aria-label="Filter status fasilitas"
                        >
                            <option value="Semua Status">
                                Semua Status
                            </option>
                            <option value="Aktif">Aktif</option>
                            <option value="Non-Aktif">Tidak Aktif</option>
                        </select>
                    </div>

                    <div className={styles.tableWrapper}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Fasilitas</th>
                                    <th>Kapasitas</th>
                                    <th>Harga / Jam</th>
                                    <th>Lokasi</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {currentFacilities.length > 0 ? (
                                    currentFacilities.map((facility) => (
                                        <tr key={facility.id}>
                                            <td>{facility.name}</td>
                                            <td>{facility.capacity} Orang</td>
                                            <td>
                                                {formatRupiah(
                                                    facility.pricePerHour,
                                                )}
                                            </td>
                                            <td>{facility.location}</td>

                                            <td>
                                                <span
                                                    className={
                                                        facility.status === "Aktif"
                                                            ? styles.activeStatus
                                                            : styles.inactiveStatus
                                                    }
                                                >
                                                    {facility.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className={styles.actionButtons}>
                                                    <button
                                                        type="button"
                                                        className={styles.editButton}
                                                        onClick={() =>
                                                            handleEdit(facility)
                                                        }
                                                        title="Edit fasilitas"
                                                        aria-label={`Edit ${facility.name}`}
                                                    >
                                                        <FaPenToSquare />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={styles.deleteButton}
                                                        onClick={() =>
                                                            handleDelete(facility)
                                                        }
                                                        title="Hapus fasilitas"
                                                        aria-label={`Hapus ${facility.name}`}
                                                    >
                                                        <FaTrashCan />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className={styles.emptyState}
                                        >
                                            Fasilitas tidak ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer dan pagination */}
                    <div className={styles.tableFooter}>
                        <p>
                            Menampilkan{" "}
                            {filteredFacilities.length === 0
                                ? 0
                                : startIndex + 1}
                            {" - "}
                            {Math.min(
                                startIndex + ITEMS_PER_PAGE,
                                filteredFacilities.length,
                            )}{" "}
                            dari {filteredFacilities.length} fasilitas
                        </p>

                        <div className={styles.pagination}>
                            <button
                                type="button"
                                disabled={currentPage <= 1}
                                onClick={() =>
                                    setCurrentPage((page) => page - 1)
                                }
                                aria-label="Halaman sebelumnya"
                            >
                                ‹
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        className={
                                            currentPage === index + 1
                                                ? styles.currentPage
                                                : ""
                                        }
                                        onClick={() =>
                                            setCurrentPage(index + 1)
                                        }
                                        aria-current={
                                            currentPage === index + 1
                                                ? "page"
                                                : undefined
                                        }
                                    >
                                        {index + 1}
                                    </button>
                                ),
                            )}

                            <button
                                type="button"
                                disabled={
                                    totalPages === 0 ||
                                    currentPage >= totalPages
                                }
                                onClick={() =>
                                    setCurrentPage((page) => page + 1)
                                }
                                aria-label="Halaman berikutnya"
                            >
                                ›
                            </button>
                        </div>
                    </div>
                </div>

            </section>

            {/* Popup tambah fasilitas */}
            {isModalOpen && (
                <AddFacilityModal options={options}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
            {selectedFacility && <AddFacilityModal key={selectedFacility.id} options={options}
                current={selectedFacility} onClose={handleCancel} />}

            {/* Popup konfirmasi */}
            {confirmAction && (
                <div
                    className={styles.confirmOverlay}
                    onClick={() => setConfirmAction(null)}
                >
                    <div
                        className={styles.confirmModal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="confirmTitle"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div
                            className={`${styles.confirmIcon} ${
                                confirmAction.type === "delete"
                                    ? styles.deleteConfirmIcon
                                    : styles.editConfirmIcon
                            }`}
                        >
                            {confirmAction.type === "delete" ? (
                                <FaTrashCan />
                            ) : (
                                <FaPenToSquare />
                            )}
                        </div>

                        <h3 id="confirmTitle">Hapus Fasilitas?</h3>

                        <p>
                            {`Apakah Anda yakin ingin menghapus fasilitas ${confirmAction.facility.name}?`}
                        </p>

                        <div className={styles.confirmActions}>
                            <button
                                type="button"
                                className={styles.confirmCancel}
                                onClick={() => setConfirmAction(null)}
                            >
                                Batal
                            </button>

                            <button
                                type="button"
                                className={`${styles.confirmButton} ${styles.confirmDelete}`}
                                onClick={handleConfirmAction} disabled={saving}
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {notice && (
                <div
                    className={`${styles.notice} ${notice.type === "success" ? styles.noticeSuccess : styles.noticeError}`}
                    role={notice.type === "error" ? "alert" : "status"}
                    aria-live={notice.type === "error" ? "assertive" : "polite"}
                >
                    <span>{notice.message}</span>
                    <button type="button" onClick={() => setNotice(null)} aria-label="Tutup pemberitahuan">×</button>
                </div>
            )}
        </main>
    );
}
