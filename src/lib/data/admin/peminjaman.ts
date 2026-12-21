import "server-only";
import { prisma } from "@/lib/prisma";
import { hariIniWIB, jamSQL, tanggalSQL } from "@/lib/waktu";
import { labelStatusPeminjaman as labels } from "@/lib/status-peminjaman-admin";
import type { Prisma, StatusPeminjaman } from "@/generated/prisma/client";
import { wajibAdmin } from "./akses";

const foto = { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }], take: 1, select: { url: true } } satisfies Prisma.Fasilitas$fotoArgs;
const bookingSelect = { kode: true, namaPeminjam: true, tanggal: true, jamMulai: true, jamSelesai: true,
  status: true, fasilitas: { select: { nama: true } } } as const;

function ringkas(row: {
  kode: string; namaPeminjam: string; tanggal: Date; jamMulai: Date; jamSelesai: Date;
  status: StatusPeminjaman; fasilitas: { nama: string };
}) {
  return { id: row.kode, borrower: row.namaPeminjam, facility: row.fasilitas.nama, date: tanggalSQL(row.tanggal),
    startTime: jamSQL(row.jamMulai), endTime: jamSQL(row.jamSelesai), status: labels[row.status] };
}

export async function daftarPeminjamanAdmin() {
  await wajibAdmin();
  return (await prisma.peminjaman.findMany({ orderBy: [{ submittedAt: "desc" }, { id: "desc" }], select: bookingSelect })).map(ringkas);
}

export async function riwayatPeminjamanAdmin() {
  await wajibAdmin();
  return (await prisma.peminjaman.findMany({ where: { status: { in: ["ditolak", "dibatalkan", "selesai", "berlangsung"] } },
    orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    select: { ...bookingSelect, totalBiaya: true, namaAcara: true, instansi: true, jumlahPeserta: true, fasilitas: { select: { nama: true, foto } } },
  })).map(row => ({ ...ringkas(row), activityName: row.namaAcara, totalCost: row.totalBiaya, facilityImage: row.fasilitas.foto[0]?.url,
    institution: row.instansi ?? "—", participantCount: row.jumlahPeserta }));
}

export async function detailPeminjamanAdmin(kode: string) {
  await wajibAdmin();
  if (kode.length > 40) return null;
  const row = await prisma.peminjaman.findUnique({ where: { kode }, select: {
    ...bookingSelect, id: true, email: true, noHp: true, instansi: true, namaAcara: true, deskripsiAcara: true,
    jumlahPeserta: true, hargaPerJam: true, biayaLayanan: true, totalBiaya: true, submittedAt: true, durasiJam: true,
    catatanAdmin: true, alasanPenolakan: true, alasanPembatalan: true, jenisAcara: { select: { nama: true } },
    log: { orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: {
      id: true, createdAt: true, statusDari: true, statusKe: true, catatan: true,
      pengubah: { select: { namaLengkap: true } },
    } },
    fasilitas: { select: { nama: true, alamat: true, kapasitas: true, foto,
      sarana: { select: { sarana: { select: { nama: true } } } },
      jamOperasional: { where: { isOpen: true }, orderBy: { hari: "asc" },
        select: { hari: true, jamBuka: true, jamTutup: true } } } },
  } });
  if (!row) return null;
  const days = ["", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  return { booking: ringkas(row), bookingId: row.id, duration: row.durasiJam, status: row.status,
    adminNote: row.catatanAdmin ?? row.alasanPenolakan ?? row.alasanPembatalan,
    rejection: row.alasanPenolakan, cancellation: row.alasanPembatalan,
    history: row.log.map(entry => ({
      id: entry.id, date: entry.createdAt.toISOString(), from: entry.statusDari,
      to: entry.statusKe, actor: entry.pengubah?.namaLengkap ?? "Sistem", note: entry.catatan,
    })),
    detail: { borrowerPhone: row.noHp, borrowerEmail: row.email, borrowerInstitution: row.instansi ?? "—",
      facilityLocation: row.fasilitas.alamat, facilityCapacity: row.fasilitas.kapasitas, facilityImage: row.fasilitas.foto[0]?.url ?? null,
      facilityAmenities: row.fasilitas.sarana.map(x => x.sarana.nama),
      openingHours: row.fasilitas.jamOperasional.map(x => `${days[x.hari]} ${jamSQL(x.jamBuka)}–${jamSQL(x.jamTutup)}`).join(", ") || "—",
      openingDays: row.fasilitas.jamOperasional.map(x => days[x.hari]).join(", ") || "—",
      hourlyRate: row.hargaPerJam, activityName: row.namaAcara, activityType: row.jenisAcara.nama,
      activityPurpose: row.deskripsiAcara ?? "—", participantCount: row.jumlahPeserta, additionalEquipment: "—",
      serviceFee: row.biayaLayanan, estimatedCost: row.totalBiaya, submittedAt: row.submittedAt.toISOString() },
  };
}

export async function ulasanAdmin(take?: number) {
  await wajibAdmin();
  return (await prisma.ulasan.findMany({ take, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, rating: true, komentar: true, isVisible: true, createdAt: true, reply: true, peminjaman: { select: { kode: true } },
      pengguna: { select: { namaLengkap: true } }, fasilitas: { select: { nama: true } } },
  })).map(row => ({ id: row.id, name: row.pengguna.namaLengkap, rating: row.rating, isVisible: row.isVisible,
    comment: row.komentar ?? "", facility: row.fasilitas.nama, date: hariIniWIB(row.createdAt), reply: row.reply ?? "", bookingCode: row.peminjaman.kode }));
}

export async function dashboardAdmin() {
  await wajibAdmin();
  const today = hariIniWIB();
  const [counts, recent, schedule, reviews] = await Promise.all([
    prisma.peminjaman.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.peminjaman.findMany({ select: bookingSelect, orderBy: [{ submittedAt: "desc" }, { id: "desc" }], take: 10 }),
    prisma.peminjaman.findMany({ where: { tanggal: new Date(today), status: { in: ["disetujui", "berlangsung"] } },
      select: { ...bookingSelect, namaAcara: true }, orderBy: [{ jamMulai: "asc" }, { id: "asc" }] }),
    ulasanAdmin(3),
  ]);
  const count = (status: StatusPeminjaman) => counts.find(row => row.status === status)?._count._all ?? 0;
  return { today, stats: { total: counts.reduce((sum, row) => sum + row._count._all, 0), pending: count("menunggu"),
    active: count("disetujui") + count("berlangsung"), complete: count("selesai") },
    bookings: recent.map(ringkas),
    schedules: schedule.map(row => ({ ...ringkas(row), description: `${row.namaAcara} - ${row.namaPeminjam}` })), reviews };
}

export async function jawabUlasan(admin: number, id: number, reply: string) {
  const result = await prisma.ulasan.updateMany({ where: { id }, data: { reply, repliedBy: admin } });
  return result.count > 0;
}
