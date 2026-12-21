import type { FormEvent } from "react";
import type { StatusPeminjaman } from "@/generated/prisma/client";
import { labelStatusPeminjaman, tujuanStatusAdmin, type TujuanStatusAdmin } from "@/lib/status-peminjaman-admin";
import Button from "../../../(User)/Button";
import { TextareaField } from "../../../(User)/Field";
import Modal from "../../../(User)/Modal";
import StatusPill from "./StatusPill";
import styles from "./detail-peminjaman.module.css";

type Props = {
  current: StatusPeminjaman; decision?: TujuanStatusAdmin; status: TujuanStatusAdmin | ""; reason: string;
  error: string; pending: boolean; trigger: HTMLElement;
  onStatus: (value: TujuanStatusAdmin) => void; onReason: (value: string) => void;
  onClose: () => void; onSave: (event: FormEvent<HTMLFormElement>) => void;
};

export default function StatusChangeDialog({ current, decision, status, reason, error, pending, trigger, onStatus, onReason, onClose, onSave }: Props) {
  const releasesSlots = status === "ditolak" || status === "dibatalkan";
  const isCorrection = current === "berlangsung" || current === "selesai";
  return (
    <Modal titleId="booking-decision-title" width={560} onClose={onClose} returnFocus={trigger}>
      <form className={styles.decisionDialog} onSubmit={onSave} noValidate aria-busy={pending}>
        <h2 id="booking-decision-title">{decision ? `Konfirmasi ${decision === "disetujui" ? "Persetujuan" : "Penolakan"}` : "Ganti Status"}</h2>
        <div className={styles.currentStatus} tabIndex={0} aria-label={`Status saat ini ${labelStatusPeminjaman[current]}`}>
          Status saat ini <StatusPill status={current} />
        </div>
        {decision ? (
          <p>Status baru <strong>{labelStatusPeminjaman[decision]}</strong></p>
        ) : (
          <fieldset className={styles.statusChoices} disabled={pending}>
            <legend>Status baru</legend>
            {tujuanStatusAdmin[current].map(value => (
              <label key={value}>
                <input name="status-baru" type="radio" value={value} checked={status === value} onChange={() => onStatus(value)} required />
                <StatusPill status={value} />
              </label>
            ))}
          </fieldset>
        )}
        {isCorrection && <p className={styles.decisionWarning}>Pembatalan ini mengoreksi peminjaman yang sudah berjalan. Struk yang sudah terbit tetap tersimpan.</p>}
        {releasesSlots && <p className={styles.decisionWarning}>Jadwal akan dilepas dan dapat dipesan kembali.</p>}
        <TextareaField id="booking-dialog-reason" label={releasesSlots ? "Alasan" : "Catatan"}
          hint={status === "ditolak" ? "Minimal 5 karakter." : undefined} rows={3}
          required={releasesSlots} disabled={pending} maxLength={300} value={reason} onChange={event => onReason(event.target.value)} />
        {error && <p className={styles.decisionError} role="alert">{error}</p>}
        <div className={styles.actionButtons}>
          <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>Batal</Button>
          <Button type="submit" disabled={!status || pending}>{pending ? "Menyimpan…" : "Simpan"}</Button>
        </div>
      </form>
    </Modal>
  );
}
