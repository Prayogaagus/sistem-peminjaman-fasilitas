"use client";

import { useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, MapPin, MessageSquare } from "lucide-react";
import { gantiKataSandiAdmin, simpanProfilAdmin } from "@/app/(Dashboard)/Admin/Profil/actions";
import type { PenggunaRow } from "@/types/venue";
import Button from "../../(User)/Button";
import { TextField } from "../../(User)/Field";
import AccountCard from "../../(User)/ProfileDashboard/AccountCard";
import profileStyles from "../../(User)/ProfileDashboard/ProfileDashboard.module.css";
import styles from "./Profile.module.css";

const tabs = [
  { id: "personal", label: "Informasi Pribadi" },
  { id: "password", label: "Kata Sandi" },
] as const;
type Tab = (typeof tabs)[number]["id"];

const links = [
  { href: "/Admin/DataPeminjaman", label: "Data Peminjaman", icon: ClipboardList },
  { href: "/Admin/JadwalFasilitas", label: "Jadwal Fasilitas", icon: CalendarDays },
  { href: "/Admin/KelolaFasilitas", label: "Kelola Fasilitas", icon: MapPin },
  { href: "/Admin/EvaluasiPeminjaman", label: "Evaluasi", icon: MessageSquare },
];

export default function AdminProfile({ user }: { user: PenggunaRow }) {
  const [tab, setTab] = useState<Tab>("personal");
  const [result, setResult] = useState<Awaited<ReturnType<typeof simpanProfilAdmin>> | null>(null);
  const [pending, startTransition] = useTransition();
  const settings = useRef<HTMLElement>(null);

  function selectTab(next: Tab) {
    if (next === tab) return;
    setTab(next);
    setResult(null);
  }

  function openSettings(next: Tab) {
    selectTab(next);
    settings.current?.scrollIntoView({ block: "start" });
    settings.current?.querySelector<HTMLButtonElement>(`#admin-tab-${next}`)?.focus({ preventScroll: true });
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (pending || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? "personal" : event.key === "End" ? "password" : tab === "personal" ? "password" : "personal";
    selectTab(next);
    settings.current?.querySelector<HTMLButtonElement>(`#admin-tab-${next}`)?.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "");
    setResult(null);
    startTransition(async () => {
      const response = tab === "personal"
        ? await simpanProfilAdmin({ nama: value("nama"), email: value("email"), no_hp: value("no_hp") })
        : await gantiKataSandiAdmin({ lama: value("lama"), baru: value("baru"), ulangi: value("ulangi") });
      setResult(response);
      if (response.ok && tab === "password") form.reset();
    });
  }

  return (
    <div className={`${profileStyles.page} ${styles.page}`}>
      <header className={profileStyles.pageHeading}>
        <p className={profileStyles.eyebrow}>AKUN ADMIN</p>
        <h1>Profil Admin</h1>
        <p>Kelola informasi dan keamanan akun administrator PKPVenue.</p>
      </header>

      <div className={profileStyles.layout}>
        <aside className={profileStyles.sidebar}>
          <AccountCard user={user} admin>
            <Button disabled={pending} fullWidth type="button" onClick={() => openSettings("personal")}>Edit Profil</Button>
            <Button disabled={pending} fullWidth type="button" variant="ghost" onClick={() => openSettings("password")}>Ubah Kata Sandi</Button>
          </AccountCard>
        </aside>

        <div className={profileStyles.content}>
          <section className={profileStyles.panel} ref={settings} aria-labelledby="admin-settings-title">
            <div className={profileStyles.panelTitle}><h2 id="admin-settings-title">Pengaturan Akun</h2></div>
            <div className={profileStyles.lineTabs} role="tablist" aria-label="Pengaturan akun admin">
              {tabs.map(item => (
                <button key={item.id} type="button" role="tab" id={`admin-tab-${item.id}`} aria-selected={tab === item.id}
                  aria-controls="admin-settings-panel" tabIndex={tab === item.id ? 0 : -1} onKeyDown={handleTabKey}
                  aria-disabled={pending || undefined} onClick={() => { if (!pending) selectTab(item.id); }}
                  className={tab === item.id ? profileStyles.lineActive : profileStyles.lineTab}>
                  {item.label}
                </button>
              ))}
            </div>
            <div className={profileStyles.formPanel} id="admin-settings-panel" role="tabpanel" aria-labelledby={`admin-tab-${tab}`}>
              <form key={tab} onSubmit={submit} noValidate aria-busy={pending}>
                {tab === "personal" ? <>
                  <TextField id="admin-name" name="nama" label="Nama lengkap" autoComplete="name" defaultValue={user.nama_lengkap} error={result?.errors?.nama} maxLength={120} required />
                  <TextField id="admin-email" name="email" label="Email" type="email" autoComplete="email" defaultValue={user.email} error={result?.errors?.email} maxLength={160} required />
                  <TextField id="admin-phone" name="no_hp" label="Nomor HP" type="tel" autoComplete="tel" defaultValue={user.no_hp ?? ""} error={result?.errors?.no_hp} maxLength={20} />
                </> : <>
                  <TextField id="admin-password-current" name="lama" label="Kata sandi saat ini" type="password" autoComplete="current-password" error={result?.errors?.lama} required />
                  <TextField id="admin-password-new" name="baru" label="Kata sandi baru" type="password" autoComplete="new-password" hint="Minimal 8 karakter, kombinasi huruf dan angka." error={result?.errors?.baru} required />
                  <TextField id="admin-password-repeat" name="ulangi" label="Ulangi kata sandi baru" type="password" autoComplete="new-password" error={result?.errors?.ulangi} required />
                </>}
                {result && <p className={result.ok ? styles.success : styles.error} role={result.ok ? "status" : "alert"}>{result.message}</p>}
                <Button type="submit" disabled={pending}>{pending ? "Menyimpan…" : "Simpan Perubahan"}</Button>
              </form>
            </div>
          </section>

          <section className={profileStyles.panel} aria-labelledby="admin-shortcuts-title">
            <div className={profileStyles.panelTitle}><h2 id="admin-shortcuts-title">Akses Admin</h2></div>
            <ul className={styles.shortcuts}>
              {links.map(({ href, label, icon: Icon }) => (
                <li key={href}><Link href={href}><span><Icon size={18} aria-hidden="true" /></span>{label}<ArrowRight size={16} aria-hidden="true" /></Link></li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
