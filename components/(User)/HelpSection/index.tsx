import { Clock3, MessageCircle } from "lucide-react";
import { bantuanDariPengaturan, tautanBantuan } from "@/lib/bantuan-settings";
import type { FaqRow } from "@/types/venue";
import Button from "../Button";
import FaqAccordion from "../FaqAccordion";
import SectionHeading from "../SectionHeading";
import styles from "./HelpSection.module.css";

type HelpSectionProps = { faq: FaqRow[]; settings: Record<string,string> };

export default function HelpSection({ faq, settings }: HelpSectionProps) {
  const whatsappHref = tautanBantuan(bantuanDariPengaturan(settings));
  return (
    <section aria-labelledby="help-title" className={styles.section} id="bantuan">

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
              <Button href={whatsappHref ?? undefined} disabled={!whatsappHref}>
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
