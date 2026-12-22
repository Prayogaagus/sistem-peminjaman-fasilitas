
import Link from "next/link";
import styles from "./bookings.module.css";

import type { Booking } from "../../DataPeminjaman/types";

type RecentBookingsProps = {
    searchQuery: string;
    bookings: Booking[];
};

export default function RecentBookings({
    searchQuery, bookings,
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
                                            <span>{new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(booking.date))}</span>
                                            <span>{booking.startTime} - {booking.endTime}</span>
                                        </div>
                                    </td>

                                    <td>
                                        <span
                                            className={`${styles.status} ${
                                                booking.status === "Menunggu"
                                                    ? styles.pending
                                                    : booking.status === "Disetujui"
                                                    ? styles.approved
                                                    : booking.status === "Ditolak" || booking.status === "Dibatalkan"
                                                    ? styles.rejected
                                                    : booking.status === "Selesai"
                                                    ? styles.completed
                                                    : styles.ongoing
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
