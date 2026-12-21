import { FaWhatsapp } from "react-icons/fa";
import styles from "./detail-peminjaman.module.css";

export default function ContactCard({ name, phone, whatsapp }: { name: string; phone: string; whatsapp: string | null }) {
  return (
    <section className={styles.actionCard} aria-labelledby="contact-title">
      <h3 id="contact-title">Hubungi peminjam</h3>
      <p className={styles.contactDetails}><strong>{name}</strong><span>{phone || "—"}</span></p>
      {whatsapp ? (
        <a className={styles.whatsappButton} href={whatsapp} target="_blank" rel="noopener noreferrer">
          <FaWhatsapp aria-hidden="true" /> Hubungi via WhatsApp
        </a>
      ) : (
        <span className={styles.whatsappUnavailable} tabIndex={0} title="Nomor HP tidak valid" aria-label="Hubungi via WhatsApp. Nomor HP tidak valid">
          <button className={styles.whatsappButton} type="button" disabled>
            <FaWhatsapp aria-hidden="true" /> Hubungi via WhatsApp
          </button>
        </span>
      )}
    </section>
  );
}
