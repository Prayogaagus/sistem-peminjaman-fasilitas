
import StatisticsCards from "./StatisticsCard";
import RecentBookings from "./RecentBookings";
import TodaySchedule from "./Schedule";
import RecentReviews from "./Reviews";

import styles from "./dashboard.module.css";

export default function Dashboard() {
  return (
    <main className={styles.dashboard}>
      {/* Bagian statistik */}
      <StatisticsCards />

      {/* Bagian konten utama */}
      <div className={styles.dashboardContent}>
        {/* Tabel peminjaman terbaru */}
        <div className={styles.bookingsSection}>
          <RecentBookings />
        </div>

        {/* Panel sebelah kanan */}
        <div className={styles.dashboardSidebar}>
          <TodaySchedule />
          <RecentReviews />
        </div>
      </div>
    </main>
  );
}
