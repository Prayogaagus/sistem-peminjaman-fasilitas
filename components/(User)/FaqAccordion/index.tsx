import { ChevronDown } from "lucide-react";
import type { FaqRow } from "@/types/venue";
import styles from "./FaqAccordion.module.css";

type FaqAccordionProps = { items: FaqRow[] };

export default function FaqAccordion({ items }: FaqAccordionProps) {
  return (
    <section aria-label="Pertanyaan umum" className={styles.panel}>
      <div className={styles.heading}>
        <h3>Pertanyaan umum</h3>
        <span>{items.length} topik</span>
      </div>
      <div className={styles.items}>
        {items.map((item, index) => (
          <details className={styles.item} key={item.id} open={index === 0}>
            <summary className={styles.question}>
              <span>{item.pertanyaan}</span>
              <span className={styles.chevron} aria-hidden="true"><ChevronDown size={16} strokeWidth={1.8} /></span>
            </summary>
            <p className={styles.answer}>{item.jawaban}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
