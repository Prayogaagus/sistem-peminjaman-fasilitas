import type { BookingDetail } from "./types";

export const initialBookingDetails: Record<string, BookingDetail> = {
  "PJM-001": {
    borrowerPhone: "0812-3456-7890",
    borrowerEmail: "agus.prayoga@email.com",
    borrowerInstitution: "Umum / Perseorangan",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 100,
    facilityImage: null,
    facilityAmenities: [
      "Parkir luas",
      "Toilet",
      "Kursi & meja",
      "Sound system",
      "Wi-Fi",
    ],
    openingHours: "08.00–23.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 100000,

    activityName: "Pertemuan dan Diskusi",
    activityType: "Pertemuan",
    activityPurpose:
      "Kegiatan pertemuan untuk membahas koordinasi dan rencana kegiatan bersama.",
    participantCount: 35,
    additionalEquipment: "Proyektor, sound system, dan meja tambahan",

    estimatedCost: 150000,
    submittedAt: "2026-10-10T09:30:00",
  },

  "PJM-002": {
    borrowerPhone: "0813-4567-8901",
    borrowerEmail: "rizky.pratama@email.com",
    borrowerInstitution: "Komunitas Olahraga",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 30,
    facilityImage: null,
    facilityAmenities: [
      "Area parkir",
      "Toilet",
      "Tribun penonton",
      "Ruang ganti",
    ],
    openingHours: "07.00–21.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 75000,

    activityName: "Latihan Basket",
    activityType: "Olahraga",
    activityPurpose: "Kegiatan latihan basket rutin bersama anggota komunitas.",
    participantCount: 15,
    additionalEquipment: "Bola basket dan perlengkapan latihan",

    estimatedCost: 150000,
    submittedAt: "2026-10-11T10:15:00",
  },

  "PJM-003": {
    borrowerPhone: "0812-5678-9012",
    borrowerEmail: "dina.amelia@email.com",
    borrowerInstitution: "Organisasi Mahasiswa",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 150,
    facilityImage: null,
    facilityAmenities: ["Parkir luas", "Toilet", "Tribun", "Ruang ganti"],
    openingHours: "07.00–21.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 150000,

    activityName: "Kegiatan Olahraga",
    activityType: "Olahraga",
    activityPurpose: "Kegiatan olahraga bersama komunitas.",
    participantCount: 40,
    additionalEquipment: "Peralatan olahraga pribadi",

    estimatedCost: 300000,
    submittedAt: "2026-10-12T08:45:00",
  },

  "PJM-004": {
    borrowerPhone: "0813-5678-9012",
    borrowerEmail: "fajar.ramadhan@email.com",
    borrowerInstitution: "Umum / Perseorangan",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 100,
    facilityImage: null,
    facilityAmenities: [
      "Parkir luas",
      "Toilet",
      "Kursi & meja",
      "Proyektor",
      "Wi-Fi",
    ],
    openingHours: "08.00–23.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 100000,

    activityName: "Seminar dan Diskusi",
    activityType: "Seminar & Pelatihan",
    activityPurpose: "Kegiatan seminar dan diskusi kelompok.",
    participantCount: 50,
    additionalEquipment: "Proyektor dan sound system",

    estimatedCost: 200000,
    submittedAt: "2026-10-13T09:00:00",
  },

  "PJM-005": {
    borrowerPhone: "0812-6789-0123",
    borrowerEmail: "siti.rahma@email.com",
    borrowerInstitution: "Komunitas Masyarakat",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 150,
    facilityImage: null,
    facilityAmenities: [
      "Area parkir",
      "Toilet",
      "Area terbuka",
      "Tempat duduk",
    ],
    openingHours: "06.00–18.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 50000,

    activityName: "Kegiatan Komunitas",
    activityType: "Kegiatan Masyarakat",
    activityPurpose: "Kegiatan berkumpul bersama komunitas.",
    participantCount: 30,
    additionalEquipment: "Perlengkapan kegiatan pribadi",

    estimatedCost: 100000,
    submittedAt: "2026-10-14T11:00:00",
  },

  "PJM-006": {
    borrowerPhone: "0813-6789-0123",
    borrowerEmail: "andi.saputra@email.com",
    borrowerInstitution: "Komunitas Olahraga",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 30,
    facilityImage: null,
    facilityAmenities: ["Parkir", "Toilet", "Ruang ganti", "Tempat duduk"],
    openingHours: "07.00–21.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 75000,

    activityName: "Pertandingan Futsal",
    activityType: "Olahraga",
    activityPurpose: "Kegiatan olahraga dan pertandingan persahabatan.",
    participantCount: 20,
    additionalEquipment: "Bola dan perlengkapan futsal",

    estimatedCost: 150000,
    submittedAt: "2026-10-15T13:20:00",
  },

  "PJM-007": {
    borrowerPhone: "0812-7890-1234",
    borrowerEmail: "putri.lestari@email.com",
    borrowerInstitution: "Organisasi Masyarakat",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 100,
    facilityImage: null,
    facilityAmenities: ["Parkir luas", "Toilet", "Kursi & meja", "Wi-Fi"],
    openingHours: "08.00–23.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 100000,

    activityName: "Pertemuan Komunitas",
    activityType: "Pertemuan",
    activityPurpose: "Kegiatan pertemuan rutin komunitas.",
    participantCount: 25,
    additionalEquipment: "Meja dan kursi tambahan",

    estimatedCost: 200000,
    submittedAt: "2026-10-09T08:30:00",
  },

  "PJM-008": {
    borrowerPhone: "0813-7890-1234",
    borrowerEmail: "budi.santoso@email.com",
    borrowerInstitution: "Komunitas Olahraga",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 150,
    facilityImage: null,
    facilityAmenities: ["Parkir luas", "Toilet", "Tribun", "Ruang ganti"],
    openingHours: "07.00–21.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 150000,

    activityName: "Kegiatan Olahraga",
    activityType: "Olahraga",
    activityPurpose: "Kegiatan olahraga bersama.",
    participantCount: 40,
    additionalEquipment: "Perlengkapan olahraga",

    estimatedCost: 300000,
    submittedAt: "2026-10-10T10:00:00",
  },

  "PJM-009": {
    borrowerPhone: "0812-8901-2345",
    borrowerEmail: "nadia.putri@email.com",
    borrowerInstitution: "Umum / Perseorangan",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 30,
    facilityImage: null,
    facilityAmenities: [
      "Area parkir",
      "Toilet",
      "Tribun penonton",
      "Ruang ganti",
    ],
    openingHours: "07.00–21.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 75000,

    activityName: "Latihan Basket",
    activityType: "Olahraga",
    activityPurpose: "Latihan olahraga bersama kelompok.",
    participantCount: 12,
    additionalEquipment: "Bola basket",

    estimatedCost: 150000,
    submittedAt: "2026-10-16T09:45:00",
  },

  "PJM-010": {
    borrowerPhone: "0813-8901-2345",
    borrowerEmail: "dimas.kurniawan@email.com",
    borrowerInstitution: "Komunitas Masyarakat",

    facilityLocation: "Kota Pangkalpinang",
    facilityCapacity: 150,
    facilityImage: null,
    facilityAmenities: [
      "Area parkir",
      "Toilet",
      "Area terbuka",
      "Tempat duduk",
    ],
    openingHours: "06.00–18.00 WIB",
    openingDays: "Senin–Minggu",
    hourlyRate: 50000,

    activityName: "Kegiatan Rekreasi",
    activityType: "Kegiatan Masyarakat",
    activityPurpose: "Kegiatan rekreasi bersama kelompok.",
    participantCount: 30,
    additionalEquipment: "Perlengkapan kegiatan pribadi",

    estimatedCost: 100000,
    submittedAt: "2026-10-17T14:00:00",
  },
};
