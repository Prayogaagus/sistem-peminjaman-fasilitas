import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { PrismaClient, type Prisma, type StatusPeminjaman } from "../src/generated/prisma/client";
import { hariIniWIB } from "../src/lib/waktu";

const connectionString = z.url().parse(process.env.DATABASE_URL);
const target = new URL(connectionString);
if (!["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) || target.pathname !== "/pkpvenue") {
  throw new Error("Seed demo ditujukan untuk database pkpvenue lokal.");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString, options: "-c TimeZone=UTC" }) });
type Tx = Prisma.TransactionClient;
const kategori = [
  ["gedung-aula", "Gedung & Aula"], ["taman", "Taman"],
  ["wisata-pantai", "Wisata pantai"], ["auditorium", "Auditorium"],
];
const sarana = [
  ["Area parkir luas", "parking"], ["Toilet umum", "toilet"], ["Panggung", "stage"],
  ["Kursi & meja", "chair"], ["Wi-Fi gratis", "wifi"], ["Sumber listrik", "power"],
];
const jenis = ["Seminar & Pelatihan", "Rapat / Pertemuan", "Pertunjukan & Budaya", "Pendidikan", "Olahraga", "Lainnya"];
const pengaturan = {
  jam_bantuan_mulai: "08:00", jam_bantuan_selesai: "16:00", estimasi_balas_menit: "5",
  sla_proses_hari_kerja: "2", min_pengajuan_hari_sebelum: "0", batas_pembatalan_hari: "1",
  biaya_layanan: "0", maks_durasi_jam: "24", kontak_alamat: "", kontak_telepon: "", kontak_email: "",
};
const faq = [
  ["Bagaimana cara mengajukan peminjaman?", "Pilih tempat, cek ketersediaan jadwal, lalu lengkapi formulir 4 langkah dan kirim permohonan Anda."],
  ["Berapa lama proses persetujuan?", ""],
  ["Bagaimana cara membatalkan peminjaman?", ""],
  ["Di mana saya bisa melihat struk?", ""],
];

async function katalog(tx: Tx, createdBy: number) {
  const kategoriIds: number[] = [];
  for (const [slug, nama] of kategori) {
    const row = await tx.kategoriFasilitas.upsert({ where: { slug }, create: { slug, nama }, update: {} });
    kategoriIds.push(row.id);
  }
  const saranaIds: number[] = [];
  for (const [nama, icon] of sarana) {
    const row = await tx.sarana.upsert({ where: { nama }, create: { nama, icon }, update: {} });
    saranaIds.push(row.id);
  }
  const venues = [
    { nama: "Wilhelmina Park", slug: "wilhelmina-park", kategori: 1, alamat: "Taman Sari, Kec. Taman Sari, Kota Pangkalpinang", kapasitas: 200, hargaPerJam: 100000 },
    { nama: "Pantai Pasir Padi", slug: "pantai-pasir-padi", kategori: 2, alamat: "Air Itam, Pangkalpinang", kapasitas: 500, hargaPerJam: 50000 },
    { nama: "Gedung Serbaguna Pangkalpinang", slug: "gedung-serbaguna-pangkalpinang", kategori: 0, alamat: "TODO: alamat resmi", kapasitas: 200, hargaPerJam: 250000 },
    ...Array.from({ length: 21 }, (_, i) => ({
      nama: `Tempat acara contoh ${i + 4}`, slug: `tempat-acara-contoh-${i + 4}`,
      kategori: i % 4, alamat: "TODO: alamat resmi", kapasitas: [40, 80, 160, 350][i % 4],
      hargaPerJam: [75000, 125000, 250000, 400000][i % 4],
    })),
  ];
  const fasilitas = [];
  for (const [index, venue] of venues.entries()) {
    const { kategori: posisi, ...data } = venue;
    const row = await tx.fasilitas.upsert({
      where: { slug: venue.slug }, update: {},
      create: {
        ...data, createdBy, kategoriFasilitasId: kategoriIds[posisi], labelLokasi: "Pangkalpinang",
        deskripsi: "Data contoh untuk pengembangan lokal.",
        foto: { create: { url: "/images/venue-placeholder.svg", altText: `Foto ${venue.nama} belum tersedia`, isCover: true } },
        aturan: { create: { isi: "TODO: lengkapi ketentuan sewa resmi." } },
        sarana: { create: [saranaIds[index % 6], saranaIds[(index + 1) % 6]].map(saranaId => ({ saranaId })) },
        jamOperasional: { create: Array.from({ length: 7 }, (_, i) => ({ hari: i + 1 })) },
      },
    });
    fasilitas.push(row);
  }
  return fasilitas;
}

