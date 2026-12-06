
import styles from "./statistics.module.css";

const statistics = [
  {
    title: "Total Fasilitas",
    value: "12",
    description: "2 sedang nonaktif",
  },
  {
    title: "Menunggu Persetujuan",
    value: "5",
    description: "2 perlu ditinjau",
  },
  {
    title: "Dipinjam Hari Ini",
    value: "7",
    description: "dari 3 fasilitas",
  },
  {
    title: "Evaluasi Belum Ditanggapi",
    value: "20",
    description: "dari 25 evaluasi",
  },
];

export default function StatisticsCards() {
  return (
    <section className={styles.statistics}>
      {statistics.map((item) => (
        <article
          key={item.title}
          className={styles.card}
        >
          <div className={styles.cardHeader}>
            <span>{item.title}</span>
            <span className={styles.arrow}>↗</span>
          </div>

          <h2>{item.value}</h2>

          <p>{item.description}</p>
        </article>
      ))}
    </section>
  );
}
