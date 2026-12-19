import type { Booking } from "./types";


export const initialBookings: Booking[] = [
  {
    id: "PJM-001",
    borrower: "Agus Prayoga",
    facility: "Aula Pertemuan",
    date: "2026-10-14",
    startTime: "13:00",
    endTime: "14:30",
    status: "Menunggu",
  },
  {
    id: "PJM-002",
    borrower: "Rizky Pratama",
    facility: "Lapangan Basket",
    date: "2026-10-15",
    startTime: "08:00",
    endTime: "10:00",
    status: "Menunggu",
  },
  {
    id: "PJM-003",
    borrower: "Dina Amelia",
    facility: "Gor Depati Bahrein",
    date: "2026-10-14",
    startTime: "09:00",
    endTime: "11:00",
    status: "Disetujui",
  },
  {
    id: "PJM-004",
    borrower: "Fajar Ramadhan",
    facility: "Aula Pertemuan",
    date: "2026-10-16",
    startTime: "13:00",
    endTime: "15:00",
    status: "Disetujui",
  },
  {
    id: "PJM-005",
    borrower: "Siti Rahma",
    facility: "Taman Merdeka",
    date: "2026-10-17",
    startTime: "07:00",
    endTime: "09:00",
    status: "Ditolak",
  },
  {
    id: "PJM-006",
    borrower: "Andi Saputra",
    facility: "Lapangan Futsal",
    date: "2026-10-18",
    startTime: "15:00",
    endTime: "17:00",
    status: "Ditolak",
  },
  {
    id: "PJM-007",
    borrower: "Putri Lestari",
    facility: "Aula Pertemuan",
    date: "2026-10-12",
    startTime: "10:00",
    endTime: "12:00",
    status: "Selesai",
  },
  {
    id: "PJM-008",
    borrower: "Budi Santoso",
    facility: "Gor Depati Bahrein",
    date: "2026-10-13",
    startTime: "08:00",
    endTime: "10:00",
    status: "Selesai",
  },
  {
    id: "PJM-009",
    borrower: "Nadia Putri",
    facility: "Lapangan Basket",
    date: "2026-10-19",
    startTime: "14:00",
    endTime: "16:00",
    status: "Menunggu",
  },
  {
    id: "PJM-010",
    borrower: "Dimas Kurniawan",
    facility: "Taman Merdeka",
    date: "2026-10-20",
    startTime: "07:00",
    endTime: "09:00",
    status: "Disetujui",
  },
];

