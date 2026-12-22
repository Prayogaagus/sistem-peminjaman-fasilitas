"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import styles from "./EventTypeField.module.css";

type Props = {
  options: Array<{ value: number; label: string }>;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

export default function EventTypeField({ options, value, error, onChange }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.findIndex((option) => String(option.value) === value);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function show() {
    setActive(Math.max(0, selected));
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(String(option.value));
    setOpen(false);
    trigger.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false);
      if (event.key === "Escape" && open) event.preventDefault();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) show();
      else setActive((current) => Math.max(0, Math.min(options.length - 1, current + (event.key === "ArrowDown" ? 1 : -1))));
    } else if (open && (event.key === "Home" || event.key === "End")) {
      event.preventDefault();
      setActive(event.key === "Home" ? 0 : Math.max(0, options.length - 1));
    } else if (open && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      choose(active);
    }
  }

  useEffect(() => {
    const list = menu.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!list || !item) return;
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
    }
  }, [active, open]);

  return (
    <div className={styles.field} ref={root}>
      <label className={styles.label} htmlFor="jenis_acara_id">Jenis acara <span aria-hidden="true">*</span></label>
      <div className={styles.selectWrap}>
      <button
        ref={trigger}
        type="button"
        id="jenis_acara_id"
        role="combobox"
        aria-expanded={open}
        aria-controls="jenis_acara_listbox"
        aria-haspopup="listbox"
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "jenis_acara_id-error" : undefined}
        aria-activedescendant={open && options[active] ? `jenis_acara_option_${active}` : undefined}
        className={styles.trigger}
        onClick={() => open ? setOpen(false) : show()}
        onKeyDown={handleKeyDown}
      >
        <span className={selected < 0 ? styles.placeholder : undefined}>{options[selected]?.label ?? "Pilih jenis acara"}</span>
        <ChevronDown aria-hidden="true" size={18} strokeWidth={1.8} className={open ? styles.rotated : undefined} />
      </button>
      {open && (
        <ul ref={menu} className={styles.menu} id="jenis_acara_listbox" role="listbox" aria-label="Jenis acara">
          {options.length === 0 ? <li className={styles.empty}>Jenis acara belum tersedia.</li> : options.map((option, index) => (
            <li key={option.value} role="option" id={`jenis_acara_option_${index}`} aria-selected={index === selected}
              className={`${styles.option} ${index === active ? styles.active : ""}`}
              onMouseEnter={() => setActive(index)} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(index)}>
              <span>{option.label}</span>{index === selected && <Check aria-hidden="true" size={16} />}
            </li>
          ))}
        </ul>
      )}
      </div>
      {error && <p className={styles.error} id="jenis_acara_id-error" role="alert">{error}</p>}
    </div>
  );
}
