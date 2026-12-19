
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { Facility } from "./types";

import {
    deleteFacility,
    getFacilitiesSnapshot,
    subscribeFacilities,
    updateFacility,
} from "./StorageFasilitas";

import styles from "./kelola-fasilitas.module.css";
import AddFacilityModal from "../Dashboard/TambahFasilitas";

import {
    FaPenToSquare,
    FaTrashCan,
    FaMagnifyingGlass,
} from "react-icons/fa6";

type FacilityFormData = {
    name: string;
    pricePerHour: string;
    capacity: string;
    location: string;
    image: string | null;
};

type FacilityData = {
    name: string;
    pricePerHour: number;
    capacity: number;
    location: string;
    image: string | null;
};

type ConfirmAction =
    | { type: "edit"; facility: Facility }
    | { type: "delete"; facility: Facility }
    | { type: "save"; facilityId: string; data: FacilityData }
    | null;

const emptyForm: FacilityFormData = {
    name: "",
    pricePerHour: "150000",
    capacity: "",
    location: "",
    image: null,
};

const ITEMS_PER_PAGE = 5;

const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);

export default function KelolaFasilitas() {
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Mengambil data fasilitas dari penyimpanan bersama.
    const facilities = useSyncExternalStore(
        subscribeFacilities,
        getFacilitiesSnapshot,
        () => getFacilitiesSnapshot(),
    );

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("Semua Status");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [formData, setFormData] =
        useState<FacilityFormData>(emptyForm);
    const [confirmAction, setConfirmAction] =
        useState<ConfirmAction>(null);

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

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    const currentFacilities = filteredFacilities.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE,
    );

    // Menjaga halaman pagination tetap valid.
    useEffect(() => {
        if (totalPages === 0 && currentPage !== 1) {
            setCurrentPage(1);
        } else if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // Membuka konfirmasi edit fasilitas.
    function handleEdit(facility: Facility) {
        setConfirmAction({
            type: "edit",
            facility,
        });
    }

    // Membatalkan form edit.
    function handleCancel() {
        setSelectedId(null);
        setFormData({ ...emptyForm });
    }

    // Mengubah nilai input form.
    function handleInputChange(
        event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    // Upload dan preview foto fasilitas.
    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            alert("Foto harus berformat JPG atau PNG.");
            event.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Ukuran foto maksimal 2 MB.");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            setFormData((previous) => ({
                ...previous,
                image: reader.result as string,
            }));
        };

        reader.readAsDataURL(file);
    }

    // Memvalidasi dan menyiapkan perubahan fasilitas.
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!selectedId) return;

        const facilityData: FacilityData = {
            name: formData.name.trim(),
            pricePerHour: Number(formData.pricePerHour),
            capacity: Number(formData.capacity),
            location: formData.location.trim(),
            image: formData.image,
        };

        if (
            !facilityData.name ||
            !facilityData.location ||
            !Number.isFinite(facilityData.pricePerHour) ||
            !Number.isFinite(facilityData.capacity) ||
            facilityData.pricePerHour <= 0 ||
            facilityData.capacity <= 0
        ) {
            alert("Mohon lengkapi data fasilitas dengan benar.");
            return;
        }

        setConfirmAction({
            type: "save",
            facilityId: selectedId,
            data: facilityData,
        });
    }

    // Membuka popup konfirmasi hapus.
    function handleDelete(facility: Facility) {
        setConfirmAction({
            type: "delete",
            facility,
        });
    }

    // Menjalankan tindakan setelah konfirmasi.
    function handleConfirmAction() {
        if (!confirmAction) return;

        // Konfirmasi edit.
        if (confirmAction.type === "edit") {
            const facility = confirmAction.facility;

            setSelectedId(facility.id);

            setFormData({
                name: facility.name,
                pricePerHour: String(facility.pricePerHour),
                capacity: String(facility.capacity),
                location: facility.location,
                image: facility.image,
            });
        }

        // Konfirmasi hapus.
        if (confirmAction.type === "delete") {
            const facilityId = confirmAction.facility.id;

            deleteFacility(facilityId);

            if (selectedId === facilityId) {
                handleCancel();
            }
        }

        // Konfirmasi simpan perubahan.
        if (confirmAction.type === "save") {
            const currentFacility = facilities.find(
                (facility) => facility.id === confirmAction.facilityId,
            );

            if (currentFacility) {
                updateFacility({
                    ...currentFacility,
                    ...confirmAction.data,
                });
            }

            handleCancel();
        }

        setConfirmAction(null);
    }

    return (
        <main className={styles.container}>
            {/* Header halaman */}
            <header className={styles.header}>
                <div className={styles.pageTitle}>
                    <h1>Kelola Fasilitas</h1>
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

                {/* Form ubah fasilitas */}
                <aside className={styles.formCard}>
                    <h2>Ubah Fasilitas</h2>

                    <p className={styles.formDescription}>
                        {selectedId
                            ? "Perbarui informasi fasilitas yang dipilih."
                            : "Pilih fasilitas dari tabel untuk mengubah informasinya."}
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div className={styles.formGroup}>
                            <label htmlFor="facilityName">
                                Nama Fasilitas
                            </label>
                            <input
                                id="facilityName"
                                name="name"
                                type="text"
                                placeholder="Contoh: Aula Pertemuan"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                                disabled={!selectedId}
                            />
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label htmlFor="facilityPrice">
                                    Harga / Jam
                                </label>
                                <select
                                    id="facilityPrice"
                                    name="pricePerHour"
                                    value={formData.pricePerHour}
                                    onChange={handleInputChange}
                                    required
                                    disabled={!selectedId}
                                >
                                    {[
                                        75000, 85000, 100000, 125000,
                                        150000, 175000, 200000, 250000,
                                        300000, 500000, 750000, 1000000,
                                    ].map((price) => (
                                        <option key={price} value={price}>
                                            {formatRupiah(price)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="facilityCapacity">
                                    Kapasitas (orang)
                                </label>
                                <input
                                    id="facilityCapacity"
                                    name="capacity"
                                    type="number"
                                    min="1"
                                    placeholder="100"
                                    value={formData.capacity}
                                    onChange={handleInputChange}
                                    required
                                    disabled={!selectedId}
                                />
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="facilityLocation">Lokasi</label>
                            <input
                                id="facilityLocation"
                                name="location"
                                type="text"
                                placeholder="Kecamatan Taman Sari"
                                value={formData.location}
                                onChange={handleInputChange}
                                required
                                disabled={!selectedId}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="facilityImage">
                                Foto Fasilitas
                            </label>

                            <label
                                htmlFor="facilityImage"
                                className={styles.uploadBox}
                            >
                                {formData.image ? (
                                    <img
                                        src={formData.image}
                                        alt="Preview fasilitas"
                                        className={styles.imagePreview}
                                    />
                                ) : (
                                    <>
                                        <span>⬆</span>
                                        <strong>Unggah Foto</strong>
                                        <small>JPG atau PNG maksimal 2 MB</small>
                                    </>
                                )}
                            </label>

                            <input
                                id="facilityImage"
                                type="file"
                                accept="image/jpeg,image/png"
                                onChange={handleImageChange}
                                className={styles.fileInput}
                                disabled={!selectedId}
                            />
                        </div>

                        <div className={styles.formActions}>
                            <button
                                type="submit"
                                className={styles.saveButton}
                                disabled={!selectedId}
                            >
                                Simpan Perubahan
                            </button>

                            <button
                                type="button"
                                className={styles.cancelButton}
                                onClick={handleCancel}
                                disabled={!selectedId}
                            >
                                Batal
                            </button>
                        </div>
                    </form>
                </aside>
            </section>

            {/* Popup tambah fasilitas */}
            {isModalOpen && (
                <AddFacilityModal
                    onClose={() => setIsModalOpen(false)}
                />
            )}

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

                        <h3 id="confirmTitle">
                            {confirmAction.type === "edit"
                                ? "Edit Fasilitas?"
                                : confirmAction.type === "delete"
                                    ? "Hapus Fasilitas?"
                                    : "Simpan Perubahan?"}
                        </h3>

                        <p>
                            {confirmAction.type === "edit"
                                ? `Apakah Anda ingin mengedit fasilitas ${confirmAction.facility.name}?`
                                : confirmAction.type === "delete"
                                    ? `Apakah Anda yakin ingin menghapus fasilitas ${confirmAction.facility.name}?`
                                    : "Apakah Anda yakin ingin menyimpan perubahan data fasilitas ini?"}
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
                                className={`${styles.confirmButton} ${
                                    confirmAction.type === "delete"
                                        ? styles.confirmDelete
                                        : styles.confirmEdit
                                }`}
                                onClick={handleConfirmAction}
                            >
                                {confirmAction.type === "edit"
                                    ? "Ya, Edit"
                                    : confirmAction.type === "delete"
                                        ? "Ya, Hapus"
                                        : "Ya, Simpan"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
