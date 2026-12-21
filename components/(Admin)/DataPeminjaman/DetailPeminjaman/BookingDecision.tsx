"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { putuskanPeminjaman } from "@/app/(Dashboard)/Admin/actions";
import type { StatusPeminjaman } from "@/generated/prisma/client";
import { labelStatusPeminjaman, type TujuanStatusAdmin } from "@/lib/status-peminjaman-admin";
import Button from "../../../(User)/Button";
import DecisionForm from "./DecisionForm";
import StatusChangeDialog from "./StatusChangeDialog";
import styles from "./detail-peminjaman.module.css";

type Dialog = { current: StatusPeminjaman; decision?: TujuanStatusAdmin; trigger: HTMLElement };

export default function BookingDecision({ id, status, note }: { id: number; status: StatusPeminjaman; note: string | null }) {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [reason, setReason] = useState("");
  const [newStatus, setNewStatus] = useState<TujuanStatusAdmin | "">("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [pending, startTransition] = useTransition();
  const saving = useRef(false);
  const changeAction = useRef<HTMLDivElement>(null);
  const waiting = status === "menunggu";
  const close = useCallback(() => {
    if (!saving.current) setDialog(null);
  }, []);
  useEffect(() => {
    if (toast && !pending) changeAction.current?.querySelector("button")?.focus();
  }, [toast, pending]);

  function open(trigger: HTMLElement, decision?: TujuanStatusAdmin) {
    if (!decision) setReason("");
    setNewStatus(decision ?? "");
    setError("");
    setToast("");
    setDialog({ current: status, decision, trigger });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialog || !newStatus || saving.current) return;
    saving.current = true;
    setError("");
    startTransition(async () => {
      try {
        const result = await putuskanPeminjaman({ id, status: newStatus, statusSebelumnya: dialog.current, alasan: reason });
        if (!result.ok) {
          setError(result.message);
          return;
        }
        setDialog(null);
        setReason("");
        setToast(`Status diperbarui menjadi ${labelStatusPeminjaman[result.status]}.`);
      } catch {
        setError("Status belum bisa disimpan. Silakan coba lagi.");
      } finally {
        saving.current = false;
      }
    });
  }

  return (
    <section className={styles.actionCard} aria-labelledby="decision-title">
      <h3 id="decision-title">Keputusan admin</h3>
      {waiting ? (
        <DecisionForm reason={reason} onReason={setReason} pending={pending} onDecision={open} />
      ) : (
        <p className={styles.adminNote}><strong>Catatan admin</strong><span>{note ?? "Belum ada catatan."}</span></p>
      )}
      <div className={styles.actionButtons} ref={changeAction}>
        <Button type="button" variant="ghost" disabled={pending} onClick={event => open(event.currentTarget)}>Ganti Status</Button>
      </div>
      {!waiting && <small>Gunakan jika ada perubahan atau koreksi</small>}
      <div role="status" className={toast ? styles.statusToast : undefined}>{toast}</div>

      {dialog && (
        <StatusChangeDialog {...dialog} status={newStatus} reason={reason} pending={pending} error={error}
          onStatus={setNewStatus} onReason={setReason} onClose={close} onSave={save} />
      )}
    </section>
  );
}
