
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { ChangeEvent, FormEvent } from "react";
import styles from "./tambah.module.css";
import { simpanFasilitasAdmin } from "@/app/(Dashboard)/Admin/actions";
import FacilityFields, { readFacilityFields } from "../../KelolaFasilitas/FacilityFields";
import type { FacilityOptions } from "../../KelolaFasilitas/types";

const subscribe = () => () => {};

type AddFacilityModalProps = {
  onClose: () => void;
  options: FacilityOptions;
};

export default function AddFacilityModal({
  onClose, options,
}: AddFacilityModalProps) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [price, setPrice] = useState("150000");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");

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
      setImage(null);
      setPreview("");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Ukuran foto maksimal 2 MB.");
      event.target.value = "";
      setImage(null);
      setPreview("");
      return;
    }

    setMessage("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const facility = {
      ...readFacilityFields(new FormData(event.currentTarget)),
      name: name.trim(),
      capacity: Number(capacity),
      pricePerHour: Number(price),
      location: location.trim(),
      photo: image,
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
      setSaving(true);
      const result = await simpanFasilitasAdmin(facility);
      if (result.ok) onClose();
      else setMessage(result.message);
    } catch {
      setMessage("Gagal menyimpan data. Silakan coba kembali.");
    } finally {
      setSaving(false);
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
                // eslint-disable-next-line @next/next/no-img-element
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

          <FacilityFields options={options} fieldClass={styles.field} />

          {message && (
            <p className={styles.message}>{message}</p>
          )}

          <div className={styles.actions}>
            <button type="submit" disabled={saving} className={styles.saveButton}>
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
