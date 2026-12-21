export type BookingStatus = "Menunggu" | "Disetujui" | "Ditolak" | "Selesai" | "Berlangsung" | "Dibatalkan";

export type Booking = {
  id: string;
  borrower: string;
  facility: string;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
};

export type BookingDetail = {
  // Informasi peminjam
  borrowerPhone: string;
  borrowerEmail: string;
  borrowerInstitution: string;

  // Informasi fasilitas
  facilityLocation: string;
  facilityCapacity: number;
  facilityImage: string | null;
  facilityAmenities: string[];
  openingHours: string;
  openingDays: string;
  hourlyRate: number;

  // Informasi kegiatan
  activityName: string;
  activityType: string;
  activityPurpose: string;
  participantCount: number;
  additionalEquipment: string;

  // Biaya
  estimatedCost: number;

  // Informasi pengajuan
  submittedAt: string;

};
