"use client";

import { useBookingState } from "../BookingCard";
import { batasJam } from "@/lib/waktu";
import styles from "./TimeSlots.module.css";

const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}.00`;

export default function TimeSlots({ variant = "detail", onSelectionChange, errorId }: { variant?: "detail" | "form"; onSelectionChange?: (selection: { date: string; start: number; end: number }) => void; errorId?: string }) {
  const { selectedDate, startHour, endHour, operationalHours, isUnavailable, selectHour, selectionMode } = useBookingState();
  const opening = operationalHours ? batasJam(operationalHours.jam_buka, true) : 0;
  const closing = operationalHours ? batasJam(operationalHours.jam_tutup, false) : 0;
  const hours = Array.from({ length: Math.max(0, closing - opening) }, (_, index) => opening + index);
  const selectedDateLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${selectedDate}T00:00:00Z`));

  return (
    <div aria-describedby={errorId} className={`${styles.slots} ${variant === "form" ? styles.formSlots : ""}`} role="group">
      <div className={styles.heading}>
        <h3>{selectedDateLabel}</h3>
        {operationalHours ? <p>Jam operasional {formatHour(opening)}–{formatHour(closing)} WIB</p> : <p>Fasilitas tidak beroperasi pada hari ini.</p>}
      </div>
      {operationalHours ? (
        <div aria-label="Pilih jam peminjaman" className={styles.grid}>
          {hours.map((hour) => {
            const booked = isUnavailable(hour);
            const selected = startHour >= 0 && (endHour > startHour ? hour >= startHour && hour < endHour : hour === startHour);
            return (
              <button
                aria-pressed={selected}
                className={`${styles.slot} ${booked ? styles.booked : ""} ${selected ? styles.selected : ""}`}
                disabled={booked}
                aria-label={booked ? `${formatHour(hour)} tidak tersedia` : `${formatHour(hour)}${selectionMode === "range" ? ", pilih sebagai " + (startHour < 0 || endHour >= 0 ? "jam mulai" : "jam selesai") : ""}`}
                key={hour}
                onClick={() => {
                  const selection = selectHour(hour);
                  if (selection) onSelectionChange?.(selection);
                }}
                type="button"
              >
                {formatHour(hour)}
              </button>
            );
          })}
        </div>
      ) : null}
      <div aria-label="Keterangan ketersediaan" className={styles.legend}>
        <span><i className={styles.availableMark} />Tersedia</span>
        <span><i className={styles.bookedMark} />Sudah dipesan</span>
        <span><i className={styles.selectedMark} />Dipilih</span>
      </div>
    </div>
  );
}
