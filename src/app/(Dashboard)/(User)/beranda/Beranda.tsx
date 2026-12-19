"use client";

import type { FasilitasBeranda, PeminjamanBeranda, FaqRow } from "@/types/venue";
import { useState } from "react";
import Image from "next/image";
import BookingRow from "../../../../../components/(User)/BookingRow";
import Button from "../../../../../components/(User)/Button";
import Blob from "../../../../../components/(User)/Decor/Blob";
import Splat from "../../../../../components/(User)/Decor/Splat";
import TitleBrush from "../../../../../components/(User)/Decor/TitleBrush";
import WaveDivider from "../../../../../components/(User)/Decor/WaveDivider";
import HelpSection from "../../../../../components/(User)/HelpSection";
import SectionHeading from "../../../../../components/(User)/SectionHeading";
import VenueCard from "../../../../../components/(User)/VenueCard";
import type { BookingStatus } from "../../../../../components/(User)/StatusPill";
import styles from "./page.module.css";

const filters: { label: string; status: BookingStatus | "semua" }[] = [
  { label: "Semua", status: "semua" },
  { label: "Selesai", status: "selesai" },
  { label: "Berlangsung", status: "berlangsung" },
  { label: "Dibatalkan", status: "dibatalkan" },
  { label: "Ditolak", status: "ditolak" },
];

type Props = { venues: FasilitasBeranda[]; bookings: PeminjamanBeranda[]; faq: FaqRow[]; settings: Record<string,string> };
export default function Beranda({ venues, bookings, faq, settings }: Props) {
  const [activeFilter, setActiveFilter] = useState<BookingStatus | "semua">(
    "semua",
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const visibleBookings =
    activeFilter === "semua"
      ? bookings
      : bookings.filter((booking) => booking.status === activeFilter);
  const orderedVenues = [
    ...venues.slice(activeSlide),
    ...venues.slice(0, activeSlide),
  ];

  return (
    <div className={styles.home}>
      <section aria-labelledby="hero-title" className={styles.hero} id="hero">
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
              <Button href="/tempat" variant="ghost">
                Lihat Semua Tempat
              </Button>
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
        <Blob className={styles.venuesBlob} />
        <Blob className={styles.venuesBlobAccent} variant="peach" />
        <Splat className={styles.venuesSplat} />
        <TitleBrush className={styles.venuesBrush} />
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
              Lihat semua →
            </Button>
          </div>
          <div aria-label="Pilihan fasilitas" className={styles.venueGrid}>
            {orderedVenues.map((venue, index) => (
              <VenueCard
                key={`${venue.id}-${index}`}
                venue={venue}
                rating={venue.rating_rata}
              />
            ))}
          </div>
          <nav
            aria-label="Slide pilihan tempat"
            className={styles.slideIndicator}
          >
            {venues.map((venue, index) => (
              <button
                aria-label={`Tampilkan slide tempat ${index + 1}`}
                aria-current={activeSlide === index ? "true" : undefined}
                className={`${styles.slideDot} ${activeSlide === index ? styles.slideActive : ""}`}
                key={venue.id}
                onClick={() => setActiveSlide(index)}
                type="button"
              />
            ))}
          </nav>
        </div>
      </section>

      <section
        aria-labelledby="bookings-title"
        className={styles.bookings}
        id="peminjaman"
      >
        <Blob className={styles.bookingsBlob} />
        <Blob className={styles.bookingsBlobAccent} variant="peach" />
        <Splat className={styles.bookingsSplat} mirrored />
        <TitleBrush className={styles.bookingsBrush} />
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
              <BookingRow booking={booking} key={booking.id} />
            ))}
            {visibleBookings.length === 0 ? (
              <p className={styles.empty}>
                Belum ada peminjaman pada status ini.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <div className={styles.waveWrap}>
        <WaveDivider />
      </div>
      <HelpSection
        faq={faq} settings={settings}
      />
    </div>
  );
}
