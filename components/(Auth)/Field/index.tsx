"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import styles from "./Field.module.css";

type Props = Omit<ComponentProps<"input">, "id"> & { label: string; icon: ReactNode; error?: string; hint?: ReactNode };
export default function Field({ label, icon, error, hint, type = "text", ...props }: Props) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return <div className={styles.field}>
    <label htmlFor={id}>{label}</label>
    <div className={styles.control}>
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <input {...props} id={id} type={isPassword && show ? "text" : type} aria-invalid={error ? true : undefined}
        aria-describedby={[hint && id + "-hint", error && id + "-error"].filter(Boolean).join(" ") || undefined} />
      {isPassword && <button type="button" aria-controls={id} aria-label={(show ? "Sembunyikan " : "Tampilkan ") + label.toLowerCase()} onClick={() => setShow(!show)}>
        {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>}
    </div>
    {hint && <div id={id + "-hint"} className={styles.hint}>{hint}</div>}
    {error && <p id={id + "-error"} className={styles.error}>{error}</p>}
  </div>;
}
