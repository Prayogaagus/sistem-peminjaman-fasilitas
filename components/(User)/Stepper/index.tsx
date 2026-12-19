"use client";

import { Check } from "lucide-react";
import styles from "./Stepper.module.css";

const labels = ["Data Peminjam", "Data Acara", "Jadwal", "Tinjau & Kirim"];

type StepperProps = {
  currentStep: number;
  furthestStep: number;
  onStepChange: (step: number) => void;
};

export default function Stepper({ currentStep, furthestStep, onStepChange }: StepperProps) {
  return (
    <aside aria-label="Tahapan pengajuan peminjaman" className={styles.stepper}>
      <div className={styles.intro}>
        <span className={styles.eyebrow}>Peminjaman baru</span>
        <h1>Ajukan peminjaman</h1>
        <p>Lengkapi data berikut. Permohonan diproses admin maksimal 2 hari kerja.</p>
      </div>
      <p className={styles.mobileProgress}>Langkah {currentStep} dari 4 <span>·</span> {labels[currentStep - 1]}</p>
      <ol className={styles.steps}>
        {labels.map((label, index) => {
          const step = index + 1;
          const complete = step < furthestStep;
          const active = step === currentStep;
          const canVisit = step <= furthestStep;
          return (
            <li className={styles.stepItem} key={label}>
              <button
                aria-current={active ? "step" : undefined}
                aria-label={`Langkah ${step}: ${label}${complete ? ", selesai" : active ? ", sedang diisi" : ", belum diisi"}`}
                className={`${styles.stepButton} ${active ? styles.active : ""} ${complete ? styles.complete : ""}`}
                disabled={!canVisit || active}
                onClick={() => onStepChange(step)}
                type="button"
              >
                <span className={styles.marker}>{complete ? <Check aria-hidden="true" size={16} strokeWidth={2} /> : step}</span>
                <span className={styles.copy}>
                  <strong>{label}</strong>
                  <small>{complete ? "Selesai" : active ? "Sedang diisi" : "Belum diisi"}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
