import { initialBookings } from "../data";

export type HistoryStatus =
  | "Berlangsung"
  | "Selesai"
  | "Dibatalkan"
  | "Ditolak";

export type BookingHistory = {
  id: string;
  activityName: string;
  institution: string;
  participantCount: number;
  totalCost: number;
  status: HistoryStatus;
  facilityImage: string | null;
};

const historyDetails: Record<string, Omit<BookingHistory, "id" | "status">> = {
  "PJM-003": {
    activityName: "Kegiatan Olahraga",
    institution: "Organisasi Mahasiswa",
    participantCount: 40,
    totalCost: 300000,
    facilityImage: null,
  },
  "PJM-004": {
    activityName: "Seminar dan Diskusi",
    institution: "Umum / Perseorangan",
    participantCount: 50,
    totalCost: 200000,
    facilityImage: null,
  },
  "PJM-005": {
    activityName: "Kegiatan Komunitas",
    institution: "Komunitas Masyarakat",
    participantCount: 30,
    totalCost: 100000,
    facilityImage: null,
  },
  "PJM-006": {
    activityName: "Pertandingan Futsal",
    institution: "Komunitas Olahraga",
    participantCount: 20,
    totalCost: 150000,
    facilityImage: null,
  },
  "PJM-007": {
    activityName: "Pertemuan Komunitas",
    institution: "Organisasi Masyarakat",
    participantCount: 25,
    totalCost: 200000,
    facilityImage: null,
  },
  "PJM-008": {
    activityName: "Kegiatan Olahraga",
    institution: "Komunitas Olahraga",
    participantCount: 40,
    totalCost: 300000,
    facilityImage: null,
  },
  "PJM-010": {
    activityName: "Kegiatan Rekreasi",
    institution: "Komunitas Masyarakat",
    participantCount: 30,
    totalCost: 100000,
    facilityImage: null,
  },
};

export const initialBookingHistory: BookingHistory[] = initialBookings
  .filter((booking) => booking.status !== "Menunggu")
  .map((booking) => {
    const additionalData = historyDetails[booking.id];

    return {
      id: booking.id,
      activityName: additionalData?.activityName ?? "Kegiatan Peminjaman",
      institution: additionalData?.institution ?? "Umum / Perseorangan",
      participantCount: additionalData?.participantCount ?? 0,
      totalCost: additionalData?.totalCost ?? 0,
      facilityImage: additionalData?.facilityImage ?? null,
      status: booking.status === "Disetujui" ? "Berlangsung" : booking.status,
    };
  });