export const initialBookingDetails: Record<string, BookingDetail> = {
  "PJM-001": {
    email: "agus.prayoga@example.com",
    phone: "08xx-xxxx-0001",
    institution: "Umum / Perseorangan",
    address: "Pangkalpinang",

    purpose: "Kegiatan Pertemuan",
    description:
      "Penggunaan aula untuk kegiatan pertemuan dan koordinasi peserta.",
    participantCount: 30,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 100,

    submittedAt: "2026-10-10T09:30:00",
    additionalNotes:
      "Membutuhkan fasilitas kursi dan meja untuk kegiatan pertemuan.",

    documents: [],
  },

  "PJM-002": {
    email: "rizky.pratama@example.com",
    phone: "08xx-xxxx-0002",
    institution: "Komunitas Olahraga",
    address: "Pangkalpinang",

    purpose: "Latihan Olahraga",
    description: "Kegiatan latihan basket rutin bersama anggota komunitas.",
    participantCount: 15,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 30,

    submittedAt: "2026-10-11T10:15:00",
    additionalNotes:
      "Memerlukan lapangan dalam kondisi baik dan siap digunakan.",

    documents: [],
  },

  "PJM-003": {
    email: "dina.amelia@example.com",
    phone: "08xx-xxxx-0003",
    institution: "Organisasi Mahasiswa",
    address: "Pangkalpinang",

    purpose: "Kegiatan Organisasi",
    description:
      "Pertemuan organisasi untuk membahas agenda kegiatan internal.",
    participantCount: 25,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 50,

    submittedAt: "2026-10-09T13:00:00",
    additionalNotes: "Penggunaan fasilitas sesuai jadwal yang diajukan.",

    documents: [],
  },

  "PJM-004": {
    email: "fajar.ramadhan@example.com",
    phone: "08xx-xxxx-0004",
    institution: "Umum / Perseorangan",
    address: "Pangkalpinang",

    purpose: "Seminar",
    description:
      "Penyelenggaraan seminar dengan peserta dari beberapa komunitas.",
    participantCount: 45,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 100,

    submittedAt: "2026-10-12T08:45:00",
    additionalNotes: "Membutuhkan pengaturan tempat duduk peserta.",

    documents: [],
  },

  "PJM-005": {
    email: "siti.rahma@example.com",
    phone: "08xx-xxxx-0005",
    institution: "Komunitas Masyarakat",
    address: "Pangkalpinang",

    purpose: "Kegiatan Masyarakat",
    description:
      "Kegiatan berkumpul dan berinteraksi bersama masyarakat sekitar.",
    participantCount: 40,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 150,

    submittedAt: "2026-10-13T11:20:00",
    additionalNotes: "Pengajuan menggunakan area taman.",

    documents: [],
  },

  "PJM-006": {
    email: "andi.saputra@example.com",
    phone: "08xx-xxxx-0006",
    institution: "Komunitas Olahraga",
    address: "Pangkalpinang",

    purpose: "Pertandingan Futsal",
    description: "Kegiatan pertandingan persahabatan antaranggota komunitas.",
    participantCount: 20,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 30,

    submittedAt: "2026-10-14T14:00:00",
    additionalNotes: "Membutuhkan lapangan untuk pertandingan.",

    documents: [],
  },

  "PJM-007": {
    email: "putri.lestari@example.com",
    phone: "08xx-xxxx-0007",
    institution: "Organisasi Masyarakat",
    address: "Pangkalpinang",

    purpose: "Pertemuan Rutin",
    description:
      "Pertemuan rutin anggota organisasi untuk koordinasi kegiatan.",
    participantCount: 20,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 100,

    submittedAt: "2026-10-08T09:00:00",
    additionalNotes: "Kegiatan telah selesai dilaksanakan.",

    documents: [],
  },

  "PJM-008": {
    email: "budi.santoso@example.com",
    phone: "08xx-xxxx-0008",
    institution: "Komunitas Olahraga",
    address: "Pangkalpinang",

    purpose: "Latihan Olahraga",
    description: "Latihan olahraga bersama anggota komunitas.",
    participantCount: 18,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 50,

    submittedAt: "2026-10-09T08:30:00",
    additionalNotes: "Kegiatan telah selesai dilaksanakan.",

    documents: [],
  },

  "PJM-009": {
    email: "nadia.putri@example.com",
    phone: "08xx-xxxx-0009",
    institution: "Umum / Perseorangan",
    address: "Pangkalpinang",

    purpose: "Latihan Basket",
    description: "Penggunaan lapangan untuk kegiatan latihan basket bersama.",
    participantCount: 12,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 30,

    submittedAt: "2026-10-15T10:00:00",
    additionalNotes: "Memerlukan akses lapangan sesuai jadwal.",

    documents: [],
  },

  "PJM-010": {
    email: "dimas.kurniawan@example.com",
    phone: "08xx-xxxx-0010",
    institution: "Komunitas Masyarakat",
    address: "Pangkalpinang",

    purpose: "Kegiatan Rekreasi",
    description: "Kegiatan rekreasi bersama anggota komunitas di area taman.",
    participantCount: 35,

    facilityLocation: "Pangkalpinang",
    facilityCapacity: 150,

    submittedAt: "2026-10-16T13:30:00",
    additionalNotes: "Penggunaan area taman sesuai ketentuan fasilitas.",

    documents: [],
  },
};