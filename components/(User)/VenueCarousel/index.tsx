"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FasilitasBeranda } from "@/types/venue";
import VenueCard from "../VenueCard";
import styles from "./VenueCarousel.module.css";

export default function VenueCarousel({ venues }: { venues: FasilitasBeranda[] }) {
  const track = useRef<HTMLDivElement>(null);
  const positions = useRef<number[]>([0]);
  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);

  const updateActive = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const offsets = positions.current;
    const nearest = offsets.reduce((best, offset, index) =>
      Math.abs(offset - element.scrollLeft) < Math.abs(offsets[best] - element.scrollLeft) ? index : best, 0);
    setActivePage(nearest);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const measure = () => {
      const cards = Array.from(element.children) as HTMLElement[];
      const first = cards[0];
      const max = element.scrollWidth - element.clientWidth;
      if (!first || max <= 1) {
        positions.current = [0];
      } else {
        const perPage = Math.max(1, Math.round(element.clientWidth / (cards[1]?.offsetLeft - first.offsetLeft || first.offsetWidth)));
        const offsets = [0];
        for (let index = perPage; index < cards.length; index += perPage) {
          const offset = Math.min(cards[index].offsetLeft - first.offsetLeft, max);
          if (offset > offsets[offsets.length - 1] + 1) offsets.push(offset);
        }
        if (max > offsets[offsets.length - 1] + 1) offsets.push(max);
        positions.current = offsets;
      }
      setPageCount(positions.current.length);
      updateActive();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [venues.length, updateActive]);

  const goTo = (page: number) => {
    const element = track.current;
    if (!element) return;
    const offset = positions.current[Math.max(0, Math.min(page, positions.current.length - 1))];
    element.scrollTo({
      left: offset,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <div className={styles.carousel} role="region" aria-label="Pilihan fasilitas" aria-roledescription="carousel">
      <div
        className={styles.track}
        ref={track}
        onScroll={updateActive}
        tabIndex={pageCount > 1 ? 0 : undefined}
        aria-label="Daftar tempat, geser untuk melihat lainnya"
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            goTo(activePage + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
      >
        {venues.map((venue) => (
          <div className={styles.item} key={venue.id}>
            <VenueCard venue={venue} rating={venue.rating_rata} />
          </div>
        ))}
      </div>
      {pageCount > 1 && (
        <nav className={styles.controls} aria-label="Navigasi tempat">
          <button className={styles.arrow} type="button" aria-label="Tempat sebelumnya" disabled={activePage === 0} onClick={() => goTo(activePage - 1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <div className={styles.dots}>
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                className={styles.dot}
                aria-label={`Tampilkan halaman tempat ${index + 1}`}
                aria-current={activePage === index ? "true" : undefined}
                onClick={() => goTo(index)}
              ><span /></button>
            ))}
          </div>
          <button className={styles.arrow} type="button" aria-label="Tempat berikutnya" disabled={activePage === pageCount - 1} onClick={() => goTo(activePage + 1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
