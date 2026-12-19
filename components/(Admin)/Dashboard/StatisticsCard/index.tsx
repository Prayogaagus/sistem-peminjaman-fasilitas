
import Link from "next/link";
import styles from "./statistics.module.css";

const statistics = [
    {
        title: "Total Fasilitas",
        value: "12",
        description: "2 sedang nonaktif",
        href: "/Admin/KelolaFasilitas",
    },
    {
        title: "Menunggu Persetujuan",
        value: "5",
        description: "2 perlu ditinjau",
        href: "/Admin/DataPeminjaman",
    },
    {
        title: "Dipinjam Hari Ini",
        value: "7",
        description: "dari 3 fasilitas",
        href: "/Admin/JadwalFasilitas",
    },
    {
        title: "Evaluasi Belum Ditanggapi",
        value: "20",
        description: "dari 25 evaluasi",
        href: "/Admin/EvaluasiPeminjaman",
    },
];

export default function StatisticsCards() {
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
