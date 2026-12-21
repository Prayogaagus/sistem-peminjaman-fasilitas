
import Link from "next/link";
import styles from "./schedule.module.css";

import type { dashboardAdmin } from "@/lib/data/admin/peminjaman";

export default function TodaySchedule({ schedules }: { schedules: Awaited<ReturnType<typeof dashboardAdmin>>["schedules"] }) {
  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2>Jadwal hari ini</h2>

        <Link
          href="/Admin/JadwalFasilitas"
          className={styles.viewAll}
        >
          Lihat semua
        </Link>
      </div>

      <div className={styles.scheduleList}>
        {schedules.map((schedule) => (
          <article
            key={schedule.id}
            className={styles.scheduleItem}
          >
            <span className={styles.time}>
              {schedule.startTime} - {schedule.endTime}
            </span>

            <div className={styles.scheduleInfo}>
              <strong>{schedule.facility}</strong>
              <p>{schedule.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
