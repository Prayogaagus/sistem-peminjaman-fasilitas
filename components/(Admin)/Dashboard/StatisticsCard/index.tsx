
import Link from "next/link";
import styles from "./statistics.module.css";

export default function StatisticsCards({ stats }: { stats: { total: number; pending: number; active: number; complete: number } }) {
    const statistics = [
        { title: "Total Peminjaman", value: stats.total, description: "Semua permohonan", href: "/Admin/DataPeminjaman" },
        { title: "Menunggu Persetujuan", value: stats.pending, description: "Perlu ditinjau", href: "/Admin/DataPeminjaman" },
        { title: "Peminjaman Aktif", value: stats.active, description: "Disetujui dan berlangsung", href: "/Admin/JadwalFasilitas" },
        { title: "Peminjaman Selesai", value: stats.complete, description: "Penggunaan telah selesai", href: "/Admin/DataPeminjaman/Riwayat" },
    ];
    return (
        <section
            className={styles.statistics}
            aria-label="Ringkasan statistik fasilitas"
        >
            {statistics.map((item) => (
                <Link
                    key={item.title}
                    href={item.href}
                    className={styles.card}
                    aria-label={`${item.title}: ${item.value}. Buka halaman terkait`}
                >
                    <span className={styles.cardTitle}>
                        {item.title}
                    </span>

                    <h2>{item.value}</h2>

                    <p>{item.description}</p>
                </Link>
            ))}
        </section>
    );
}
