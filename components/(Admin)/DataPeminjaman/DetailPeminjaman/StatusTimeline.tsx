import type { StatusPeminjaman } from "@/generated/prisma/client";
import StatusPill from "./StatusPill";
import styles from "./detail-peminjaman.module.css";

type Entry = { id: number; date: string; from: StatusPeminjaman | null; to: StatusPeminjaman; actor: string; note: string | null };
const logDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

export default function StatusTimeline({ entries }: { entries: Entry[] }) {
  return (
    <section className={styles.infoCard} aria-labelledby="riwayat-status-title">
      <div className={styles.sectionHeading}>
        <span className={styles.sectionNumber} aria-hidden="true">04</span>
        <h3 id="riwayat-status-title">Riwayat Status</h3>
      </div>
      {entries.length ? (
        <ol className={styles.statusHistory}>
          {entries.map(entry => (
            <li key={entry.id}>
              <div className={styles.historyStatuses}>
                {entry.from && <><StatusPill status={entry.from} /><span aria-label="berubah menjadi">→</span></>}
                <StatusPill status={entry.to} />
              </div>
              <span className={styles.historyMeta}><time dateTime={entry.date}>{logDate.format(new Date(entry.date))} WIB</time> · {entry.actor}</span>
              {entry.note && <p>{entry.note}</p>}
            </li>
          ))}
        </ol>
      ) : <p className={styles.emptyText}>Belum ada riwayat status.</p>}
    </section>
  );
}
