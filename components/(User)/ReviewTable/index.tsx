import styles from "./ReviewTable.module.css";

export type ReviewTableRow = { label: string; value: string; highlight?: boolean };

export default function ReviewTable({ rows }: { rows: ReviewTableRow[] }) {
  return (
    <dl className={styles.table}>
      {rows.map((row) => (
        <div className={styles.row} key={row.label}>
          <dt>{row.label}</dt>
          <dd className={row.highlight ? styles.highlight : ""}>{row.value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
