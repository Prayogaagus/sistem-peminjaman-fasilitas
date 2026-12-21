import type { StatusPeminjaman } from "@/generated/prisma/client";
import { labelStatusPeminjaman } from "@/lib/status-peminjaman-admin";
import styles from "./detail-peminjaman.module.css";

export default function StatusPill({ status }: { status: StatusPeminjaman }) {
  return <span className={styles.statusPill} data-status={status}>{labelStatusPeminjaman[status]}</span>;
}
