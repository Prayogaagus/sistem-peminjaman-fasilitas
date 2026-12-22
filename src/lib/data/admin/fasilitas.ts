import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hariIniWIB, jamSQL, tanggalValid, waktuWIB } from "@/lib/waktu";
import { kunciFasilitas } from "../kunci-fasilitas";
import { wajibAdmin } from "./akses";

export const idAdmin = z.int().min(1).max(2147483647);
const jam = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const tanggal = z.string().refine(x => Boolean(tanggalValid(x)));
const weekly = z.array(z.object({ day: z.int().min(1).max(7), open: z.boolean(), from: jam, to: jam }))
  .length(7).refine(rows => new Set(rows.map(row => row.day)).size === 7 && rows.every(row => row.to > row.from));
const facilitySchema = z.object({
  id: idAdmin.optional(), name: z.string().trim().min(1).max(160), location: z.string().trim().min(1).max(300),
  pricePerHour: z.int().min(0).max(2147483647), capacity: idAdmin, category: idAdmin,
  status: z.enum(["aktif", "nonaktif", "perawatan"]), description: z.string().trim().max(5000),
  photo: z.union([z.file().max(2 * 1024 * 1024).mime(["image/jpeg", "image/png"]), z.null()]),
  extraPhotos: z.array(z.union([
    z.string().trim().max(500).regex(/^\/(?!\/)[\w %./-]+$/),
    z.file().max(2 * 1024 * 1024).mime(["image/jpeg", "image/png"]),
  ])).max(10),
  removeCover: z.boolean(), amenities: z.array(idAdmin).max(100), rules: z.array(z.string().trim().min(1).max(300)).max(30),
  hours: weekly,
}).superRefine((facility, context) => {
  if (facility.id) return;
  if (facility.pricePerHour <= 0)
    context.addIssue({ code: "custom", path: ["pricePerHour"], message: "Harga harus lebih dari 0." });
  if (!facility.hours.some(day => day.open))
    context.addIssue({ code: "custom", path: ["hours"], message: "Aktifkan minimal satu hari." });
});
const hoursSelect = { orderBy: { hari: "asc" }, select: { hari: true, isOpen: true, jamBuka: true, jamTutup: true } } as const;
const renderHours = (rows: { hari: number; isOpen: boolean; jamBuka: Date; jamTutup: Date }[]) =>
  Array.from({ length: 7 }, (_, index) => {
    const day = index + 1;
    const row = rows.find(x => x.hari === day);
    return { day, open: row?.isOpen ?? false, from: row ? jamSQL(row.jamBuka) : "08:00", to: row ? jamSQL(row.jamTutup) : "23:00" };
  });
const sqlTime = (time: string) => new Date(`1970-01-01T${time}:00Z`);
type Tx = Prisma.TransactionClient;
type Hours = z.infer<typeof weekly>;
const failed = (message: string) => ({ ok: false as const, message });
const missing = () => failed("Fasilitas tidak ditemukan.");
const success = (slug: string, message: string) => ({ ok: true as const, slug, message });

async function checkHours(tx: Tx, id: number, hours: Hours) {
  const from = new Date(hariIniWIB());
  const bookings = await tx.peminjaman.findMany({ where: { fasilitasId: id, tanggal: { gte: from },
    status: { in: ["disetujui", "berlangsung"] } }, orderBy: { tanggal: "asc" },
    select: { kode: true, namaAcara: true, tanggal: true, jamMulai: true, jamSelesai: true } });
  return bookings.filter(row => {
    const day = row.tanggal.getUTCDay() || 7;
    const hour = hours.find(x => x.day === day);
    return !hour?.open || jamSQL(row.jamMulai) < hour.from || jamSQL(row.jamSelesai) > hour.to;
  }).map(row => `${row.kode} · ${row.namaAcara} · ${row.tanggal.toISOString().slice(0, 10)} ${jamSQL(row.jamMulai)}–${jamSQL(row.jamSelesai)}`);
}

