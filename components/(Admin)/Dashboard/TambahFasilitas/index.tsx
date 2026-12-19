
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ChangeEvent, FormEvent } from "react";
import styles from "./tambah.module.css";
import { addFacility } from "../../KelolaFasilitas/StorageFasilitas";
import type { Facility } from "../../KelolaFasilitas/types";

type AddFacilityModalProps = {
  onClose: () => void;
};

export default function AddFacilityModal({
  onClose,
}: AddFacilityModalProps) {
  const [mounted, setMounted] = useState(false);

  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [price, setPrice] = useState("150000");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");

  // Memastikan portal hanya dibuat setelah komponen berada di browser.
  useEffect(() => {
    setMounted(true);
  }, []);

  // Mengunci scroll halaman selama popup terbuka.

useEffect(() => {
  if (!mounted) return;

  const previousBodyOverflow = document.body.style.overflow;
  const previousHtmlOverflow = document.documentElement.style.overflow;

  document.body.style.overflow = "hidden";
  document.documentElement.style.overflow = "hidden";

  return () => {
    document.body.style.overflow = previousBodyOverflow;
    document.documentElement.style.overflow = previousHtmlOverflow;
  };
}, [mounted]);


  // Membersihkan URL preview gambar.
  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setMessage("Foto harus berformat JPG atau PNG.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Ukuran foto maksimal 2 MB.");
      event.target.value = "";
      return;
    }

    setMessage("");
    setImage(file.name);
    setPreview(URL.createObjectURL(file));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const facility: Facility = {
      id: `FAS${Date.now()}`,
      name: name.trim(),
      capacity: Number(capacity),
      pricePerHour: Number(price),
      location: location.trim(),
      image,
      status: "Aktif",
    };

    if (
      !facility.name ||
      !facility.location ||
      facility.capacity <= 0 ||
      facility.pricePerHour <= 0
    ) {
      setMessage("Mohon lengkapi data fasilitas dengan benar.");
      return;
    }

    try {
      addFacility(facility);

      alert("Fasilitas berhasil ditambahkan!");
      onClose();
    } catch {
      setMessage("Gagal menyimpan data. Silakan coba kembali.");
    }
  }

  if (!mounted) return null;

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="modal-title">Tambah Fasilitas</h2>
          <p>Ruangannya bersih dan mudah proses peminjamannya.</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="facility-name">Nama Fasilitas</label>
            <input
              id="facility-name"
              type="text"
              placeholder="Aula Pertemuan"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.field}>
              <label htmlFor="facility-price">Harga / Jam</label>
              <select
                id="facility-price"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              >
                <option value="150000">Rp 150.000</option>
                <option value="200000">Rp 200.000</option>
                <option value="250000">Rp 250.000</option>
                <option value="300000">Rp 300.000</option>
                <option value="500000">Rp 500.000</option>
                <option value="750000">Rp 750.000</option>
                <option value="1000000">Rp 1.000.000</option>
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="facility-capacity">
                Kapasitas (orang)
              </label>
              <input
                id="facility-capacity"
                type="number"
                min="1"
                placeholder="100"
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="facility-location">Lokasi</label>
            <input
              id="facility-location"
              type="text"
              placeholder="Kecamatan Taman Sari"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label>Foto Fasilitas</label>

            <label htmlFor="facility-image" className={styles.uploadArea}>
              {preview ? (
                <img
                  src={preview}
                  alt="Preview foto fasilitas"
                  className={styles.imagePreview}
                />
              ) : (
                <>
                  <span className={styles.uploadIcon}>⬆</span>
                  <strong>Unggah Foto</strong>
                  <span className={styles.uploadHint}>
                    JPG atau PNG maksimal 2 mb
                  </span>
                </>
              )}
            </label>

            <input
              id="facility-image"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handleImageChange}
              className={styles.fileInput}
            />
          </div>

          {message && (
            <p className={styles.message}>{message}</p>
          )}

          <div className={styles.actions}>
            <button type="submit" className={styles.saveButton}>
              Tambahkan Fasilitas
            </button>

            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
