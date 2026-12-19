import Link from "next/link";
import styles from "./AuthSwitch.module.css";

export default function AuthSwitch({ mode }: { mode: "masuk" | "daftar" }) {
  return <nav className={styles.switch} aria-label="Akses akun">
    <Link href="/masuk" aria-current={mode === "masuk" ? "page" : undefined}>Masuk</Link>
    <Link href="/daftar" aria-current={mode === "daftar" ? "page" : undefined}>Daftar</Link>
  </nav>;
}
