"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Clock3 } from "lucide-react";
import Calendar from "../Calendar";
import Button from "../Button";
import FormCard from "../FormCard";
import { SelectField, TextField, TextareaField } from "../Field";
import ReviewTable from "../ReviewTable";
import Stepper from "../Stepper";
import TimeSlots from "../TimeSlots";
import VenueSummary from "../VenueSummary";
import { BookingStateProvider, useBookingState } from "../BookingCard";
import type { FasilitasDetail, JenisAcaraRow } from "@/types/venue";
import type { PengajuanInput } from "@/types/venue";
import { submitPeminjaman } from "../../../src/app/(Dashboard)/(User)/peminjaman/ajukan/actions";
import styles from "./AjukanPeminjamanForm.module.css";

type UserPreset = { id: string; nama_lengkap: string; email: string; no_hp: string; instansi: string | null };
type FormState = {
  currentStep: number;
  furthestStep: number;
  nama_peminjam: string;
  no_hp: string;
  email: string;
  nama_acara: string;
  jenis_acara_id: string;
  jumlah_peserta: string;
  deskripsi_acara: string;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  setuju_ketentuan: boolean;
  errors: Record<string, string>;
  message: string;
};

type Props = {
  detail: FasilitasDetail;
  eventTypes: JenisAcaraRow[];
  minDate: string;
  earliestStartAt: number;
  minDaysBefore: number;
  maxDuration: number;
  serviceFee: number;
  user: UserPreset;
  initialDate: string;
  initialStartHour: number;
  initialEndHour: number;
};

const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const displayHour = (value: string) => value.replace(":00", ".00");
const money = (amount: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount);
const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validPhone = /^(?:\+62|62|0)8[1-9][0-9]{6,11}$/;
const serverDraftSnapshot = "__pkp_server_snapshot__";
const subscribeToDraft = () => () => {};
const getServerDraftSnapshot = () => serverDraftSnapshot;

