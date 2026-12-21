
import { Suspense, type ReactNode } from "react";
import { wajibAdmin } from "@/lib/data/admin/akses";
import ConditionalNavbar from "../../../../components/(Admin)/Navbar/ConditionalNavbar";
import styles from "./layout.module.css";

export default function AdminLayout({
    children,
}: Readonly<{
    children: ReactNode;
}>) {
    return <Suspense><AdminShell>{children}</AdminShell></Suspense>;
}

async function AdminShell({ children }: { children: ReactNode }) {
    await wajibAdmin();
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
