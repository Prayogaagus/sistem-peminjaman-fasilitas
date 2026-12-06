
import StatisticsCards from "./StatisticsCard";
import RecentBookings from "./RecentBookings";
import TodaySchedule from "./Schedule";
import RecentReviews from "./Reviews";

import styles from "./dashboard.module.css";

export default function Dashboard() {
  return (
    <div className={styles.dashboard}>
      <StatisticsCards />

      <div className={styles.contentGrid}>
        <RecentBookings />

        <div className={styles.sideContent}>
          <TodaySchedule />
          <RecentReviews />
        </div>
      </div>
    </div>
  );
}
