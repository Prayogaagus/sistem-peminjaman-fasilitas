"use client";

import type { FasilitasBeranda, ProfileBooking, FaqRow } from "@/types/venue";
import { useState } from "react";
import Image from "next/image";
import BookingRow from "../../../../../components/(User)/BookingRow";
import BookingDetailModal from "../../../../../components/(User)/BookingDetailModal";
import ReceiptModal from "../../../../../components/(User)/ReceiptModal";
import Button from "../../../../../components/(User)/Button";
import Blob from "../../../../../components/(User)/Decor/Blob";
import HelpSection from "../../../../../components/(User)/HelpSection";
import SectionHeading from "../../../../../components/(User)/SectionHeading";
import VenueCarousel from "../../../../../components/(User)/VenueCarousel";
import type { BookingStatus } from "../../../../../components/(User)/StatusPill";
import styles from "./page.module.css";

const filters: { label: string; status: BookingStatus | "semua" }[] = [
  { label: "Semua", status: "semua" },
  { label: "Selesai", status: "selesai" },
  { label: "Disetujui", status: "disetujui" },
  { label: "Berlangsung", status: "berlangsung" },
  { label: "Dibatalkan", status: "dibatalkan" },
  { label: "Ditolak", status: "ditolak" },
];

type Props = { venues: FasilitasBeranda[]; bookings: ProfileBooking[]; faq: FaqRow[]; settings: Record<string,string> };
export default function Beranda({ venues, bookings, faq, settings }: Props) {
  const [activeFilter, setActiveFilter] = useState<BookingStatus | "semua">(
    "semua",
  );
  const [modal, setModal] = useState<{ id: string; type: "detail" | "struk" } | null>(null);
  const selected = bookings.find((item) => item.peminjaman.id === modal?.id);
  const visibleBookings =
    activeFilter === "semua"
      ? bookings
      : bookings.filter((booking) => booking.peminjaman.status === activeFilter);

  return (
    <div className={styles.home}>
      <section aria-labelledby="hero-title" className={styles.hero} id="beranda">
        <span className={styles.heroAnchor} id="hero" aria-hidden="true" />
        <Blob className={styles.heroBlobRight} />
        <Blob className={styles.heroBlobLeft} />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <h1 className={styles.heroTitle} id="hero-title">
              Temukan <span>tempat</span> yang tepat untuk acara Anda
            </h1>
            <p className={styles.heroDescription}>
              Jelajahi pilihan venue terkurasi di Pangkalpinang, cek
              ketersediaan secara langsung, dan ajukan peminjaman dalam hitungan
              menit.
            </p>
            <div className={styles.heroActions}>
              <Button href="/tempat">Cek Ketersediaan</Button>
            </div>
          </div>
          <div
            aria-label="Galeri foto venue"
            className={styles.gallery}
            role="group"
          >
            <div className={`${styles.galleryPhoto} ${styles.galleryPrimary}`}>
              <Image
                alt={venues[0]?.nama ?? "Foto tempat belum tersedia"}
                className={styles.placeholder}
                fill
                priority
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 45vw, 296px"
                src={venues[0]?.foto_sampul?.url ?? "/images/venue-placeholder.svg"}
              />
            </div>
            <div className={styles.galleryStack}>
              <div
                className={`${styles.galleryPhoto} ${styles.gallerySecondary}`}
              >
                <Image
                  alt={venues[1]?.nama ?? "Foto tempat belum tersedia"}
                  className={styles.placeholder}
                  fill
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 45vw, 296px"
                  src={venues[1]?.foto_sampul?.url ?? "/images/venue-placeholder.svg"}
                />
              </div>
              <div
                className={`${styles.galleryPhoto} ${styles.gallerySecondary}`}
              >
                <Image
                  alt={venues[2]?.nama ?? "Foto tempat belum tersedia"}
                  className={styles.placeholder}
                  fill
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 45vw, 296px"
                  src={venues[2]?.foto_sampul?.url ?? "/images/venue-placeholder.svg"}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="venues-title"
        className={styles.venues}
        id="tempat"
      >
        <div className={styles.sectionInner}>
          <div className={styles.venuesHeading}>
            <SectionHeading
              title={
                <>
                  <span>Tempat untuk </span>
                  <span className={styles.orangeText}>acara</span>
                  <span> Anda</span>
                </>
              }
              description="Temukan tempat acara yang sesuai dengan kebutuhan Anda."
            />
            <Button href="/tempat" variant="ghost">
              Lihat semua
            </Button>
          </div>
          <VenueCarousel venues={venues} />
        </div>
      </section>

      <section
        aria-labelledby="bookings-title"
        className={styles.bookings}
        id="peminjaman"
      >
        <div className={styles.sectionInner}>
          <div className={styles.bookingHeading}>
            <SectionHeading
              title={
                <span id="bookings-title">Peminjaman Anda sebelumnya</span>
              }
            />
            <div
              aria-label="Filter status peminjaman"
              className={styles.filters}
            >
              {filters.map((filter) => (
                <button
                  aria-pressed={activeFilter === filter.status}
                  className={`${styles.filter} ${activeFilter === filter.status ? styles.filterActive : ""}`}
                  key={filter.status}
                  onClick={() => setActiveFilter(filter.status)}
                  type="button"
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
          <div aria-live="polite" className={styles.bookingList}>
            {visibleBookings.map((booking) => (
              <BookingRow booking={booking} key={booking.peminjaman.id} onOpen={(type) => setModal({ id: booking.peminjaman.id, type })} />
            ))}
            {visibleBookings.length === 0 ? (
              <p className={styles.empty}>
                Belum ada peminjaman pada status ini.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <HelpSection
        faq={faq} settings={settings}
      />
      {selected && modal?.type === "detail" && <BookingDetailModal item={selected} onClose={() => setModal(null)} onReceipt={() => setModal({ id: selected.peminjaman.id, type: "struk" })} />}
      {selected && modal?.type === "struk" && <ReceiptModal item={selected} onClose={() => setModal(null)} />}
    </div>
  );
}