function displayDate(value: string) {
  if (!value) return "Belum dipilih";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function makeInitialState(props: Pick<Props, "user" | "initialDate" | "initialStartHour" | "initialEndHour">): FormState {
  return {
    currentStep: 1,
    furthestStep: 1,
    nama_peminjam: props.user.nama_lengkap,
    no_hp: props.user.no_hp,
    email: props.user.email,
    nama_acara: "",
    jenis_acara_id: "",
    jumlah_peserta: "",
    deskripsi_acara: "",
    tanggal: props.initialDate,
    jam_mulai: props.initialStartHour >= 0 ? formatHour(props.initialStartHour) : "",
    jam_selesai: props.initialEndHour > props.initialStartHour ? formatHour(props.initialEndHour) : "",
    setuju_ketentuan: false,
    errors: {},
    message: "",
  };
}

function FormFlow({ detail, eventTypes, minDate, minDaysBefore, maxDuration, serviceFee, user, initialDate, initialStartHour, initialEndHour }: Props) {
  const router = useRouter();
  const storageKey = `pkp-ajukan-draft-v2:${user.id}:${detail.fasilitas.slug}`;
  const incomingSchedule = initialStartHour >= 0 && initialEndHour > initialStartHour
    ? `${initialDate}/${initialStartHour}/${initialEndHour}`
    : null;
  const getDraftSnapshot = useCallback(() => {
    try {
      return sessionStorage.getItem(storageKey) ?? "";
    } catch {
      return "";
    }
  }, [storageKey]);
  const draftSnapshot = useSyncExternalStore(subscribeToDraft, getDraftSnapshot, getServerDraftSnapshot);
  const draftState = useMemo(() => {
    const initial = makeInitialState({ user, initialDate, initialStartHour, initialEndHour });
    if (!draftSnapshot || draftSnapshot === serverDraftSnapshot) return initial;
    try {
      const draft = JSON.parse(draftSnapshot) as Partial<FormState> & { facilitySlug?: string; version?: number; incomingSchedule?: string | null };
      if (draft.version !== 1 || draft.facilitySlug !== detail.fasilitas.slug) return initial;
      const hasNewSchedule = incomingSchedule !== null && draft.incomingSchedule !== incomingSchedule;
      const savedDate = !hasNewSchedule && typeof draft.tanggal === "string" && draft.tanggal >= minDate
        ? draft.tanggal : undefined;
      return {
        ...initial,
        currentStep: Math.max(1, Math.min(4, Number(draft.currentStep) || 1)),
        furthestStep: Math.max(1, Math.min(4, Number(draft.furthestStep) || 1)),
        nama_peminjam: typeof draft.nama_peminjam === "string" ? draft.nama_peminjam : initial.nama_peminjam,
        no_hp: typeof draft.no_hp === "string" ? draft.no_hp : initial.no_hp,
        email: typeof draft.email === "string" ? draft.email : initial.email,
        nama_acara: typeof draft.nama_acara === "string" ? draft.nama_acara : "",
        jenis_acara_id: typeof draft.jenis_acara_id === "string" ? draft.jenis_acara_id : "",
        jumlah_peserta: typeof draft.jumlah_peserta === "string" ? draft.jumlah_peserta : "",
        deskripsi_acara: typeof draft.deskripsi_acara === "string" ? draft.deskripsi_acara : "",
        tanggal: savedDate ?? initial.tanggal,
        jam_mulai: savedDate && typeof draft.jam_mulai === "string" ? draft.jam_mulai : initial.jam_mulai,
        jam_selesai: savedDate && typeof draft.jam_selesai === "string" ? draft.jam_selesai : initial.jam_selesai,
        setuju_ketentuan: Boolean(draft.setuju_ketentuan),
      };
    } catch {
      return initial;
    }
  }, [detail.fasilitas.slug, draftSnapshot, incomingSchedule, initialDate, initialEndHour, initialStartHour, minDate, user]);
  const [editedState, setEditedState] = useState<FormState | null>(null);
  const state = editedState ?? draftState;
  function setState(next: FormState | ((current: FormState) => FormState)) {
    setEditedState((current) => typeof next === "function" ? next(current ?? state) : next);
  }
  const [isSubmitting, startTransition] = useTransition();
  const restoredOnce = useRef(false);
  const {
    selectedDate,
    startHour,
    endHour,
    operationalHours,
    isRangeAvailable,
    setSelectedRange,
  } = useBookingState();
  const selectedEventType = eventTypes.find((item) => item.id === Number(state.jenis_acara_id));
  const duration = startHour >= 0 && endHour > startHour ? endHour - startHour : 0;
  const total = Number(detail.fasilitas.harga_per_jam) * duration + serviceFee;

  useEffect(() => {
    if (draftSnapshot === serverDraftSnapshot || restoredOnce.current) return;
    restoredOnce.current = true;
    const parsedStart = /^(\d{2}):00$/.exec(state.jam_mulai);
    const parsedEnd = /^(\d{2}):00$/.exec(state.jam_selesai);
    const target = {
      date: state.tanggal || initialDate,
      start: parsedStart ? Number(parsedStart[1]) : -1,
      end: parsedEnd ? Number(parsedEnd[1]) : -1,
    };
    setSelectedRange(target.date, target.start, target.end);
  }, [draftSnapshot, initialDate, setSelectedRange, state.jam_mulai, state.jam_selesai, state.tanggal]);

  useEffect(() => {
    if (draftSnapshot === serverDraftSnapshot) return;
    const draft = {
      currentStep: state.currentStep,
      furthestStep: state.furthestStep,
      nama_peminjam: state.nama_peminjam,
      no_hp: state.no_hp,
      email: state.email,
      nama_acara: state.nama_acara,
      jenis_acara_id: state.jenis_acara_id,
      jumlah_peserta: state.jumlah_peserta,
      deskripsi_acara: state.deskripsi_acara,
      tanggal: state.tanggal,
      jam_mulai: state.jam_mulai,
      jam_selesai: state.jam_selesai,
      setuju_ketentuan: state.setuju_ketentuan,
    };
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        version: 1,
        facilitySlug: detail.fasilitas.slug,
        incomingSchedule,
        ...draft,
      }));
    } catch {
      // The form remains usable if this browser does not allow session storage.
    }
  }, [detail.fasilitas.slug, draftSnapshot, incomingSchedule, state, storageKey]);

  function updateField(field: keyof FormState, value: string | boolean) {
    setState((current) => ({
      ...current,
      [field]: value,
      errors: { ...current.errors, [field]: "" },
      message: "",
    }));
  }

  function updateSchedule(date: string, start: number, end: number) {
    setState((current) => ({
      ...current,
      tanggal: date,
      jam_mulai: start >= 0 ? formatHour(start) : "",
      jam_selesai: end > start ? formatHour(end) : "",
      errors: { ...current.errors, tanggal: "", jam: "" },
      message: "",
    }));
  }

  function validateStep(step: number) {
    const errors: Record<string, string> = {};
    if (step === 1) {
      const phone = state.no_hp.replace(/[\s-]/g, "");
      if (!state.nama_peminjam.trim()) errors.nama_peminjam = "Nama lengkap wajib diisi.";
      else if (state.nama_peminjam.trim().length > 120) errors.nama_peminjam = "Nama maksimal 120 karakter.";
      if (!validPhone.test(phone)) errors.no_hp = "Masukkan nomor HP Indonesia yang valid.";
      if (!validEmail.test(state.email.trim())) errors.email = "Masukkan alamat email yang valid.";
    }
    if (step === 2) {
      const participants = Number(state.jumlah_peserta);
      if (!state.nama_acara.trim()) errors.nama_acara = "Nama acara wajib diisi.";
      else if (state.nama_acara.trim().length > 200) errors.nama_acara = "Nama acara maksimal 200 karakter.";
      if (!eventTypes.some((item) => item.id === Number(state.jenis_acara_id))) errors.jenis_acara_id = "Pilih jenis acara.";
      if (!Number.isInteger(participants) || participants < 1 || participants > detail.fasilitas.kapasitas) {
        errors.jumlah_peserta = `Masukkan jumlah peserta dari 1 sampai ${detail.fasilitas.kapasitas}.`;
      }
    }
    if (step === 3) {
      if (selectedDate < minDate) errors.tanggal = `Tanggal harus minimal ${minDaysBefore} hari dari hari ini.`;
      if (startHour < 0 || endHour <= startHour) errors.jam = "Pilih jam mulai lalu jam selesai.";
      else if (endHour - startHour > maxDuration) errors.jam = `Durasi maksimal ${maxDuration} jam.`;
      else if (!operationalHours || !isRangeAvailable(startHour, endHour)) errors.jam = "Rentang jam tidak tersedia atau di luar jam operasional.";
    }
    return errors;
  }

  function goToStep(step: number) {
    setState((current) => ({ ...current, currentStep: step, errors: {}, message: "" }));
  }

  function nextStep() {
    const errors = Object.assign(
      {},
      ...Array.from({ length: state.currentStep }, (_, index) => validateStep(index + 1)),
    ) as Record<string, string>;
    if (Object.keys(errors).length) {
      const errorStep = errors.nama_peminjam || errors.no_hp || errors.email
        ? 1
        : errors.nama_acara || errors.jenis_acara_id || errors.jumlah_peserta || errors.deskripsi_acara
          ? 2
          : errors.tanggal || errors.jam
            ? 3
            : state.currentStep;
      setState((current) => ({ ...current, currentStep: errorStep, errors, message: "" }));
      return;
    }
    if (state.currentStep < 4) {
      setState((current) => ({
        ...current,
        currentStep: current.currentStep + 1,
        furthestStep: Math.max(current.furthestStep, current.currentStep + 1),
        errors: {},
        message: "",
      }));
      return;
    }
    if (!state.setuju_ketentuan) {
      setState((current) => ({ ...current, errors: { setuju_ketentuan: "Persetujuan ketentuan sewa wajib dicentang." } }));
      return;
    }
    const payload: PengajuanInput = {
      fasilitas: detail.fasilitas.slug,
      nama_peminjam: state.nama_peminjam.trim(),
      no_hp: state.no_hp.replace(/[\s-]/g, ""),
      email: state.email.trim(),
      nama_acara: state.nama_acara.trim(),
      jenis_acara_id: Number(state.jenis_acara_id),
      jumlah_peserta: Number(state.jumlah_peserta),
      deskripsi_acara: state.deskripsi_acara.trim(),
      tanggal: selectedDate,
      jam_mulai: startHour >= 0 ? formatHour(startHour) : "",
      jam_selesai: endHour > startHour ? formatHour(endHour) : "",
      setuju_ketentuan: state.setuju_ketentuan,
    };
    startTransition(async () => {
      try {
        const result = await submitPeminjaman(payload);
        if (result.ok) {
          try {
            sessionStorage.removeItem(storageKey);
          } catch {
            // Storage can be unavailable even after the server accepts the booking.
          }
          router.push(`/peminjaman?status=terkirim&kode=${encodeURIComponent(result.kode)}`);
          return;
        }
        const errors = result.errors ?? {};
        if (result.reason === "conflict") {
          setSelectedRange(selectedDate, -1, -1);
          updateSchedule(selectedDate, -1, -1);
          router.refresh();
        }
        const failingStep = errors.nama_peminjam || errors.no_hp || errors.email
          ? 1
          : errors.nama_acara || errors.jenis_acara_id || errors.jumlah_peserta || errors.deskripsi_acara
            ? 2
            : errors.tanggal || errors.jam
              ? 3
              : 4;
        setState((current) => ({
          ...current,
          currentStep: failingStep,
          furthestStep: Math.max(current.furthestStep, failingStep),
          errors,
          message: result.message,
        }));
      } catch {
        setState((current) => ({ ...current, message: "Permohonan belum dapat dikirim. Silakan coba lagi." }));
      }
    });
  }

  const eventOptions = eventTypes.map((type) => ({ value: type.id, label: type.nama }));
  const reviewRows = [
    { label: "Nama peminjam", value: state.nama_peminjam },
    { label: "Nomor HP", value: state.no_hp },
    { label: "Email", value: state.email },
    { label: "Nama acara", value: state.nama_acara },
    { label: "Jenis acara", value: selectedEventType?.nama ?? "" },
    { label: "Jumlah peserta", value: state.jumlah_peserta ? `${state.jumlah_peserta} orang` : "" },
    { label: "Deskripsi", value: state.deskripsi_acara || "—" },
    { label: "Tempat", value: detail.fasilitas.nama },
    { label: "Tanggal", value: displayDate(selectedDate) },
    { label: "Jam", value: startHour >= 0 && endHour > startHour ? `${displayHour(formatHour(startHour))}–${displayHour(formatHour(endHour))} WIB` : "" },
    { label: "Estimasi biaya", value: `Rp${money(total)}`, highlight: true },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Stepper currentStep={state.currentStep} furthestStep={state.furthestStep} onStepChange={goToStep} />
        <FormCard
          busy={isSubmitting}
          nextLabel={state.currentStep === 4 ? "Kirim Permohonan" : "Selanjutnya"}
          onBack={state.currentStep > 1 ? () => goToStep(state.currentStep - 1) : undefined}
          onNext={nextStep}
          step={state.currentStep}
          title={["Data Peminjam", "Data Acara", "Jadwal", "Tinjau & Kirim"][state.currentStep - 1]}
        >
          {state.message ? <p className={styles.message} role="alert">{state.message}</p> : null}
          {state.currentStep === 1 ? (
            <div className={styles.fieldsStack}>
              <TextField autoComplete="name" error={state.errors.nama_peminjam} id="nama_peminjam" label="Nama lengkap" onChange={(event) => updateField("nama_peminjam", event.target.value)} placeholder="Nama sesuai identitas" required value={state.nama_peminjam} />
              <TextField autoComplete="tel" error={state.errors.no_hp} id="no_hp" inputMode="tel" label="Nomor HP" onChange={(event) => updateField("no_hp", event.target.value)} placeholder="Contoh: 081234567890" required type="tel" value={state.no_hp} />
              <TextField autoComplete="email" error={state.errors.email} id="email" label="Email" onChange={(event) => updateField("email", event.target.value)} placeholder="nama@email.com" required type="email" value={state.email} />
            </div>
          ) : null}

          {state.currentStep === 2 ? (
            <div className={styles.fieldsStepTwo}>
              <TextField error={state.errors.nama_acara} id="nama_acara" label="Nama acara" onChange={(event) => updateField("nama_acara", event.target.value)} placeholder="Contoh: Workshop Mahasiswa" required value={state.nama_acara} />
              <div className={styles.twoColumns}>
                <SelectField error={state.errors.jenis_acara_id} id="jenis_acara_id" label="Jenis acara" onChange={(event) => updateField("jenis_acara_id", event.target.value)} options={eventOptions} placeholder="Pilih jenis acara" required value={state.jenis_acara_id} />
                <TextField error={state.errors.jumlah_peserta} hint={`Maksimal ${detail.fasilitas.kapasitas} orang`} id="jumlah_peserta" inputMode="numeric" label="Jumlah peserta" min={1} onChange={(event) => updateField("jumlah_peserta", event.target.value)} placeholder="Masukkan jumlah" required type="number" value={state.jumlah_peserta} />
              </div>
              <TextareaField error={state.errors.deskripsi_acara} id="deskripsi_acara" label="Deskripsi (opsional)" onChange={(event) => updateField("deskripsi_acara", event.target.value)} placeholder="Jelaskan tujuan dan gambaran acara Anda..." value={state.deskripsi_acara} />
            </div>
          ) : null}

          {state.currentStep === 3 ? (
            <div className={styles.scheduleStep}>
              <Calendar errorId={state.errors.tanggal ? "tanggal-error" : undefined} key={selectedDate.slice(0, 7)} minDate={minDate} onDateChange={(date) => {
                if (date !== selectedDate) updateSchedule(date, -1, -1);
              }} variant="form" />
              {state.errors.tanggal ? <p className={styles.fieldError} id="tanggal-error" role="alert">{state.errors.tanggal}</p> : null}
              <TimeSlots errorId={state.errors.jam ? "jam-error" : undefined} onSelectionChange={(selection) => updateSchedule(selection.date, selection.start, selection.end)} variant="form" />
              {state.errors.jam ? <p className={styles.fieldError} id="jam-error" role="alert">{state.errors.jam}</p> : null}
              <div className={styles.scheduleSummary}>
                <div><CalendarDays aria-hidden="true" size={16} /><span><small>Tanggal dipilih</small><strong>{displayDate(selectedDate)}</strong></span></div>
                <div><Clock3 aria-hidden="true" size={16} /><span><small>Jam dipilih</small><strong>{startHour >= 0 && endHour > startHour ? `${displayHour(formatHour(startHour))}–${displayHour(formatHour(endHour))} WIB` : "Pilih jam mulai dan selesai"}</strong></span></div>
              </div>
            </div>
          ) : null}

          {state.currentStep === 4 ? (
            <div className={styles.reviewStep}>
              <ReviewTable rows={reviewRows} />
              <div>
                <Button disabled={isSubmitting} onClick={() => goToStep(3)} type="button" variant="ghost">
                  Ubah Jadwal
                </Button>
              </div>
              <div className={styles.terms}>
                <input
                  aria-describedby={state.errors.setuju_ketentuan ? "setuju_ketentuan-error" : undefined}
                  aria-invalid={Boolean(state.errors.setuju_ketentuan)}
                  checked={state.setuju_ketentuan}
                  id="setuju_ketentuan"
                  onChange={(event) => updateField("setuju_ketentuan", event.target.checked)}
                  type="checkbox"
                />
                <label htmlFor="setuju_ketentuan">Saya menyetujui ketentuan sewa fasilitas.</label>
              </div>
              {state.errors.setuju_ketentuan ? <p className={styles.fieldError} id="setuju_ketentuan-error" role="alert">{state.errors.setuju_ketentuan}</p> : null}
            </div>
          ) : null}
        </FormCard>
        <VenueSummary detail={detail} />
      </div>
    </div>
  );
}

export default function AjukanPeminjamanForm(props: Props) {
  return (
    <BookingStateProvider
      bookedSlots={props.detail.slot_peminjaman}
      closedSlots={props.detail.jadwal_ditutup}
      earliestStartAt={props.earliestStartAt}
      initialDate={props.initialDate}
      initialEndHour={props.initialEndHour}
      initialStartHour={props.initialStartHour}
      maxDuration={props.maxDuration}
      operatingHours={props.detail.jam_operasional}
      selectionMode="range"
    >
      <FormFlow {...props} />
    </BookingStateProvider>
  );
}
