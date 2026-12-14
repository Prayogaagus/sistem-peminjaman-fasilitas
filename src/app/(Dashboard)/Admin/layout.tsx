import Sidebar from "../../../../components/(Admin)/Sidebar";
import Navbar from "../../../../components/(Admin)/Navbar";
import styles from "./layout.module.css";
import ConditionalNavbar from "../../../../components/(Admin)/Navbar/ConditionalNavbar";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={styles.adminLayout}>
      <Sidebar />

      <div className={styles.mainContent}>
        <ConditionalNavbar />

        <main className={styles.pageContent}>
          {children}
        </main>
      </div>
    </div>
  );
}