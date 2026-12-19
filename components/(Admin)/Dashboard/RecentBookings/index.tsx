
import Link from "next/link";
import styles from "./bookings.module.css";

const bookings = [
    {
        id: "PMJ001",
        borrower: "Evan Mahesa",
        facility: "Taman Sari",
        date: "14 Okt",
        time: "09.00-12.00",
        status: "Menunggu",
    },
    {
        id: "PMJ002",
        borrower: "Agus Prayoga",
        facility: "Taman Wilhelmena",
        date: "15 Okt",
        time: "19.00-22.00",
        status: "Disetujui",
    },
];

type RecentBookingsProps = {
    searchQuery: string;
};

export default function RecentBookings({
    searchQuery,
}: RecentBookingsProps) {
    // Menyaring berdasarkan nama peminjam atau fasilitas
    const filteredBookings = bookings.filter((booking) => {
        const keyword = searchQuery.trim().toLocaleLowerCase("id-ID");

        return (
            booking.borrower.toLocaleLowerCase("id-ID").includes(keyword) ||
            booking.facility.toLocaleLowerCase("id-ID").includes(keyword)
        );
    });

    return (
        <section className={styles.panel}>
            {/* HEADER */}
            <div className={styles.panelHeader}>
                <div>
                    <h2>Permohonan Peminjaman Terbaru</h2>
                    <p>Daftar permohonan fasilitas terbaru</p>
                </div>

                <Link
                    href="/Admin/DataPeminjaman"
                    className={styles.viewAll}
                >
                    Lihat semua
                </Link>
            </div>

            {/* TABLE */}
            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Peminjam</th>
                            <th>Fasilitas</th>
                            <th>Tanggal & Jam</th>
                            <th>Status</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredBookings.length > 0 ? (
                            filteredBookings.map((booking) => (
                                <tr key={booking.id}>
                                    <td className={styles.borrower}>
                                        {booking.borrower}
                                    </td>

                                    <td>{booking.facility}</td>

                                    <td>
                                        <div className={styles.dateTime}>
                                            <span>{booking.date}</span>
                                            <span>{booking.time}</span>
                                        </div>
                                    </td>

                                    <td>
                                        <span
                                            className={`${styles.status} ${
                                                booking.status === "Menunggu"
                                                    ? styles.pending
                                                    : booking.status === "Disetujui"
                                                    ? styles.approved
                                                    : styles.rejected
                                            }`}
                                        >
                                            {booking.status}
                                        </span>
                                    </td>

                                    <td>
                                        <Link
                                            href={`/Admin/DataPeminjaman/${booking.id}`}
                                            className={styles.reviewButton}
                                            aria-label={`Tinjau permohonan ${booking.id}`}
                                        >
                                            Tinjau
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan={5}
                                    className={styles.emptyResult}
                                >
                                    Tidak ada permohonan yang cocok dengan pencarian.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
