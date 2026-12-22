"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleHelp, Pencil, Plus, Trash2 } from "lucide-react";
import { hapusFaqAdmin, simpanFaqAdmin } from "@/app/(Dashboard)/Admin/Faq-actions";
import type { FaqRow } from "@/types/venue";
import styles from "./FaqManager.module.css";

type Draft = Omit<FaqRow, "id"> & { id?: number };

export default function FaqManager({ initial }: { initial: FaqRow[] }) {
  const [rows, setRows] = useState(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const question = useRef<HTMLInputElement>(null);
  const editingId = draft ? draft.id ?? "new" : null;

  useEffect(() => {
    if (editingId !== null) question.current?.focus();
  }, [editingId]);

  function add() {
    setNotice(""); setDeleting(null);
    setDraft({ pertanyaan: "", jawaban: "", aktif: false,
      urutan: Math.min(32767, Math.max(0, ...rows.map(row => row.urutan)) + 1) });
  }

  function edit(row: FaqRow) {
    setNotice(""); setDeleting(null); setDraft({ ...row });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || busy) return;
    setBusy(true); setNotice("");
    try {
      const result = await simpanFaqAdmin(draft);
      if (!result.ok) { setNotice(result.message); return; }
      setRows(result.rows); setDraft(null); setNotice("Pertanyaan umum berhasil disimpan.");
    } catch { setNotice("Gagal menyimpan pertanyaan. Silakan coba kembali."); }
    finally { setBusy(false); }
  }

  async function remove(id: number) {
    if (busy) return;
    setBusy(true); setNotice("");
    try {
      const result = await hapusFaqAdmin(id);
      if (!result.ok) { setNotice(result.message); return; }
      setRows(result.rows); setDeleting(null);
      if (draft?.id === id) setDraft(null);
      setNotice("Pertanyaan umum berhasil dihapus.");
    } catch { setNotice("Gagal menghapus pertanyaan. Silakan coba kembali."); }
    finally { setBusy(false); }
  }

  return (
    <section className={styles.section} aria-labelledby="faq-admin-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.icon}><CircleHelp size={21} aria-hidden="true" /></span>
          <div><h2 id="faq-admin-title">Pertanyaan Umum</h2>
            <p>Kelola pertanyaan dan jawaban yang ditampilkan pada bagian Bantuan.</p></div>
        </div>
        <button type="button" className={styles.primary} onClick={add} disabled={busy}>
          <Plus size={17} aria-hidden="true" /> Tambah Pertanyaan
        </button>
      </header>
      {draft && <form className={styles.editor} onSubmit={save}>
        <h3>{draft.id ? "Ubah pertanyaan" : "Pertanyaan baru"}</h3>
        <label>Pertanyaan
          <input ref={question} value={draft.pertanyaan} maxLength={255} required
            onChange={event => setDraft({ ...draft, pertanyaan: event.target.value })} />
        </label>
        <label>Jawaban
          <textarea value={draft.jawaban} maxLength={10000} rows={4} required
            onChange={event => setDraft({ ...draft, jawaban: event.target.value })} />
        </label>
        <div className={styles.options}>
          <label>Urutan tampil
            <input type="number" min={0} max={32767} required value={draft.urutan}
              onChange={event => setDraft({ ...draft, urutan: Number(event.target.value) })} />
          </label>
          <label className={styles.check}>
            <input type="checkbox" checked={draft.aktif}
              onChange={event => setDraft({ ...draft, aktif: event.target.checked })} />
            Tampilkan kepada pengguna
          </label>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.outline} onClick={() => setDraft(null)} disabled={busy}>Batal</button>
          <button type="submit" className={styles.primary} disabled={busy}>{busy ? "Menyimpan…" : "Simpan Pertanyaan"}</button>
        </div>
      </form>}
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      <div className={styles.list}>
        {rows.length === 0 && <p>Belum ada pertanyaan umum.</p>}
        {rows.map(row => <article key={row.id} className={styles.row}>
          <div className={styles.rowContent}>
            <div className={styles.meta}><span>Urutan {row.urutan}</span>
              <span className={row.aktif ? styles.active : styles.inactive}>{row.aktif ? "Aktif" : "Nonaktif"}</span></div>
            <h3>{row.pertanyaan}</h3>
            <p>{row.jawaban}</p>
          </div>
          {deleting === row.id ? <div className={styles.confirm}>
            <span>Hapus pertanyaan ini?</span>
            <button type="button" className={styles.outline} disabled={busy} onClick={() => setDeleting(null)}>Batal</button>
            <button type="button" className={styles.primary} disabled={busy} onClick={() => remove(row.id)}>Ya, hapus</button>
          </div> : <div className={styles.actions}>
            <button type="button" className={styles.outline} disabled={busy} onClick={() => edit(row)}>
              <Pencil size={15} aria-hidden="true" /> Ubah
            </button>
            <button type="button" className={styles.outline} disabled={busy} onClick={() => { setDeleting(row.id); setNotice(""); }}>
              <Trash2 size={15} aria-hidden="true" /> Hapus
            </button>
          </div>}
        </article>)}
      </div>
    </section>
  );
}
