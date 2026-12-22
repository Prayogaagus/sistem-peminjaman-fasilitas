"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { readFacilityFields } from "./FacilityFields";
import type { FacilityOptions, OperatingHours } from "./types";
import styles from "./facility-form.module.css";

export type CurrentFacility = {
  name: string; location: string; pricePerHour: number; capacity: number;
  image: string | null; category: number; statusValue: string; description: string;
  amenities: number[]; rules: string[]; extraPhotos: string[]; hours: OperatingHours;
};

export type FacilitySubmission = ReturnType<typeof readFacilityFields> & {
  name: string; location: string; pricePerHour: number; capacity: number; photo: File | null;
};

const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const defaultHours = days.map((_, index) => ({ day: index + 1, open: true, from: "08:00", to: "23:00" }));
const formatPrice = (value: string) => value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const digits = (value: string) => value.replace(/\D/g, "").slice(0, 9);

function FilePreview({ file }: { file: File }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const preview = URL.createObjectURL(file);
    if (image.current) image.current.src = preview;
    return () => URL.revokeObjectURL(preview);
  }, [file]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={image} alt={file.name} />;
}

function HoursEditor({ initial }: { initial?: OperatingHours }) {
  const [hours, setHours] = useState(initial ?? defaultHours);
  function update(day: number, values: Partial<OperatingHours[number]>) {
    setHours(rows => rows.map(row => row.day === day ? { ...row, ...values } : row));
  }
  return (
    <section className={styles.card}>
      <h3>Jam operasional</h3>
      <div className={styles.hours}>
        {hours.map(row => (
          <div key={row.day} className={`${styles.day} ${row.open ? "" : styles.closed}`}>
            <label className={styles.check}>
              <input type="checkbox" name={`open-${row.day}`} checked={row.open}
                onChange={event => update(row.day, { open: event.target.checked })} />
              {days[row.day - 1]}
            </label>
            <div className={styles.times}>
              <label>Buka
                <input type="time" name={`from-${row.day}`} value={row.from} required
                  aria-label={`Jam buka ${days[row.day - 1]}`}
                  onChange={event => update(row.day, { from: event.target.value })} />
              </label>
              <label>Tutup
                <input type="time" name={`to-${row.day}`} value={row.to} required
                  aria-label={`Jam tutup ${days[row.day - 1]}`}
                  onChange={event => update(row.day, { to: event.target.value })} />
              </label>
            </div>
          </div>
        ))}
      </div>
      <button type="button" className={styles.secondary} onClick={() => {
        const monday = hours.find(row => row.day === 1);
        if (monday) setHours(rows => rows.map(row => ({ ...monday, day: row.day })));
      }}>Samakan semua hari dengan Senin</button>
    </section>
  );
}

