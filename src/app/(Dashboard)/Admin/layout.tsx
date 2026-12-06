
import Sidebar from "../../../../components/(Admin)/Sidebar";
import Navbar from "../../../../components/(Admin)/Navbar";
import styles from "./layout.module.css";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={styles.adminLayout}>
      <Sidebar />

      <div className={styles.mainContainer}>
        <Navbar />

        <main className={styles.mainContent}>
          {children}
        </main>
      </div>
    </div>
  );
}
