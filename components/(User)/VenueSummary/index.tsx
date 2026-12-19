import Image from "next/image";
import type { FasilitasDetail } from "@/types/venue";
import styles from "./VenueSummary.module.css";

const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const rupiah = (amount: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(amount));

export default function VenueSummary({ detail }: { detail: FasilitasDetail }) {
  const cover = detail.foto_fasilitas.find((photo) => photo.sampul) ?? detail.foto_fasilitas[0];
  const openedDays = detail.jam_operasional.filter((row) => row.buka).map((row) => weekdays[row.hari - 1]).filter(Boolean);
  const firstOpen = detail.jam_operasional.find((row) => row.buka);
  const dayLabel = openedDays.length === 7 ? "Senin–Minggu" : openedDays.join(", ") || "Belum tersedia";

  return (
    <aside aria-label="Ringkasan fasilitas" className={styles.card}>
      <div className={styles.image}>
        <Image
          alt={cover?.teks_alt || `Foto ${detail.fasilitas.nama}`}
          fill
          sizes="(max-width: 1023px) 100vw, 296px"
          src={cover?.url || "/images/venue-placeholder.svg"}
        />
      </div>
      <h2>{detail.fasilitas.nama}</h2>
      <p className={styles.address}>{detail.fasilitas.alamat || "Alamat belum tersedia"}</p>
      <div className={styles.amenities}>
        <h3>Fasilitas</h3>
        <ul>{detail.fasilitas_sarana.map(({ sarana }) => <li key={sarana.id}>{sarana.nama}</li>)}</ul>
        {!detail.fasilitas_sarana.length ? <p className={styles.missing}>Informasi fasilitas belum tersedia.</p> : null}
      </div>
      <div className={styles.separator} />
      <dl className={styles.info}>
        <div><dt>Jam operasional</dt><dd>{firstOpen ? `${firstOpen.jam_buka.slice(0, 5).replace(":", ".")}–${firstOpen.jam_tutup.slice(0, 5).replace(":", ".")} WIB` : "Belum tersedia"}</dd></div>
        <div><dt>Hari buka</dt><dd>{dayLabel}</dd></div>
        <div><dt>Biaya sewa</dt><dd>Rp{rupiah(detail.fasilitas.harga_per_jam)}/jam</dd></div>
      </dl>
    </aside>
  );
}
