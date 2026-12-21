import Button from "../../../(User)/Button";
import { TextareaField } from "../../../(User)/Field";
import styles from "./detail-peminjaman.module.css";

type Props = { reason: string; onReason: (value: string) => void; onDecision: (trigger: HTMLButtonElement, status: "disetujui" | "ditolak") => void; pending: boolean };

export default function DecisionForm({ reason, onReason, onDecision, pending }: Props) {
  return (
    <>
      <TextareaField id="booking-reason" label="Alasan / catatan" hint="Alasan penolakan minimal 5 karakter."
        rows={3} maxLength={300} value={reason} onChange={event => onReason(event.target.value)} disabled={pending} />
      <div className={styles.actionButtons}>
        <Button type="button" disabled={pending} onClick={event => onDecision(event.currentTarget, "disetujui")}>Setujui</Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={event => onDecision(event.currentTarget, "ditolak")}>Tolak</Button>
      </div>
    </>
  );
}
