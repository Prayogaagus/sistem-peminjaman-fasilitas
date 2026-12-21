import type { StatusPeminjaman } from "@/generated/prisma/client";
import BookingDecision from "./BookingDecision";
import ContactCard from "./ContactCard";
import styles from "./detail-peminjaman.module.css";

type Props = { id: number; status: StatusPeminjaman; note: string | null; name: string; phone: string; whatsapp: string | null };

export default function ActionPanel({ id, status, note, name, phone, whatsapp }: Props) {
  return (
    <div className={styles.actionPanel}>
      <ContactCard name={name} phone={phone} whatsapp={whatsapp} />
      <BookingDecision id={id} status={status} note={note} />
    </div>
  );
}
