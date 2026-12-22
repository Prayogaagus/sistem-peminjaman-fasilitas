import { Clock3, MessageCircle } from "lucide-react";
import type { FaqRow } from "@/types/venue";
import Button from "../Button";
import FaqAccordion from "../FaqAccordion";
import SectionHeading from "../SectionHeading";
import Blob from "../Decor/Blob";
import Splat from "../Decor/Splat";
import styles from "./HelpSection.module.css";

type HelpSectionProps = { faq: FaqRow[]; settings: Record<string,string> };

export default function HelpSection({ faq, settings }: HelpSectionProps) {
  const whatsappNumber = (settings.kontak_telepon ?? "").replace(/\D/g, "").replace(/^0/, "62");
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Halo Admin, saya ingin bertanya tentang peminjaman fasilitas.")}`
    : undefined;
  return (
    <section aria-labelledby="help-title" className={styles.section} id="bantuan">
      <Blob className={styles.blob} />
      <Blob className={styles.blobAccent} variant="peach" />
      <Splat className={styles.splat} mirrored />

      <div className={styles.content}>
        <SectionHeading
          eyebrow=""
          title={<span id="help-title">Butuh bantuan dengan peminjaman Anda?</span>}
          description="Tim dukungan kami siap membantu, mulai dari pengajuan hingga hari acara."
        />
        <div className={styles.grid}>
          <article className={styles.chatCard}>
            <div className={styles.chatIcon}><MessageCircle aria-hidden="true" size={20} strokeWidth={1.8} /></div>
            <h3>Chat langsung dengan admin</h3>
            <p className={styles.description}>Tanyakan ketersediaan tempat, status pengajuan, atau kendala lainnya. Admin akan membantu Anda secara langsung.</p>
            <div className={styles.online}>
              <span className={styles.onlineDot} />
              <span>Jam layanan · {settings.jam_bantuan_mulai}–{settings.jam_bantuan_selesai} WIB</span>
            </div>
            <div className={styles.actions}>
              <Button href={whatsappHref} disabled={!whatsappHref}>
                <MessageCircle aria-hidden="true" size={15} strokeWidth={1.8} />
                Chat dengan Admin
              </Button>
              <span className={styles.reply}><Clock3 aria-hidden="true" size={14} strokeWidth={1.8} /> Biasanya membalas dalam {settings.estimasi_balas_menit} menit</span>
            </div>
          </article>
          <FaqAccordion items={faq} />
        </div>
      </div>
    </section>
  );
}
