
import Link from "next/link";
import styles from "./schedule.module.css";

const schedules = [
  {
    id: "JDW001",
    time: "13.00 - 15.00",
    facility: "Taman Sari",
    description: "Ceremony Honda - Angga Putra",
  },
  {
    id: "JDW002",
    time: "13.00 - 15.00",
    facility: "Aula Pertemuan",
    description: "Rapat Koordinasi E Pangking - Ari Putra",
  },
];

export default function TodaySchedule() {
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
              {schedule.time}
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
