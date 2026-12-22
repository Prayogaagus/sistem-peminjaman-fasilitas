"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { CalendarDays, Clock3, MessageCircle, MoveRight } from "lucide-react";
import Button from "../Button";
import { bantuanDariPengaturan, tautanBantuan } from "@/lib/bantuan-settings";
import type { FasilitasRow, JamOperasionalRow, JadwalDitutupRow, SlotPeminjamanRow } from "@/types/venue";
import { hariISO, jamDitutup, batasJam, waktuWIB } from "@/lib/waktu";
import styles from "./BookingCard.module.css";

type BookingState = {
  selectedDate: string;
  startHour: number;
  endHour: number;
  operationalHours: JamOperasionalRow | null;
  isBooked: (hour: number, date?: string) => boolean;
  isUnavailable: (hour: number, date?: string) => boolean;
  isRangeAvailable: (start: number, end: number, date?: string) => boolean;
  setSelectedDate: (date: string) => void;
  setSelectedRange: (date: string, startHour: number, endHour: number) => void;
  setStartHour: (hour: number) => void;
  setEndHour: (hour: number) => void;
  selectHour: (hour: number) => { date: string; start: number; end: number } | null;
  selectionMode: "single" | "range";
};

type ProviderProps = {
  children: ReactNode;
  operatingHours: JamOperasionalRow[];
  bookedSlots: SlotPeminjamanRow[];
  closedSlots?: JadwalDitutupRow[];
  initialDate: string;
  initialStartHour?: number;
  initialEndHour?: number;
  selectionMode?: "single" | "range";
  maxDuration?: number;
  earliestStartAt?: number;
};

const BookingStateContext = createContext<BookingState | null>(null);


export function BookingStateProvider({
  children,
  operatingHours,
  bookedSlots,
  closedSlots = [],
  initialDate,
  initialStartHour = -1,
  initialEndHour = -1,
  selectionMode = "single",
  maxDuration,
  earliestStartAt,
}: ProviderProps) {
  const [selectedDate, setSelectedDateValue] = useState(initialDate);
  const [startHour, setStartHourValue] = useState(initialStartHour);
  const [endHour, setEndHourValue] = useState(initialEndHour);

  const hoursForDate = (date: string) =>
    operatingHours.find((hours) => hours.hari === hariISO(date) && hours.buka) ?? null;

  const isBooked = (hour: number, date = selectedDate) => bookedSlots.some(
    (slot) => slot.tanggal_slot === date && slot.jam_slot === hour,
  );

  const isClosed = (hour: number, date = selectedDate) => jamDitutup(date, hour, closedSlots);

  const isUnavailable = (hour: number, date = selectedDate) => isBooked(hour, date) || isClosed(hour, date);

  const isRangeAvailable = (start: number, end: number, date = selectedDate) => {
    const hours = hoursForDate(date);
    if (!hours || end - start < 1 || (maxDuration !== undefined && end - start > maxDuration) || start < batasJam(hours.jam_buka, true) || end > batasJam(hours.jam_tutup, false)) return false;
    if (earliestStartAt !== undefined && +waktuWIB(date, `${start}:00`) < earliestStartAt) return false;
    for (let hour = start; hour < end; hour += 1) {
      if (isUnavailable(hour, date)) return false;
    }
    return true;
  };

  const setSelectedDate = (date: string) => {
    if (date === selectedDate) return;
    setSelectedDateValue(date);
    if (selectionMode === "range") {
      setStartHourValue(-1);
      setEndHourValue(-1);
      return;
    }
    if (isRangeAvailable(startHour, endHour, date)) return;
    const hours = hoursForDate(date);
    if (!hours) {
      setStartHourValue(-1);
      setEndHourValue(-1);
      return;
    }
    const opening = batasJam(hours.jam_buka, true);
    const closing = batasJam(hours.jam_tutup, false);
    for (let start = opening; start < closing; start += 1) {
      if (isRangeAvailable(start, start + 1, date)) {
        setStartHourValue(start);
        setEndHourValue(start + 1);
        return;
      }
    }
    setStartHourValue(-1);
    setEndHourValue(-1);
  };

  const setSelectedRange = (date: string, start: number, end: number) => {
    setSelectedDateValue(date);
    if (selectionMode === "range" && end === -1 && isRangeAvailable(start, start + 1, date)) {
      setStartHourValue(start);
      setEndHourValue(-1);
      return;
    }
    if (start < 0 || end <= start) {
      setStartHourValue(-1);
      setEndHourValue(-1);
      return;
    }
    setStartHourValue(start);
    setEndHourValue(end);
  };

  const setStartHour = (hour: number) => {
    if (selectionMode === "range") {
      if (!isRangeAvailable(hour, hour + 1)) return;
      setStartHourValue(hour);
      setEndHourValue(-1);
      return;
    }

    const closing = hoursForDate(selectedDate)
      ? batasJam(hoursForDate(selectedDate)!.jam_tutup, false)
      : hour + 1;
    for (let end = hour + 1; end <= closing; end += 1) {
      if (isRangeAvailable(hour, end)) {
        setStartHourValue(hour);
        setEndHourValue(Math.min(end, Math.max(hour + 1, endHour)));
        if (end >= Math.max(hour + 1, endHour)) return;
      }
    }
  };

  const setEndHour = (hour: number) => {
    if (isRangeAvailable(startHour, hour)) setEndHourValue(hour);
  };

  const selectHour = (hour: number) => {
    if (selectionMode === "range") {
      if (startHour < 0 || endHour >= 0) {
        if (!isRangeAvailable(hour, hour + 1)) return null;
        setStartHourValue(hour);
        setEndHourValue(-1);
        return { date: selectedDate, start: hour, end: -1 };
      }
      const start = Math.min(startHour, hour);
      const end = Math.max(startHour, hour);
      if (!isRangeAvailable(start, end)) return null;
      setStartHourValue(start);
      setEndHourValue(end);
      return { date: selectedDate, start, end };
    }
    if (isRangeAvailable(hour, hour + 1)) {
      setStartHourValue(hour);
      setEndHourValue(hour + 1);
      return { date: selectedDate, start: hour, end: hour + 1 };
    }
    return null;
  };

  const value: BookingState = {
    selectedDate,
    startHour,
    endHour,
    operationalHours: hoursForDate(selectedDate),
    isBooked,
    isUnavailable,
    isRangeAvailable,
    setSelectedDate,
    setSelectedRange,
    setStartHour,
    setEndHour,
    selectHour,
    selectionMode,
  };

  return <BookingStateContext.Provider value={value}>{children}</BookingStateContext.Provider>;
}

