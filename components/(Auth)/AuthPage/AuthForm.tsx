"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Building2, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import { daftarAction, masukAction } from "@/app/(Auth)/actions";
import Field from "../Field";
import styles from "./AuthPage.module.css";

export default function AuthForm({ mode, next }: { mode: "masuk" | "daftar"; next?: string }) {
  const register = mode === "daftar";
  const [state, action, pending] = useActionState(register ? daftarAction : masukAction, {});
  const form = useRef<HTMLFormElement>(null);
  const errors = state.errors ?? {};
  useEffect(() => {
    if (state.errors || state.message) {
      const first = form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
      first?.focus();
    }
  }, [state]);
  return <>
    <form className={styles.form} action={action} ref={form} noValidate>
      {next && <input name="next" type="hidden" value={next} />}
      {state.message && <p className={styles.error} tabIndex={-1} role="alert">{state.message}</p>}
      {register && <Field label="Nama lengkap" name="nama_lengkap" autoComplete="name" maxLength={120} required
        placeholder="Masukkan nama lengkap Anda" icon={<UserRound size={18} />} error={errors.nama_lengkap} defaultValue={state.values?.nama_lengkap} />}
      <Field label="Email" name="email" type="email" autoComplete={register ? "email" : "username"} required
        placeholder="nama@email.com" icon={<Mail size={18} />} error={errors.email} defaultValue={state.values?.email} />
      {register && <div className={styles.fields}>
        <Field label="Nomor HP" name="no_hp" type="tel" autoComplete="tel" required
          placeholder="081234567890" icon={<Phone size={18} />} error={errors.no_hp} defaultValue={state.values?.no_hp} />
        <Field label="Instansi (opsional)" name="instansi" autoComplete="organization" maxLength={160}
          placeholder="Nama instansi" icon={<Building2 size={18} />} error={errors.instansi} defaultValue={state.values?.instansi} />
      </div>}
      <Field label="Kata sandi" name="password" type="password" autoComplete={register ? "new-password" : "current-password"} required
        placeholder={register ? "Buat kata sandi" : "Masukkan kata sandi"} icon={<LockKeyhole size={18} />}
        hint={register ? "Minimal 8 karakter, kombinasi huruf dan angka." : undefined} error={errors.password} />
      {register ? <>
        <Field label="Ulangi kata sandi" name="ulangi" type="password" autoComplete="new-password" required
          placeholder="Ulangi kata sandi" icon={<LockKeyhole size={18} />} error={errors.ulangi} />
        <label className={styles.check}>
          <input name="setuju" type="checkbox" required aria-invalid={errors.setuju ? true : undefined}
            aria-describedby={errors.setuju ? "setuju-error" : undefined} />
          <span>Saya menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi PKPVenue.</span>
        </label>
        {errors.setuju && <p className={styles.error} id="setuju-error">{errors.setuju}</p>}
      </> : <div className={styles.options}>
        <label className={styles.check}><input name="ingat" type="checkbox" /> <span>Ingat saya</span></label>
        <Link href="/beranda#bantuan">Lupa kata sandi?</Link>
      </div>}
      <button className={styles.submit} aria-busy={pending} disabled={pending}>
        {pending ? (register ? "Membuat akun…" : "Sedang masuk…") : register ? "Buat Akun" : "Masuk"}
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </form>
    <p className={styles.switchPrompt}>{register ? <>Sudah punya akun? <Link href="/masuk">Masuk</Link></> :
      <>Belum punya akun? <Link href="/daftar">Daftar sekarang</Link></>}</p>
  </>;
}
