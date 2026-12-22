"use client";

import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { keluarAction } from "@/app/(Auth)/actions";
import styles from "./Header.module.css";

export default function AccountMenu({ nama, email, role, mobile = false, onNavigate }: {
  nama: string; email?: string; role?: "admin" | "peminjam"; mobile?: boolean; onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const initials = nama.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join("").toUpperCase();

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function close() { setOpen(false); onNavigate(); }

  return <div ref={root} className={`${styles.accountRoot} ${mobile ? styles.accountMobile : ""}`}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <button ref={trigger} type="button" className={styles.accountTrigger} aria-expanded={open}
      aria-controls={id} aria-label={`Menu akun ${nama}`} onClick={() => setOpen(value => !value)}>
      <span className={styles.accountAvatar} aria-hidden="true">{initials}</span>
      <span className={styles.accountLabel}>{nama}</span>
      <ChevronDown className={styles.accountChevron} size={17} aria-hidden="true" />
    </button>
    <div id={id} className={styles.accountMenu} hidden={!open}>
      <div className={styles.accountIdentity}>
        <span className={styles.accountAvatar} aria-hidden="true">{initials}</span>
        <div><strong>{nama}</strong>{email && <span>{email}</span>}</div>
      </div>
      <Link className={styles.accountItem} href={role === "admin" ? "/Admin/Profil" : "/profil"} onClick={close}>
        <UserRound size={19} aria-hidden="true" />{role === "admin" ? "Profil Admin" : "Profil Saya"}
      </Link>
      {role === "admin" && <Link className={styles.accountItem} href="/Admin" onClick={close}>
        <LayoutDashboard size={19} aria-hidden="true" />Dashboard Admin
      </Link>}
      <form className={styles.accountLogout} action={keluarAction}>
        <button className={styles.accountItem} type="submit"><LogOut size={19} aria-hidden="true" />Keluar</button>
      </form>
    </div>
  </div>;
}
