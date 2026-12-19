
import type { ReactNode } from "react";
import ConditionalNavbar from "../../../../components/(Admin)/Navbar/ConditionalNavbar";
import styles from "./layout.module.css";

export default function AdminLayout({
    children,
}: Readonly<{
    children: ReactNode;
}>) {
    return (
        <div className={styles.adminLayout}>
            <div className={styles.mainContent}>
                <ConditionalNavbar />

                <main className={styles.pageContent}>
                    {children}
                </main>
            </div>
        </div>
    );
}
