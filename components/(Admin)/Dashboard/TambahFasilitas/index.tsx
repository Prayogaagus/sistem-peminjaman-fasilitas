"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Building2, X } from "lucide-react";
import { simpanFasilitasAdmin } from "@/app/(Dashboard)/Admin/actions";
import type { CurrentFacility, FacilitySubmission } from "../../KelolaFasilitas/FacilityForm";
import AddFacilityForm from "./AddFacilityForm";
import type { FacilityOptions } from "../../KelolaFasilitas/types";
import styles from "./tambah.module.css";

const subscribe = () => () => {};

export default function AddFacilityModal({ onClose, options, current }: {
  onClose: () => void; options: FacilityOptions; current?: CurrentFacility & { id: string };
}) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const panel = useRef<HTMLDivElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const confirmTrigger = useRef<HTMLElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [success, setSuccess] = useState(false);

  const requestClose = useCallback(() => {
    if (saving || success) return;
    if (dirty) {
      confirmTrigger.current = document.activeElement as HTMLElement | null;
      setConfirming(true);
    } else onClose();
  }, [dirty, saving, success, onClose]);

  function keepEditing() {
    setConfirming(false);
    requestAnimationFrame(() => confirmTrigger.current?.focus());
  }

  useEffect(() => {
    if (!mounted) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => {
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    if (confirming) confirmation.current?.querySelector<HTMLButtonElement>("button")?.focus();
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (confirming) {
          setConfirming(false);
          requestAnimationFrame(() => confirmTrigger.current?.focus());
        } else requestClose();
      }
      if (event.key !== "Tab") return;
      const scope = confirming ? confirmation.current : panel.current;
      const items = Array.from(scope?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]):not([type="hidden"]):not([type="file"]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
      ) ?? []).filter(item => item.getClientRects().length > 0);
      if (!items.length) { event.preventDefault(); return; }
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [mounted, confirming, requestClose]);

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(onClose, 1600);
    return () => window.clearTimeout(timer);
  }, [success, onClose]);

  async function save(facility: FacilitySubmission) {
    if (!facility.name || !facility.location || facility.capacity <= 0 || facility.pricePerHour <= 0) {
      setMessage("Mohon lengkapi data fasilitas dengan benar.");
      return;
    }
    try {
      setSaving(true);
      setMessage("");
      const result = await simpanFasilitasAdmin(current ? { ...facility, id: Number(current.id) } : facility);
      if (result.ok) setSuccess(true);
      else setMessage(result.message);
    } catch {
      setMessage("Gagal menyimpan data. Silakan coba kembali.");
    } finally {
      setSaving(false);
    }
  }

  if (!mounted) return null;
  if (success) return createPortal(
    <div className={styles.toast} role="status">{current ? "Perubahan fasilitas disimpan" : "Fasilitas ditambahkan"}</div>, document.body
  );
  return createPortal(
    <div className={styles.overlay} onMouseDown={event => { if (event.target === event.currentTarget) requestClose(); }}>
      <div className={styles.modal} ref={panel} role="dialog" aria-modal="true" aria-labelledby="add-facility-title">
        <header className={styles.header}>
          <div className={styles.icon}><Building2 aria-hidden="true" size={24} /></div>
          <div className={styles.title}>
            <h2 id="add-facility-title">{current ? "Ubah Fasilitas" : "Tambah Fasilitas"}</h2>
            <p>{current ? "Perbarui informasi fasilitas yang dipilih." : "Lengkapi data fasilitas agar mudah ditemukan dan dipinjam."}</p>
          </div>
          <button type="button" className={styles.close} aria-label="Tutup" onClick={requestClose} disabled={saving}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <AddFacilityForm options={options} current={current} onSubmit={save} onCancel={requestClose}
          onDirty={() => setDirty(true)} saving={saving} message={message} />
        {confirming && <div className={styles.confirmOverlay}>
          <div ref={confirmation} className={styles.confirm} role="alertdialog" aria-modal="true"
            aria-labelledby="discard-title" aria-describedby="discard-description">
            <h2 id="discard-title">Buang perubahan?</h2>
            <p id="discard-description">Isian fasilitas yang belum disimpan akan hilang.</p>
            <div><button type="button" onClick={keepEditing}>Lanjut mengisi</button>
              <button type="button" onClick={onClose}>Buang perubahan</button></div>
          </div>
        </div>}
      </div>
    </div>, document.body
  );
}