async function writeHours(tx: Tx, id: number, hours: Hours, admin: number) {
  await tx.jamOperasional.deleteMany({ where: { fasilitasId: id } });
  await tx.jamOperasional.createMany({ data: hours.map(row => ({
    fasilitasId: id, changedBy: admin, hari: row.day, isOpen: row.open, jamBuka: sqlTime(row.from), jamTutup: sqlTime(row.to),
  })) });
}

function errorMutasi(error: unknown) {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) throw error;
  if (error.code === "P2002") return failed("Slug atau jam operasional sudah digunakan.");
  if (error.code === "P2003") return failed("Kategori atau sarana sudah tidak tersedia.");
  throw error;
}

export async function opsiFasilitasAdmin() {
  await wajibAdmin();
  const [categories, amenities] = await Promise.all([
    prisma.kategoriFasilitas.findMany({ orderBy: { nama: "asc" }, select: { id: true, nama: true } }),
    prisma.sarana.findMany({ orderBy: { nama: "asc" }, select: { id: true, nama: true } }),
  ]);
  return { categories, amenities };
}

export async function fasilitasAdmin() {
  await wajibAdmin();
  const [rows, options] = await Promise.all([
    prisma.fasilitas.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: {
      id: true, nama: true, alamat: true, hargaPerJam: true, kapasitas: true, status: true, deskripsi: true,
      kategoriFasilitasId: true, foto: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }], select: { url: true, isCover: true } },
      aturan: { orderBy: { sortOrder: "asc" }, select: { isi: true } }, sarana: { select: { saranaId: true } }, jamOperasional: hoursSelect,
    } }),
    opsiFasilitasAdmin(),
  ]);
  return { options, facilities: rows.map(row => ({
    id: String(row.id), name: row.nama, location: row.alamat, capacity: row.kapasitas, pricePerHour: row.hargaPerJam,
    status: row.status === "aktif" ? "Aktif" as const : row.status === "perawatan" ? "Perawatan" as const : "Non-Aktif" as const,
    image: row.foto[0]?.url ?? null, extraPhotos: row.foto.filter(x => !x.isCover).map(x => x.url),
    description: row.deskripsi ?? "", category: row.kategoriFasilitasId, statusValue: row.status,
    amenities: row.sarana.map(x => x.saranaId), rules: row.aturan.map(x => x.isi), hours: renderHours(row.jamOperasional),
  })) };
}

