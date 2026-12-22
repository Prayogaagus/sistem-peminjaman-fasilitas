"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ImagePlus, Plus, X } from "lucide-react";
import { TextField, TextareaField } from "../../../(User)/Field";
import FacilitySelect from "./FacilitySelect";
import { readFacilityFields } from "../../KelolaFasilitas/FacilityFields";
import type { CurrentFacility, FacilitySubmission } from "../../KelolaFasilitas/FacilityForm";
import type { FacilityOptions, OperatingHours } from "../../KelolaFasilitas/types";
import styles from "./add-form.module.css";

const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const initialHours: OperatingHours = days.map((_, index) => ({ day: index + 1, open: true, from: "08:00", to: "23:00" }));
const formatPrice = (value: string) => value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
async function imageError(file: File) {
  if (!["image/jpeg", "image/png"].includes(file.type)) return "Gunakan foto JPG atau PNG.";
  if (file.size > 2 * 1024 * 1024) return "Ukuran foto maksimal 2 MB.";
  try {
    const header = Array.from(new Uint8Array(await file.slice(0, 8).arrayBuffer()), byte => byte.toString(16).padStart(2, "0")).join("");
    if (file.type === "image/png" ? header !== "89504e470d0a1a0a" : !header.startsWith("ffd8ff"))
      return "Isi berkas harus berupa JPG atau PNG.";
  } catch { return "Foto tidak dapat dibaca."; }
  return "";
}

function Preview({ file }: { file: File }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (ref.current) ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} alt={file.name} />;
}

