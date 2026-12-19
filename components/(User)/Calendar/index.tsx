"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useBookingState } from "../BookingCard";
import styles from "./Calendar.module.css";

const weekdays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function formatIsoDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function Calendar({ variant = "detail", minDate, onDateChange, errorId }: { variant?: "detail" | "form"; minDate?: string; onDateChange?: (date: string) => void; errorId?: string }) {
  const { selectedDate, setSelectedDate } = useBookingState();
  const [displayedMonth, setDisplayedMonth] = useState(() => {
    const [year, month] = selectedDate.split("-").map(Number);
    return { year, month: month - 1 };
  });
  const firstWeekday = (new Date(Date.UTC(displayedMonth.year, displayedMonth.month, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(displayedMonth.year, displayedMonth.month + 1, 0)).getUTCDate();
  const monthLabel = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(displayedMonth.year, displayedMonth.month, 1)));

  const moveMonth = (offset: number) => {
    const date = new Date(Date.UTC(displayedMonth.year, displayedMonth.month + offset, 1));
    setDisplayedMonth({ year: date.getUTCFullYear(), month: date.getUTCMonth() });
  };

  return (
    <div aria-describedby={errorId} aria-label="Pilih tanggal peminjaman" className={`${styles.calendar} ${variant === "form" ? styles.formCalendar : ""}`} role="group">
      <div className={styles.header}>
        <h3>{monthLabel}</h3>
        <div className={styles.monthControls}>
          <button aria-label="Bulan sebelumnya" onClick={() => moveMonth(-1)} type="button"><ChevronLeft size={17} strokeWidth={1.8} /></button>
          <button aria-label="Bulan berikutnya" onClick={() => moveMonth(1)} type="button"><ChevronRight size={17} strokeWidth={1.8} /></button>
        </div>
      </div>
      <div className={styles.grid}>
        {weekdays.map((day) => <span className={styles.weekday} key={day}>{day}</span>)}
        {Array.from({ length: firstWeekday }, (_, index) => <span aria-hidden="true" className={styles.blank} key={`blank-${index}`} />)}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1;
          const date = formatIsoDate(displayedMonth.year, displayedMonth.month, day);
          const selected = selectedDate === date;
          const isBeforeMinimum = Boolean(minDate && date < minDate);
          return (
            <button
              aria-pressed={selected}
              className={`${styles.day} ${selected ? styles.selected : ""}`}
              disabled={isBeforeMinimum}
              key={date}
              onClick={() => {
                setSelectedDate(date);
                onDateChange?.(date);
              }}
              type="button"
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