export async function simpanFasilitas(admin: number, input: unknown) {
  const parsed = facilitySchema.safeParse(input);
  if (!parsed.success) return failed("Periksa data fasilitas, foto, sarana, dan jam operasional.");
  const x = parsed.data;
  const imageData = x.photo && new Uint8Array(await x.photo.arrayBuffer());
  if (x.photo && imageData) {
    const header = Buffer.from(imageData.subarray(0, 8)).toString("hex");
    if (x.photo.type === "image/png" ? header !== "89504e470d0a1a0a" : !header.startsWith("ffd8ff"))
      return failed("Isi berkas foto harus berupa JPG atau PNG.");
  }
  const extraImageData = new Map<File, Uint8Array<ArrayBuffer>>();
  for (const photo of x.extraPhotos) {
    if (typeof photo === "string") continue;
    const source = await photo.arrayBuffer();
    const data = new Uint8Array(new ArrayBuffer(source.byteLength));
    data.set(new Uint8Array(source));
    const header = Buffer.from(data.subarray(0, 8)).toString("hex");
    if (photo.type === "image/png" ? header !== "89504e470d0a1a0a" : !header.startsWith("ffd8ff"))
      return failed("Isi setiap foto tambahan harus berupa JPG atau PNG.");
    extraImageData.set(photo, data);
  }
  const extraUrls = x.extraPhotos.filter((photo): photo is string => typeof photo === "string");
  const uploadedPhotos = x.extraPhotos.filter((photo): photo is File => photo instanceof File);
  const base = x.name.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 150) || "fasilitas";
  try {
    return await prisma.$transaction(async tx => {
      const current = x.id && await kunciFasilitas(tx, x.id) && await tx.fasilitas.findUnique({
        where: { id: x.id }, select: { id: true, slug: true, nama: true },
      });
      if (x.id && !current) return missing();
      if (current) {
        const conflicts = await checkHours(tx, current.id, x.hours);
        if (conflicts.length) return failed(`Jam operasional bentrok dengan:\n${conflicts.join("\n")}`);
      }
      let slug = current ? current.slug : base;
      if (!current) {
        await tx.$queryRaw`SELECT 1::int AS locked FROM pg_advisory_xact_lock(hashtext(${base}))`;
        if (await tx.fasilitas.findUnique({ where: { slug }, select: { id: true } })) slug += "-" + randomUUID().slice(0, 8);
      }
      const data = { nama: x.name, alamat: x.location, labelLokasi: x.location.slice(0, 120), deskripsi: x.description || null,
        kapasitas: x.capacity, hargaPerJam: x.pricePerHour, kategoriFasilitasId: x.category, status: x.status };
      const { id } = current
        ? await tx.fasilitas.update({ where: { id: current.id }, data: { ...data, changedBy: admin }, select: { id: true } })
        : await tx.fasilitas.create({ data: { ...data, slug, createdBy: admin }, select: { id: true } });
      await writeHours(tx, id, x.hours, admin);
      await tx.fasilitasSarana.deleteMany({ where: { fasilitasId: id } });
      await tx.fasilitasSarana.createMany({ data: [...new Set(x.amenities)].map(saranaId => ({ fasilitasId: id, saranaId })) });
      await tx.aturanFasilitas.deleteMany({ where: { fasilitasId: id } });
      await tx.aturanFasilitas.createMany({ data: x.rules.map((isi, index) => ({ fasilitasId: id, isi, sortOrder: index + 1 })) });
      const existing = await tx.fotoFasilitas.findMany({ where: { fasilitasId: id }, select: { id: true, url: true, isCover: true } });
      for (const row of existing) {
        if (row.isCover ? x.removeCover || imageData : !extraUrls.includes(row.url)) {
          await tx.fotoFasilitas.delete({ where: { id: row.id }, select: { id: true } });
        }
      }
      for (const [index, url] of [...new Set(extraUrls)].entries()) {
        const row = existing.find(result => !result.isCover && result.url === url);
        if (row) await tx.fotoFasilitas.update({ where: { id: row.id }, data: { sortOrder: index + 1 }, select: { id: true } });
        else await tx.fotoFasilitas.create({ data: { fasilitasId: id, url, sortOrder: index + 1 }, select: { id: true } });
      }
      for (const [index, photo] of uploadedPhotos.entries()) {
        const key = randomUUID();
        await tx.fotoFasilitas.create({ data: {
          fasilitasId: id, url: `/api/foto-fasilitas/${key}`, altText: `${x.name} - foto tambahan ${index + 1}`,
          sortOrder: extraUrls.length + index + 1, imageData: extraImageData.get(photo), contentType: photo.type,
        }, select: { id: true } });
      }
      if (imageData && x.photo) await tx.fotoFasilitas.create({ data: { fasilitasId: id, url: `/api/foto-fasilitas/${randomUUID()}`,
        altText: x.name, isCover: true, imageData, contentType: x.photo.type }, select: { id: true } });
      return success(slug, "Fasilitas berhasil disimpan.");
    });
  } catch (error) { return errorMutasi(error); }
}

export async function hapusFasilitas(admin: number, id: number) {
  return prisma.$transaction(async tx => {
    if (!await kunciFasilitas(tx, id)) return missing();
    const venue = await tx.fasilitas.findUniqueOrThrow({ where: { id }, select: { slug: true, _count: { select: { peminjaman: true } } } });
    if (venue._count.peminjaman) {
      await tx.fasilitas.update({ where: { id }, data: { status: "nonaktif", changedBy: admin }, select: { id: true } });
      return success(venue.slug, "Fasilitas dinonaktifkan karena memiliki riwayat peminjaman.");
    }
    await tx.fasilitas.delete({ where: { id }, select: { id: true } });
    return success(venue.slug, "Fasilitas dihapus.");
  });
}