export default function FacilityForm({ options, current, onSubmit, onCancel, saving = false, message = "" }: {
  options: FacilityOptions; current?: CurrentFacility;
  onSubmit: (data: FacilitySubmission) => void; onCancel: () => void;
  saving?: boolean; message?: string;
}) {
  const [name, setName] = useState(current?.name ?? "");
  const [location, setLocation] = useState(current?.location ?? "");
  const [price, setPrice] = useState(String(current?.pricePerHour ?? 150000));
  const [capacity, setCapacity] = useState(current ? String(current.capacity) : "");
  const [cover, setCover] = useState<File | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [existing, setExisting] = useState(current?.extraPhotos ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const [fileMessage, setFileMessage] = useState("");
  const coverInput = useRef<HTMLInputElement>(null);
  const extraInput = useRef<HTMLInputElement>(null);
  const coverId = current ? "facilityImage" : "facility-image";
  const validImage = (file: File) => ["image/jpeg", "image/png"].includes(file.type) && file.size <= 2 * 1024 * 1024;

  function syncFiles(next: File[]) {
    setFiles(next);
    if (extraInput.current) {
      const transfer = new DataTransfer();
      next.forEach(file => transfer.items.add(file));
      extraInput.current.files = transfer.files;
    }
  }

  function addFiles(incoming: File[]) {
    const next = [...files];
    const errors: string[] = [];
    for (const file of incoming) {
      if (!validImage(file)) errors.push(`${file.name}: gunakan JPG/PNG maksimal 2 MB.`);
      else if (existing.length + next.length >= 10) errors.push(`${file.name}: batas 10 foto tambahan tercapai.`);
      else next.push(file);
    }
    syncFiles(next);
    setFileMessage(errors.join(" "));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit({ ...readFacilityFields(data), name: name.trim(), location: location.trim(),
      pricePerHour: Number(price), capacity: Number(capacity), photo: cover });
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.body}>
        <section className={styles.card}>
          <h3>Informasi dasar</h3>
          <label>Nama Fasilitas
            <input id={current ? "facilityName" : "facility-name"} name={current ? "name" : undefined}
              value={name} onChange={event => setName(event.target.value)} placeholder="Aula Pertemuan" required />
          </label>
          <label>Lokasi
            <input id={current ? "facilityLocation" : "facility-location"} name={current ? "location" : undefined}
              value={location} onChange={event => setLocation(event.target.value)} placeholder="Kecamatan Taman Sari" required />
          </label>
          <label>Harga / Jam
            <span className={styles.price}>
              <span>Rp</span>
              <input id={current ? "facilityPrice" : "facility-price"} name={current ? "pricePerHour" : undefined}
                type="text" inputMode="numeric" value={formatPrice(price)} placeholder="150.000" required
                onChange={event => setPrice(digits(event.target.value))} />
              <span>/ jam</span>
            </span>
          </label>
          <div className={styles.pair}>
            <label>Kapasitas (orang)
              <input id={current ? "facilityCapacity" : "facility-capacity"} name={current ? "capacity" : undefined}
                type="number" min="1" value={capacity} onChange={event => setCapacity(event.target.value)} placeholder="100" required />
            </label>
            <label>Status
              <select name="venue-status" defaultValue={current?.statusValue ?? "aktif"}>
                <option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option><option value="perawatan">Perawatan</option>
              </select>
            </label>
          </div>
          <label>Kategori
            <select name="category" defaultValue={current?.category ?? ""} required>
              <option value="" disabled>Pilih kategori</option>
              {options.categories.map(item => <option key={item.id} value={item.id}>{item.nama}</option>)}
            </select>
          </label>
        </section>

        <section className={styles.card}>
          <h3>Deskripsi, aturan, dan sarana</h3>
          <label>Deskripsi
            <textarea name="description" maxLength={5000} defaultValue={current?.description} rows={4} />
          </label>
          <label>Aturan (satu per baris)
            <textarea name="rules" defaultValue={current?.rules.join("\n")} rows={3} />
          </label>
          <fieldset className={styles.amenities}>
            <legend>Sarana</legend>
            <div>{options.amenities.map(item => <label className={styles.check} key={item.id}>
              <input type="checkbox" name="amenities" value={item.id} defaultChecked={current?.amenities.includes(item.id)} />
              {item.nama}
            </label>)}</div>
          </fieldset>
        </section>

        <section className={styles.card}>
          <h3>Foto</h3>
          <div className={styles.photoField}>
            <label htmlFor={coverId}>Foto Fasilitas</label>
            <input ref={coverInput} id={coverId} type="file" accept="image/jpeg,image/png" className={styles.file}
              onChange={event => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (!validImage(file)) {
                  setFileMessage("Foto sampul harus JPG/PNG maksimal 2 MB.");
                  event.target.value = "";
                  return;
                }
                setFileMessage(""); setCover(file); setRemoveCover(false);
              }} />
            {cover || (current?.image && !removeCover) ? (
              <div className={styles.coverPreview}>
                {cover ? <FilePreview file={cover} /> : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={current?.image ?? ""} alt="Foto sampul fasilitas" />
                )}
                <button type="button" className={styles.secondary} onClick={() => {
                  setCover(null); if (coverInput.current) coverInput.current.value = "";
                  if (!cover && current?.image) setRemoveCover(true);
                }}>Hapus foto</button>
              </div>
            ) : <label className={styles.upload} htmlFor={coverId}>
              <ImagePlus size={24} aria-hidden="true" /><strong>Unggah Foto</strong><small>JPG atau PNG maksimal 2 mb</small>
            </label>}
            {current?.image && <label className={styles.check}>
              <input type="checkbox" name="remove-cover" checked={removeCover}
                onChange={event => setRemoveCover(event.target.checked)} /> Hapus foto sampul
            </label>}
          </div>
          <div className={styles.photoField}>
            <div className={styles.photoHeading}>
              <label htmlFor="extra-facility-photos">Foto tambahan</label>
              <span>{existing.length + files.length} / 10</span>
            </div>
            <input ref={extraInput} id="extra-facility-photos" type="file" name="extra-photos"
              accept="image/jpeg,image/png" multiple className={styles.file}
              onChange={event => addFiles(Array.from(event.target.files ?? []))} />
            <div className={styles.thumbnails}>
              {existing.map(url => <div className={styles.thumbnail} key={url}>
                <input type="hidden" name="existing-extra-photos" value={url} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="Foto tambahan tersimpan" />
                <button type="button" aria-label="Hapus foto tersimpan" onClick={() => setExisting(rows => rows.filter(row => row !== url))}><X size={16} /></button>
              </div>)}
              {files.map((file, index) => <div className={styles.thumbnail} key={`${file.name}-${file.lastModified}-${index}`}>
                <FilePreview file={file} />
                <button type="button" aria-label={`Hapus ${file.name}`} onClick={() => syncFiles(files.filter((_, i) => i !== index))}><X size={16} /></button>
              </div>)}
              {existing.length + files.length < 10 && <button type="button" className={styles.addPhoto}
                onClick={() => extraInput.current?.click()}><Upload size={18} aria-hidden="true" />Tambah</button>}
            </div>
            <small>JPG/PNG, maksimal 2 MB per foto.</small>
            {fileMessage && <p className={styles.error} role="alert">{fileMessage}</p>}
          </div>
        </section>
        <HoursEditor initial={current?.hours} />
      </div>
      <div className={styles.footer}>
        {message && <p className={styles.error} role="alert">{message}</p>}
        <button type="button" className={styles.secondary} onClick={onCancel}>Batal</button>
        <button type="submit" className={styles.primary} disabled={saving}>
          {saving ? "Menyimpan…" : current ? "Simpan Perubahan" : "Tambahkan Fasilitas"}
        </button>
      </div>
    </form>
  );
}
