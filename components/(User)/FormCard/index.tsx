"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "./FormCard.module.css";

type FormCardProps = {
  step: number;
  title: string;
  children: ReactNode;
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  busy?: boolean;
  disabled?: boolean;
};

export default function FormCard({ step, title, children, onBack, onNext, nextLabel = "Selanjutnya", busy = false, disabled = false }: FormCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  return (
    <form aria-labelledby="form-step-title" className={styles.card} noValidate onSubmit={(event) => { event.preventDefault(); if (!disabled) onNext(); }}>
      <header className={styles.header}>
        <span className={styles.number}>{step}</span>
        <div><p>Langkah {step} dari 4</p><h2 id="form-step-title" ref={headingRef} tabIndex={-1}>{title}</h2></div>
      </header>
      <div aria-label={`Progres ${step} dari 4 langkah`} className={styles.progress}>
        {[1, 2, 3, 4].map((segment) => <span className={segment <= step ? styles.filled : ""} key={segment} />)}
      </div>
      <div className={styles.content}>{children}</div>
      <footer className={styles.actions}>
        {onBack ? <button className={styles.back} onClick={onBack} type="button"><ArrowLeft aria-hidden="true" size={16} />Kembali</button> : <span className={styles.backPlaceholder} />}
        <button className={styles.next} disabled={disabled || busy} type="submit">{busy ? "Mengirim…" : nextLabel}<ArrowRight aria-hidden="true" size={16} /></button>
      </footer>
    </form>
  );
}
