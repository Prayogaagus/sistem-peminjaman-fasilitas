import styles from "./StatusPill.module.css";

export type BookingStatus =
  | "berlangsung"
  | "disetujui"
  | "menunggu"
  | "selesai"
  | "dibatalkan"
  | "ditolak";

const statusLabels: Record<BookingStatus, string> = {
  berlangsung: "Berlangsung",
  disetujui: "Disetujui",
  menunggu: "Menunggu",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
  ditolak: "Ditolak",
};

type StatusPillProps = {
  status: BookingStatus;
  label?: string;
};

export default function StatusPill({ status, label }: StatusPillProps) {
  return (
    <span className={`${styles.pill} ${styles[status]}`}>
      {label ?? statusLabels[status]}
    </span>
  );
}