async function seed(tx: Tx, passwordHash: string) {
  const users = [];
  // The second borrower owns existing booking fixtures.
  for (const login of ["admin", "peminjam1", "peminjam2"]) {
    const email = `${login}@example.test`;
    users.push(await tx.pengguna.upsert({
      where: { email }, update: {},
      create: { email, namaLengkap: `Demo ${login}`, passwordHash, role: login === "admin" ? "admin" : "peminjam", isVerified: true },
    }));
  }
  const [admin, ...peminjam] = users;
  const fasilitas = await katalog(tx, admin.id);
  const acara = [];
  for (const nama of jenis) {
    acara.push(await tx.jenisAcara.upsert({ where: { nama }, create: { nama }, update: {} }));
  }
  for (const [kunci, nilai] of Object.entries(pengaturan)) {
    await tx.pengaturanSitus.upsert({ where: { kunci }, create: { kunci, nilai }, update: {} });
  }
  for (const [index, [pertanyaan, jawaban]] of faq.entries()) {
    // Pertanyaan tidak unik pada skema. Pertahankan jawaban yang telah diedit.
    if (!await tx.faq.findFirst({ where: { pertanyaan }, select: { id: true } })) {
      await tx.faq.create({ data: { pertanyaan, jawaban: jawaban || "TODO: lengkapi jawaban resmi.", sortOrder: index + 1, isActive: Boolean(jawaban) } });
    }
  }

  const histories: StatusPeminjaman[][] = [
    ["menunggu"], ["menunggu", "disetujui"], ["menunggu", "disetujui", "berlangsung"],
    ["menunggu", "disetujui", "berlangsung", "selesai"], ["menunggu", "ditolak"],
    ["menunggu", "dibatalkan"], ["menunggu", "disetujui", "berlangsung", "selesai"],
  ];
  const days = [24, 23, 19, 16, 25, 26, 17];
  for (const [i, history] of histories.entries()) {
    const status = history[history.length - 1];
    const pengguna = peminjam[i % 2];
    const venue = fasilitas[i % 3];
    const kode = `PKP-2026-${String(i + 1).padStart(4, "0")}`;
    const tanggal = new Date(Date.UTC(2026, 11, days[i]));
    const submittedAt = new Date(Date.UTC(2026, 11, days[i] - 5, 2));
    const decisionAt = new Date(Date.UTC(2026, 11, days[i] - 4, 2));
    const startAt = new Date(Date.UTC(2026, 11, days[i], 3)); // 10.00 WIB
    const endAt = new Date(Date.UTC(2026, 11, days[i], 5));
    const total = venue.hargaPerJam * 2;
    const approvedOrRejected = history.includes("disetujui") || status === "ditolak";
    await tx.peminjaman.upsert({
      where: { kode }, update: {},
      create: {
        kode, status, penggunaId: pengguna.id, fasilitasId: venue.id, jenisAcaraId: acara[i % acara.length].id,
        namaPeminjam: pengguna.namaLengkap, noHp: "000000000000", email: pengguna.email,
        namaAcara: `Acara demo ${i + 1}`, jumlahPeserta: 20, tanggal,
        jamMulai: new Date("1970-01-01T10:00:00Z"), jamSelesai: new Date("1970-01-01T12:00:00Z"),
        durasiJam: 2, hargaPerJam: venue.hargaPerJam, totalBiaya: total, submittedAt, createdAt: submittedAt,
        processedBy: approvedOrRejected ? admin.id : null, processedAt: approvedOrRejected ? decisionAt : null,
        alasanPenolakan: status === "ditolak" ? "Contoh penolakan permohonan." : null,
        cancelledAt: status === "dibatalkan" ? decisionAt : null,
        alasanPembatalan: status === "dibatalkan" ? "Contoh pembatalan oleh peminjam." : null,
        log: { create: history.map((statusKe, index) => ({
          statusDari: history[index - 1] ?? null, statusKe,
          changedBy: { menunggu: pengguna.id, dibatalkan: pengguna.id, disetujui: admin.id, ditolak: admin.id, berlangsung: null, selesai: null }[statusKe],
          createdAt: [submittedAt, decisionAt, startAt, endAt][index],
        })) },
        slot: { create: ["ditolak", "dibatalkan"].includes(status) ? [] : [10, 11].map(jamSlot => ({ jamSlot, tanggalSlot: tanggal, fasilitasId: venue.id })) },
        struk: history.includes("disetujui")
          ? { create: { nomorStruk: kode, tanggalTerbit: new Date(hariIniWIB(decisionAt)), subtotal: total, total, createdAt: decisionAt } }
          : undefined,
        ulasan: status === "selesai" ? { create: { fasilitasId: venue.id, penggunaId: pengguna.id, rating: i === 3 ? 4 : 5, createdAt: endAt } } : undefined,
      },
    });
  }
  const sequence = await tx.urutanKode.upsert({ where: { tahun: 2026 }, create: { tahun: 2026, nomorTerakhir: histories.length }, update: {} });
  if (sequence.nomorTerakhir < histories.length) {
    await tx.urutanKode.update({ where: { tahun: 2026 }, data: { nomorTerakhir: histories.length } });
  }
  for (const { id } of fasilitas) {
    const stats = await tx.ulasan.aggregate({ where: { fasilitasId: id, isVisible: true }, _avg: { rating: true }, _count: true });
    await tx.fasilitas.update({ where: { id }, data: { ratingAvg: stats._avg.rating ?? 0, reviewCount: stats._count } });
  }
}

async function main() {
  const passwordHash = await bcrypt.hash(z.string().min(8).refine(value => Buffer.byteLength(value) <= 72).parse(process.env.SEED_DEMO_PASSWORD), 12);
  await prisma.$transaction(tx => seed(tx, passwordHash), { isolationLevel: "Serializable", timeout: 60000 });
  console.log("Seed lokal PKPVenue berhasil.");
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