export function useBookingState() {
  const context = useContext(BookingStateContext);
  if (!context) throw new Error("Booking components must be rendered inside BookingStateProvider.");
  return context;
}

type BookingCardProps = {
  fasilitas: FasilitasRow;
  biayaLayanan: number;
  minDate: string;
  settings: Record<string,string>;
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value);

const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}.00`;

export default function BookingCard({ fasilitas, biayaLayanan, minDate, settings }: BookingCardProps) {
  const { selectedDate, startHour, endHour, operationalHours, isRangeAvailable, setSelectedDate, setStartHour, setEndHour } = useBookingState();
  const opening = operationalHours ? batasJam(operationalHours.jam_buka, true) : 0;
  const closing = operationalHours ? batasJam(operationalHours.jam_tutup, false) : 0;
  const startOptions = Array.from({ length: Math.max(0, closing - opening) }, (_, index) => opening + index)
    .filter((hour) => isRangeAvailable(hour, hour + 1));
  const endOptions = startHour >= 0
    ? Array.from({ length: Math.max(0, closing - startHour) }, (_, index) => startHour + index + 1)
      .filter((hour) => isRangeAvailable(startHour, hour))
    : [];
  const duration = startHour >= 0 && endHour > startHour ? endHour - startHour : 0;
  const rate = Number(fasilitas.harga_per_jam);
  const service = Number(biayaLayanan);
  const subtotal = rate * duration;
  const total = subtotal + service;
  const dateIsBookable = selectedDate >= minDate;
  const valid = dateIsBookable && duration >= 1 && isRangeAvailable(startHour, endHour);
  const whatsappHref = tautanBantuan(bantuanDariPengaturan(settings));
  const earliestDateLabel = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(`${minDate}T00:00:00Z`));
  const query = new URLSearchParams({
    fasilitas: fasilitas.slug,
    tanggal: selectedDate,
    jam_mulai: valid ? `${String(startHour).padStart(2, "0")}:00` : "",
    jam_selesai: valid ? `${String(endHour).padStart(2, "0")}:00` : "",
  });

  return (
    <aside aria-label="Ajukan peminjaman fasilitas" className={styles.card}>
      <div className={styles.priceHeading}>
        <span>Harga sewa</span>
        <p><strong>Rp{formatRupiah(rate)}</strong><span>/jam</span></p>
      </div>
      <div className={styles.divider} />

      <label className={styles.field}>
        <span>Tanggal</span>
        <span className={styles.inputWrap}>
          <input
            aria-label="Tanggal peminjaman"
            type="date"
            min={minDate}
            value={selectedDate}
            onChange={(event) => { if (event.target.value) setSelectedDate(event.target.value); }}
          />
          <CalendarDays aria-hidden="true" size={18} strokeWidth={1.8} />
        </span>
      </label>

      <div className={styles.timeFields}>
        <label className={styles.field}>
          <span>Mulai</span>
          <span className={styles.inputWrap}>
            <select aria-label="Jam mulai" disabled={!startOptions.length} value={startHour >= 0 ? startHour : ""} onChange={(event) => setStartHour(Number(event.target.value))}>
              {startHour < 0 ? <option disabled value="">{startOptions.length ? "Pilih waktu" : "Tidak tersedia"}</option> : null}
              {startOptions.map((hour) => <option key={hour} value={hour}>{formatHour(hour)}</option>)}
            </select>
            <Clock3 aria-hidden="true" size={18} strokeWidth={1.8} />
          </span>
        </label>
        <label className={styles.field}>
          <span>Selesai</span>
          <span className={styles.inputWrap}>
            <select aria-label="Jam selesai" disabled={!endOptions.length} value={endHour >= 0 ? endHour : ""} onChange={(event) => setEndHour(Number(event.target.value))}>
              {endHour < 0 ? <option disabled value="">Pilih waktu</option> : null}
              {endOptions.map((hour) => <option key={hour} value={hour}>{formatHour(hour)}</option>)}
            </select>
            <Clock3 aria-hidden="true" size={18} strokeWidth={1.8} />
          </span>
        </label>
      </div>

      {!operationalHours ? <p className={styles.closed}>Fasilitas tutup pada tanggal ini.</p> : null}
      {!dateIsBookable ? <p className={styles.closed}>Peminjaman dapat diajukan untuk tanggal {earliestDateLabel} atau setelahnya.</p> : null}
      {operationalHours && dateIsBookable && !valid ? <p className={styles.closed}>Pilih rentang waktu minimal satu jam yang tersedia.</p> : null}

      <div className={styles.breakdown}>
        <div className={styles.breakdownRow}>
          <span>Rp{formatRupiah(rate)} × {duration || 0} jam</span>
          <span>Rp{formatRupiah(subtotal)}</span>
        </div>
        <div className={styles.breakdownRow}>
          <span>Biaya layanan</span>
          <span>{service === 0 ? "Gratis" : `Rp${formatRupiah(service)}`}</span>
        </div>
        <div className={styles.divider} />
        <div className={`${styles.breakdownRow} ${styles.total}`}>
          <strong>Total</strong>
          <strong>Rp{formatRupiah(total)}</strong>
        </div>
      </div>

      {valid ? (
        <Button className={styles.submit} fullWidth href={`/peminjaman/ajukan?${query.toString()}`}>
          <MoveRight aria-hidden="true" size={17} strokeWidth={1.8} />
          Ajukan Peminjaman
        </Button>
      ) : (
        <button className={styles.submit} disabled type="button">Ajukan Peminjaman</button>
      )}
      {settings.sla_proses_hari_kerja ? <p className={styles.processing}>Permohonan diproses admin maksimal {settings.sla_proses_hari_kerja} hari kerja.</p> : null}
      {whatsappHref ? (
        <a className={styles.help} href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <span className={styles.helpIcon}><MessageCircle aria-hidden="true" size={16} strokeWidth={1.8} /></span>
          <span><strong>Butuh bantuan?</strong><small>Chat dengan admin · {settings.jam_bantuan_mulai}–{settings.jam_bantuan_selesai}</small></span>
        </a>
      ) : (
        <div className={styles.help} aria-disabled="true">
          <span className={styles.helpIcon}><MessageCircle aria-hidden="true" size={16} strokeWidth={1.8} /></span>
          <span><strong>Butuh bantuan?</strong><small>WhatsApp admin belum tersedia</small></span>
        </div>
      )}
    </aside>
  );
}