export async function jadwalAdmin() {
  await wajibAdmin();
  const rows = await prisma.fasilitas.findMany({ orderBy: { nama: "asc" }, select: {
    id: true, nama: true, status: true, jamOperasional: hoursSelect,
    peminjaman: { where: { status: { in: ["disetujui", "berlangsung"] } }, orderBy: [{ tanggal: "asc" }, { jamMulai: "asc" }],
      select: { kode: true, tanggal: true, jamMulai: true, jamSelesai: true } },
    jadwalDitutup: { orderBy: { startAt: "asc" }, select: { id: true, startAt: true, endAt: true, alasan: true } },
  } });
  return rows.map(row => ({ id: row.id, name: row.nama, status: row.status, hours: renderHours(row.jamOperasional),
    bookings: row.peminjaman.map(x => ({ code: x.kode, date: x.tanggal.toISOString().slice(0, 10),
      time: `${jamSQL(x.jamMulai)} - ${jamSQL(x.jamSelesai)}` })),
    closures: row.jadwalDitutup.map(x => ({ id: x.id, from: x.startAt.toISOString(), to: x.endAt.toISOString(), note: x.alasan })),
  }));
}

const scheduleSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("weekly"), id: idAdmin, hours: weekly }),
  z.object({ mode: z.literal("remove"), id: idAdmin, closure: idAdmin }),
  z.object({ mode: z.literal("closure"), id: idAdmin, startDate: tanggal, endDate: tanggal, startTime: jam, endTime: jam,
    note: z.string().trim().min(1).max(200) }),
]);
export async function simpanJadwal(admin: number, input: unknown) {
  const parsed = scheduleSchema.safeParse(input);
  if (!parsed.success) return failed("Periksa rentang tanggal, jam, dan alasan penutupan.");
  const x = parsed.data;
  try {
    return await prisma.$transaction(async tx => {
      if (!await kunciFasilitas(tx, x.id)) return missing();
      const { slug } = await tx.fasilitas.findUniqueOrThrow({ where: { id: x.id }, select: { slug: true } });
      if (x.mode === "weekly") {
        const conflicts = await checkHours(tx, x.id, x.hours);
        if (conflicts.length) return failed(`Jam operasional bentrok dengan:\n${conflicts.join("\n")}`);
        await writeHours(tx, x.id, x.hours, admin);
      } else if (x.mode === "remove") {
        const deleted = await tx.jadwalDitutup.deleteMany({ where: { fasilitasId: x.id, id: x.closure } });
        if (!deleted.count) return failed("Penutupan tidak ditemukan.");
      } else {
        const startAt = waktuWIB(x.startDate, x.startTime);
        const endAt = waktuWIB(x.endDate, x.endTime);
        if (endAt <= startAt) return failed("Jadwal selesai harus setelah jadwal mulai.");
        const conflicts = await tx.$queryRaw<{ kode: string; nama_acara: string; jadwal: string }[]>`
          SELECT kode, nama_acara, tanggal::text || ' ' || jam_mulai::text AS jadwal
          FROM peminjaman WHERE fasilitas_id = ${x.id} AND status IN ('disetujui', 'berlangsung')
            AND tanggal BETWEEN ${x.startDate}::date AND ${x.endDate}::date
            AND ((tanggal + jam_mulai) AT TIME ZONE 'Asia/Jakarta') < ${endAt}::timestamptz
            AND ((tanggal + jam_selesai) AT TIME ZONE 'Asia/Jakarta') > ${startAt}::timestamptz
          ORDER BY tanggal, jam_mulai`;
        if (conflicts.length) return failed(`Penutupan bentrok dengan:\n${conflicts.map(row => `${row.kode} · ${row.nama_acara} · ${row.jadwal}`).join("\n")}`);
        const existing = await tx.jadwalDitutup.findFirst({ where: { fasilitasId: x.id, startAt, endAt }, select: { id: true } });
        if (existing) return failed("Rentang penutupan ini sudah terdaftar.");
        await tx.jadwalDitutup.create({ data: { fasilitasId: x.id, startAt, endAt, alasan: x.note, createdBy: admin }, select: { id: true } });
      }
      return success(slug, "Jadwal berhasil disimpan.");
    });
  } catch (error) { return errorMutasi(error); }
}
