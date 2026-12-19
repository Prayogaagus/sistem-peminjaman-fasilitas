import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Field.module.css";

type CommonFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
};

type TextFieldProps = CommonFieldProps & InputHTMLAttributes<HTMLInputElement>;
type SelectFieldProps = CommonFieldProps & SelectHTMLAttributes<HTMLSelectElement> & {
  options: Array<{ value: string | number; label: string }>;
  placeholder?: string;
};
type TextareaFieldProps = CommonFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>;

function FieldFrame({ id, label, error, hint, required, children }: CommonFieldProps & { children: ReactNode }) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>{label}{required ? <span aria-hidden="true"> *</span> : null}</label>
      {children}
      {hint ? <p className={styles.hint} id={hintId}>{hint}</p> : null}
      {error ? <p className={styles.error} id={errorId} role="alert">{error}</p> : null}
    </div>
  );
}

export function TextField({ id, label, error, hint, required, ...props }: TextFieldProps) {
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <FieldFrame error={error} hint={hint} id={id} label={label} required={required}>
      <input aria-describedby={describedBy} aria-invalid={Boolean(error)} className={styles.control} id={id} required={required} {...props} />
    </FieldFrame>
  );
}

export function SelectField({ id, label, error, hint, required, options, placeholder = "Pilih", ...props }: SelectFieldProps) {
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <FieldFrame error={error} hint={hint} id={id} label={label} required={required}>
      <span className={styles.selectWrap}>
        <select aria-describedby={describedBy} aria-invalid={Boolean(error)} className={styles.control} id={id} required={required} {...props}>
          <option value="">{placeholder}</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <ChevronDown aria-hidden="true" className={styles.chevron} size={17} strokeWidth={1.8} />
      </span>
    </FieldFrame>
  );
}

export function TextareaField({ id, label, error, hint, required, ...props }: TextareaFieldProps) {
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <FieldFrame error={error} hint={hint} id={id} label={label} required={required}>
      <textarea aria-describedby={describedBy} aria-invalid={Boolean(error)} className={styles.control} id={id} required={required} {...props} />
    </FieldFrame>
  );
}
