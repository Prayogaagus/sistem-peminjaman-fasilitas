import Link from "next/link";
import { keluarAction } from "../actions";
import styles from "../../../../components/(Auth)/AuthPage/AuthPage.module.css";

export default function KeluarPage() {
  return <main className={styles.page}>
    <section className={`${styles.card} ${styles.signOut}`}>
      <h1>Keluar dari akun?</h1>
      <form action={keluarAction}><button className={styles.submit}>Keluar</button></form>
      <Link href="/beranda">Kembali ke beranda</Link>
    </section>
  </main>;
}
