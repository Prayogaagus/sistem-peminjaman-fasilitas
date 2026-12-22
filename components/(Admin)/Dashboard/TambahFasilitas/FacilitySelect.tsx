"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import styles from "./add-form.module.css";

type Option = { value: string | number; label: string };

export default function FacilitySelect({ id, name, label, options, defaultValue = "", placeholder, required, error, onValueChange }: {
  id: string; name: string; label: string; options: Option[]; defaultValue?: string;
  placeholder?: string; required?: boolean; error?: string; onValueChange?: () => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const items = placeholder ? [{ value: "", label: placeholder }, ...options] : options;
  const selected = items.findIndex(item => String(item.value) === value);

  function show() {
    setActive(Math.max(0, selected));
    setOpen(true);
  }

  function choose(index: number) {
    const item = items[index];
    if (!item || item.value === "") return;
    setValue(String(item.value));
    setOpen(false);
    onValueChange?.();
    trigger.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const scrollArea = root.current?.closest<HTMLElement>("[data-facility-scroll]");
    const menu = list.current;
    if (scrollArea && menu) {
      const overflow = menu.getBoundingClientRect().bottom - scrollArea.getBoundingClientRect().bottom;
      if (overflow > 0) scrollArea.scrollTop += overflow + 8;
    }
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    const menu = list.current;
    const option = menu?.children[active] as HTMLElement | undefined;
    if (!menu || !option) return;
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = option.offsetTop + option.offsetHeight - menu.clientHeight;
  }, [active, open]);

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); return; }
    if (event.key === "Tab") { setOpen(false); return; }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) { show(); return; }
      setActive(index => Math.max(0, Math.min(items.length - 1, index + (event.key === "ArrowDown" ? 1 : -1))));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      if (!open) show();
      setActive(event.key === "Home" ? 0 : items.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(active); else show();
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const index = items.findIndex(item => item.label.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()));
      if (index >= 0) { event.preventDefault(); if (!open) show(); setActive(index); }
    }
  }

  return <div className={styles.field} ref={root}>
    <label id={`${id}-label`} htmlFor={`${id}-trigger`}>{label}{required && <span aria-hidden="true"> *</span>}</label>
    <select id={id} name={name} value={value} required={required} hidden aria-hidden="true" tabIndex={-1}
      onChange={event => { setValue(event.target.value); onValueChange?.(); }}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
    </select>
    <div className={styles.selectRoot}>
      <button ref={trigger} id={`${id}-trigger`} type="button" role="combobox" className={styles.selectTrigger}
        aria-labelledby={`${id}-label ${id}-value`} aria-expanded={open} aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined} aria-required={required}
        aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
        onKeyDown={handleKey} onBlur={() => setOpen(false)} onClick={() => open ? setOpen(false) : show()}>
        <span id={`${id}-value`} className={value ? undefined : styles.selectPlaceholder}>{items[selected]?.label ?? placeholder}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      {open && <div ref={list} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`}
        className={styles.selectMenu}>
        {items.map((item, index) => <div key={item.value} id={`${id}-option-${index}`} role="option"
          aria-selected={index === selected} aria-disabled={item.value === "" || undefined}
          className={`${styles.selectOption} ${index === active ? styles.selectActive : ""}`}
          onMouseDown={event => event.preventDefault()} onMouseEnter={() => setActive(index)} onClick={() => choose(index)}>
          {item.label}{index === selected && value && <Check size={16} aria-hidden="true" />}
        </div>)}
      </div>}
    </div>
    {error && <p className={styles.error} id={`${id}-error`} role="alert">{error}</p>}
  </div>;
}