export default function AddFacilityForm({ options, current, onSubmit, onCancel, onDirty, saving, message }: {
  options: FacilityOptions; current?: CurrentFacility; onSubmit: (data: FacilitySubmission) => void;
  onCancel: () => void; onDirty: () => void; saving: boolean; message: string;
}) {
  const [name, setName] = useState(current?.name ?? "");
  const [location, setLocation] = useState(current?.location ?? "");
  const [price, setPrice] = useState(String(current?.pricePerHour ?? 150000));
  const [capacity, setCapacity] = useState(current ? String(current.capacity) : "");
  const [hours, setHours] = useState(current?.hours ?? initialHours);
  const [cover, setCover] = useState<File | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [existing, setExisting] = useState(current?.extraPhotos ?? []);
  const [photos, setPhotos] = useState<File[]>([]);
  const photosRef = useRef<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const coverInput = useRef<HTMLInputElement>(null);
  const photosInput = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);

  function clearError(key: string) {
    setErrors(previous => { const next = { ...previous }; delete next[key]; return next; });
  }
  function updateHour(day: number, values: Partial<OperatingHours[number]>) {
    setHours(rows => rows.map(row => row.day === day ? { ...row, ...values } : row));
    onDirty(); clearError("hours"); clearError(`day-${day}`);
  }
  async function chooseCover(file?: File) {
    if (!file) return;
    const error = await imageError(file);
    if (error) { setErrors(previous => ({ ...previous, cover: error })); return; }
    setCover(file); setRemoveCover(false); clearError("cover"); onDirty();
  }
  async function choosePhotos(incoming: File[]) {
    const checks = await Promise.all(incoming.map(imageError));
    const next = [...photosRef.current];
    const problems: string[] = [];
    for (const [index, file] of incoming.entries()) {
      const error = checks[index];
      if (error) problems.push(`${file.name}: ${error}`);
      else if (next.length + existing.length >= 10) problems.push(`${file.name}: maksimal 10 foto tambahan.`);
      else next.push(file);
    }
    photosRef.current = next; setPhotos(next); onDirty();
    setErrors(previous => ({ ...previous, photos: problems.join(" ") }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    const fields = readFacilityFields(data);
    const next: Record<string, string> = {};
    if (!name.trim() || name.trim().length > 160) next.name = "Nama wajib diisi, maksimal 160 karakter.";
    if (!location.trim() || location.trim().length > 300) next.location = "Lokasi wajib diisi, maksimal 300 karakter.";
    if (!Number.isInteger(Number(price)) || Number(price) <= 0) next.price = "Harga harus lebih dari 0.";
    if (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0 || Number(capacity) > 2147483647)
      next.capacity = "Kapasitas harus berupa bilangan bulat lebih dari 0.";
    if (!fields.category) next.category = "Pilih kategori fasilitas.";
    if (fields.rules.length > 30 || fields.rules.some(rule => rule.length > 300))
      next.rules = "Maksimal 30 aturan, masing-masing 300 karakter.";
    if (!hours.some(row => row.open)) next.hours = "Aktifkan minimal satu hari.";
    for (const row of hours) {
      if (row.open && (!row.from || !row.to || row.to <= row.from)) next[`day-${row.day}`] = "Jam tutup harus setelah jam buka.";
    }
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    // The existing server action expects a time range for every day, including holidays.
    const validHours = hours.map(row => !row.open && (!row.from || !row.to || row.to <= row.from)
      ? { ...row, from: "08:00", to: "23:00" } : row);
    onSubmit({ ...fields, hours: validHours, extraPhotos: [...fields.extraPhotos, ...photos], name: name.trim(), location: location.trim(),
      pricePerHour: Number(price), capacity: Number(capacity), photo: cover });
  }

  const error = (key: string) => errors[key] ? <p className={styles.error} role="alert" id={`add-error-${key}`}>{errors[key]}</p> : null;
  return (
    <form ref={form} className={styles.form} onSubmit={submit} noValidate
      onChange={onDirty} aria-busy={saving}>
      <div className={styles.body} data-facility-scroll role="group" aria-label="Data fasilitas" inert={saving}>
        <section className={styles.card}>
          <h3>Informasi dasar</h3>
          <TextField id="facility-name" name={current ? "name" : undefined} label="Nama Fasilitas" required value={name} maxLength={160}
            error={errors.name} placeholder="Aula Pertemuan" onChange={e => { setName(e.target.value); clearError("name"); }} />
          <TextField id="facility-location" name={current ? "location" : undefined} label="Lokasi" required value={location} maxLength={300}
            error={errors.location} placeholder="Kecamatan Taman Sari" onChange={e => { setLocation(e.target.value); clearError("location"); }} />
          <div className={styles.field}>
            <label htmlFor="facility-price">Harga / jam <span aria-hidden="true">*</span></label>
            <div className={styles.price}>
              <span>Rp</span><input id="facility-price" name={current ? "pricePerHour" : undefined} type="text" inputMode="numeric" required
                value={formatPrice(price)} placeholder="150.000" aria-invalid={!!errors.price}
                aria-describedby={errors.price ? "add-error-price price-hint" : "price-hint"}
                onChange={e => { setPrice(e.target.value.replace(/\D/g, "").slice(0, 9)); clearError("price"); }} />
              <span>/jam</span>
            </div>
            <small id="price-hint">Ketik angkanya saja, titik ribuan otomatis.</small>
            {error("price")}
          </div>
          <div className={styles.pair}>
            <div className={styles.field}>
              <label htmlFor="facility-capacity">Kapasitas <span aria-hidden="true">*</span></label>
              <div className={styles.price}>
                <input id="facility-capacity" name={current ? "capacity" : undefined} type="number" min="1" required value={capacity} placeholder="100"
                  aria-invalid={!!errors.capacity} aria-describedby={errors.capacity ? "add-error-capacity" : undefined}
                  onChange={e => { setCapacity(e.target.value); clearError("capacity"); }} />
                <span>orang</span>
              </div>
              {error("capacity")}
            </div>
            <FacilitySelect id="facility-status" name="venue-status" label="Status" defaultValue={current?.statusValue ?? "aktif"} onValueChange={onDirty}
              options={[{ value: "aktif", label: "Aktif" }, { value: "nonaktif", label: "Nonaktif" }, { value: "perawatan", label: "Perawatan" }]} />
          </div>
          <FacilitySelect id="facility-category" name="category" label="Kategori" required placeholder="Pilih kategori"
            defaultValue={current ? String(current.category) : ""}
            error={errors.category} onValueChange={() => { clearError("category"); onDirty(); }}
            options={options.categories.map(item => ({ value: item.id, label: item.nama }))} />
        </section>
        <section className={styles.card}>
          <h3>Deskripsi, aturan, dan sarana</h3>
          <TextareaField id="facility-description" name="description" label="Deskripsi" maxLength={5000} rows={4} defaultValue={current?.description} />
          <TextareaField id="facility-rules" name="rules" label="Aturan (satu per baris)" rows={4}
            hint="Tulis satu aturan pada setiap baris." defaultValue={current?.rules.join("\n")} error={errors.rules} onChange={() => clearError("rules")} />
          <fieldset className={styles.chips} role="group" aria-labelledby="sarana-title">
            <legend id="sarana-title">Sarana</legend>
            <div>{options.amenities.map(item => <label className={styles.chip} key={item.id}>
              <input type="checkbox" name="amenities" value={item.id} defaultChecked={current?.amenities.includes(item.id)} />{item.nama}
            </label>)}</div>
          </fieldset>
        </section>
        <section className={styles.card}>
          <h3>Foto</h3>
          <div className={styles.field}>
            <span>Foto fasilitas</span>
            <input ref={coverInput} type="file" id="facility-image" accept="image/jpeg,image/png" tabIndex={-1} className={styles.hiddenInput}
              onChange={e => { chooseCover(e.target.files?.[0]); e.target.value = ""; }} />
            {cover || (current?.image && !removeCover) ? <div className={styles.preview}>
              {cover ? <Preview file={cover} /> : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={current?.image ?? ""} alt="Foto sampul fasilitas" />
              )}
              <div><button type="button" onClick={() => coverInput.current?.click()}>Ganti</button>
                <button type="button" onClick={() => {
                  if (cover) setCover(null); else setRemoveCover(true);
                  onDirty();
                }}>Hapus</button></div>
            </div> : <button type="button" className={styles.dropzone} onClick={() => coverInput.current?.click()}
              onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); chooseCover(e.dataTransfer.files[0]); }}>
              <ImagePlus size={24} aria-hidden="true" /><strong>Unggah Foto</strong><small>Klik atau seret foto ke sini</small>
              <small>JPG/PNG maksimal 2 MB</small>
            </button>}
            {current?.image && !cover && <label className={styles.chip}>
              <input type="checkbox" name="remove-cover" checked={removeCover}
                onChange={e => { setRemoveCover(e.target.checked); onDirty(); }} /> Hapus foto sampul
            </label>}
            {error("cover")}
          </div>
          <div className={styles.field}>
            <div className={styles.photoHeading}><span>Foto tambahan</span><span>{existing.length + photos.length} / 10</span></div>
            <input ref={photosInput} type="file" id="extra-facility-photos" name="extra-photos" multiple
              accept="image/jpeg,image/png" tabIndex={-1} className={styles.hiddenInput}
              onChange={e => { choosePhotos(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
            <div className={styles.thumbnails}>
              {existing.map((url, index) => <div className={styles.thumbnail} key={url}>
                <input type="hidden" name="existing-extra-photos" value={url} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Foto tambahan tersimpan ${index + 1}`} />
                <button type="button" aria-label={`Hapus foto tersimpan ${index + 1}`}
                  onClick={() => { setExisting(rows => rows.filter(row => row !== url)); onDirty(); }}><X size={14} /></button>
              </div>)}
              {photos.map((file, index) => <div className={styles.thumbnail} key={`${file.name}-${file.lastModified}-${index}`}>
                <Preview file={file} /><button type="button" aria-label={`Hapus ${file.name}`}
                  onClick={() => { const next = photosRef.current.filter((_, i) => i !== index);
                    photosRef.current = next; setPhotos(next); onDirty(); }}><X size={14} /></button>
              </div>)}
              {existing.length + photos.length < 10 && <button type="button" className={styles.addTile} onClick={() => photosInput.current?.click()}>
                <Plus size={18} aria-hidden="true" /> Tambah
              </button>}
            </div>
            <small>Pilih beberapa foto JPG/PNG, maksimal 2 MB per foto.</small>
            {error("photos")}
          </div>
        </section>
        <section className={`${styles.card} ${styles.hoursCard}`}>
          <h3>Jam operasional</h3>
          {errors.hours && <p className={styles.error} role="alert">{errors.hours}</p>}
          <div className={styles.hoursGrid}>
            {[hours.slice(0, 4), hours.slice(4)].map((column, index) => <div className={styles.hoursColumn} key={index}>
              {column.map(row => <div className={styles.day} key={row.day}>
                <label className={styles.switch}>
                  <input type="checkbox" name={`open-${row.day}`} checked={row.open} aria-label={`${days[row.day - 1]} buka`}
                    aria-invalid={!!errors.hours && row.day === 1}
                    onChange={e => updateHour(row.day, { open: e.target.checked })} />
                  <span aria-hidden="true" />{days[row.day - 1]}
                </label>
                <div className={styles.times}>
                  <label>Buka<input type="time" name={`from-${row.day}`} value={row.from} disabled={!row.open}
                    aria-label={`Jam buka ${days[row.day - 1]}`}
                    onChange={e => updateHour(row.day, { from: e.target.value })} /></label>
                  <label>Tutup<input type="time" name={`to-${row.day}`} value={row.to} disabled={!row.open}
                    aria-label={`Jam tutup ${days[row.day - 1]}`} aria-invalid={!!errors[`day-${row.day}`]}
                    aria-describedby={errors[`day-${row.day}`] ? `add-error-day-${row.day}` : undefined}
                    onChange={e => updateHour(row.day, { to: e.target.value })} /></label>
                </div>
                {error(`day-${row.day}`)}
              </div>)}
            </div>)}
          </div>
          <button type="button" className={styles.copyHours} onClick={() => {
            setHours(rows => rows.map(row => ({ ...rows[0], day: row.day })));
            setErrors(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => key !== "hours" && !key.startsWith("day-"))));
            onDirty();
          }}>Samakan semua hari dengan Senin</button>
        </section>
      </div>
      <footer className={styles.footer}>
        <span>* wajib diisi</span>
        {message && <p className={styles.error} role="alert">{message}</p>}
        <div><button type="button" className={styles.secondary} onClick={onCancel} disabled={saving}>Batal</button>
          <button type="submit" className={styles.primary} disabled={saving}>
            {current ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            {saving ? "Menyimpan…" : current ? "Simpan Perubahan" : "Tambahkan Fasilitas"}
          </button></div>
      </footer>
    </form>
  );
}
