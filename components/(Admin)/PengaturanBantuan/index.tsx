"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Clock3, Copy, MapPin, MessageCircle, Phone } from "lucide-react";
import { TextField } from "../../(User)/Field";
import { bantuanKeys, tautanBantuan, type BantuanSettings } from "@/lib/bantuan-settings";
import { simpanPengaturanBantuan } from "@/app/(Dashboard)/Admin/PengaturanBantuan-actions";
import type { FaqRow } from "@/types/venue";
import FaqManager from "./FaqManager";
import styles from "./PengaturanBantuan.module.css";

export default function PengaturanBantuan({ initial, faq }: { initial: BantuanSettings; faq: FaqRow[] }) {
  const [saved, setSaved] = useState(initial);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const dirty = bantuanKeys.some(key => values[key] !== saved[key]);
  const link = tautanBantuan(values);
  const enabled = values.whatsapp_aktif === "true";

  function update(key: keyof BantuanSettings, value: string) {
    setValues(previous => ({
      ...previous, [key]: value,
      ...(key === "whatsapp_nomor" ? { whatsapp_aktif: value.trim() ? "true" : "false" } : {}),
    }));
    setErrors(previous => ({ ...previous, [key]: "" }));
    setNotice("");
    setCopied(false);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setNotice("");
    try {
      const result = await simpanPengaturanBantuan(values);
      if (!result.ok) {
        setErrors(result.errors);
        setNotice(result.message);
        const first = Object.keys(result.errors)[0];
        requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
        return;
      }
      setSaved(result.settings);
      setValues(result.settings);
      setErrors({});
      setNotice(result.message);
    } catch { setNotice("Gagal menyimpan pengaturan. Silakan coba kembali."); }
    finally { setSaving(false); }
  }
  function reset() {
    setValues(saved);
    setErrors({});
    setNotice("");
    setCopied(false);
  }
  async function copyLink() {
    if (!link) return;
    try { await navigator.clipboard.writeText(link); setCopied(true); }
    catch { setNotice("Tautan tidak dapat disalin. Salin melalui teks tautan."); }
  }
  const field = (key: keyof BantuanSettings, label: string, type = "text", hint?: string) => (
    <TextField id={key} name={key} label={label} type={type} value={values[key]}
      onChange={e => update(key, e.target.value)} error={errors[key]} hint={hint}
      min={type === "number" ? 1 : undefined} max={type === "number" ? 1440 : undefined}/>
  );

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <p>Pengaturan</p>
        <h1>Pengaturan Bantuan</h1>
        <span>Atur kontak yang dihubungi pengguna dan waktu layanan bantuan di halaman situs.</span>
      </header>
      <div className={styles.layout}>
        <form ref={form} className={styles.form} onSubmit={submit}>
          <section className={styles.card}>
            <div className={styles.cardHeading}><span><MessageCircle size={21}/></span><div><h2>Kontak WhatsApp</h2><p>Nomor yang dihubungi saat pengguna menekan Chat dengan Admin.</p></div></div>
            {field("whatsapp_nomor", "Nomor WhatsApp admin", "tel", "Gunakan nomor aktif dengan kode negara atau awalan 08.")}
            <div className={styles.twoColumns}>
              {field("nama_kantor", "Nama kantor yang tampil")}
              {field("kontak_telepon", "Nomor telepon kantor (opsional)", "tel")}
            </div>
            <div className={styles.textareaField}>
              <label htmlFor="whatsapp_pesan_awal">Pesan awal dari menu bantuan</label>
              <textarea id="whatsapp_pesan_awal" name="whatsapp_pesan_awal" value={values.whatsapp_pesan_awal}
                onChange={e => update("whatsapp_pesan_awal", e.target.value)} maxLength={1000}
                aria-invalid={!!errors.whatsapp_pesan_awal} aria-describedby={errors.whatsapp_pesan_awal ? "message-error" : undefined}/>
              {errors.whatsapp_pesan_awal && <small id="message-error" className={styles.error}>{errors.whatsapp_pesan_awal}</small>}

            </div>
          </section>
          <section className={styles.card}>
            <div className={styles.cardHeading}><span><Clock3 size={21}/></span><div><h2>Jam layanan</h2><p>Ditampilkan pada kartu bantuan pengguna.</p></div></div>
            <div className={styles.twoColumns}>
              {field("jam_bantuan_mulai", "Jam layanan mulai", "time")}
              {field("jam_bantuan_selesai", "Jam layanan selesai", "time")}
            </div>
            {field("estimasi_balas_menit", "Estimasi balas (menit)", "number", "Ditampilkan sebagai perkiraan waktu respons admin.")}
          </section>
          <section className={styles.card}>
            <div className={styles.cardHeading}><span><MapPin size={21}/></span><div><h2>Kontak di footer situs</h2><p>Informasi yang ditampilkan pada bagian Hubungi Kami.</p></div></div>
            <div className={styles.textareaField}>
              <label htmlFor="kontak_alamat">Alamat kantor</label>
              <textarea id="kontak_alamat" name="kontak_alamat" value={values.kontak_alamat} maxLength={500}
                onChange={e => update("kontak_alamat", e.target.value)} aria-invalid={!!errors.kontak_alamat}
                aria-describedby={errors.kontak_alamat ? "address-error" : undefined}/>
              {errors.kontak_alamat && <small className={styles.error} id="address-error">{errors.kontak_alamat}</small>}
            </div>
            <div className={styles.twoColumns}>
              {field("kontak_telepon", "Telepon", "tel")}
              {field("kontak_email", "Email resmi", "email")}
            </div>
          </section>
          <footer className={styles.formFooter}>
            <span>{dirty ? "Perubahan belum disimpan" : "Pengaturan tersimpan"}</span>
            <div><button type="button" className={styles.outline} onClick={reset} disabled={!dirty || saving}>Batal</button>
              <button type="submit" className={styles.primary} disabled={!dirty || saving}>{saving ? "Menyimpan…" : "Simpan Pengaturan"}</button></div>
          </footer>
          {notice && <p role="status" className={styles.notice}>{notice}</p>}
        </form>
        <aside className={styles.previews} aria-label="Pratinjau pengaturan">
          <section className={styles.card}>
            <div><h2>Pratinjau menu Bantuan</h2><p>Tampilan yang dilihat pengguna.</p></div>
            <div className={styles.helpPreview}>
              <span className={styles.previewIcon}><MessageCircle size={20}/></span>
              <h3>Chat langsung dengan admin</h3>
              <p>Tanyakan ketersediaan tempat, status pengajuan, atau kendala lainnya.</p>
              <span className={styles.online}>● &nbsp; Jam layanan · {values.jam_bantuan_mulai}–{values.jam_bantuan_selesai} WIB</span>
              <span className={styles.previewButton}>{enabled ? "Chat dengan Admin" : "Chat dinonaktifkan"}</span>
              <small><Clock3 size={14}/> Biasanya membalas dalam {values.estimasi_balas_menit || "–"} menit</small>
            </div>
          </section>
          <section className={styles.card}>
            <h2>Tautan yang dibuka</h2>
            <div className={styles.linkPreview}><span>{link ?? "Tautan belum tersedia"}</span>
              <button type="button" aria-label="Salin tautan WhatsApp" disabled={!link} onClick={copyLink}><Copy size={17}/></button>
            </div>
            {copied && <small role="status">Tautan disalin.</small>}
          </section>
          <section className={styles.card}>
            <h2>Pratinjau footer</h2>
            <div className={styles.footerPreview}><strong>Hubungi Kami</strong>
              <p><MapPin size={15}/> {values.kontak_alamat || "Alamat belum diisi"}</p>
              <p><Phone size={15}/> {values.kontak_telepon || "Telepon belum diisi"}</p>
              <p>{values.kontak_email || "Email belum diisi"}</p>
            </div>
          </section>
        </aside>
      </div>
      <FaqManager initial={faq} />
    </div>
  );
}
