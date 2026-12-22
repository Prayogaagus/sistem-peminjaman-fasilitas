import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import Footer from "../../../../components/(User)/Footer";
import Header from "../../../../components/(User)/Header";
import styles from "./layout.module.css";

import { getPenggunaSaatIni } from "@/lib/data/pengguna";
import { getPengaturan } from "@/lib/data/pengaturan";

export default function UserLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<main aria-busy="true">Memuat halaman…</main>}><UserShell>{children}</UserShell></Suspense>;
}

async function UserShell({ children }: Readonly<{ children: ReactNode }>) {
  await connection();
  const [user, settings] = await Promise.all([getPenggunaSaatIni(), getPengaturan()]);
  return (
    <div className={styles.userSite}>
      <Header nama={user?.nama_lengkap} email={user?.email} role={user?.role} />
      <main className={styles.main}>{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
