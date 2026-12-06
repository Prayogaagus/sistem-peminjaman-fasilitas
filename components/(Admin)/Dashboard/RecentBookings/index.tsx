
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

export default function RecentBookings() {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>Permohonan Peminjaman Terbaru</h2>

        <Link
          href="/admin/DataPeminjaman"
          className={styles.viewAll}
        >
          Lihat semua
        </Link>
      </div>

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
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.borrower}</td>
                <td>{booking.facility}</td>
                <td>
                  {booking.date} . {booking.time}
                </td>
                <td>{booking.status}</td>
                <td>
                  <Link
                    href={`/admin/DataPeminjaman/${booking.id}`}
                    className={styles.reviewButton}
                  >
                    Tinjau
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
