import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { batasJam, hariISO, hariIniWIB, jamDitutup, jamSQL, tanggalSQL, tanggalValid, tambahHari } from "@/lib/waktu";
import type { FacilityListResult, FasilitasDetail, FasilitasFilter } from "@/types/venue";
import { getPengaturan } from "./pengaturan";
import { getUlasanFasilitas } from "./ulasan";

export const fotoSelect = { id: true, url: true, altText: true, isCover: true, sortOrder: true } as const;
export function fotoDTO(f: Prisma.FotoFasilitasGetPayload<{ select: typeof fotoSelect }>) {
  return { id: f.id, url: f.url, teks_alt: f.altText, sampul: f.isCover, urutan: f.sortOrder };
}
const saranaSelect = { id: true, nama: true, icon: true } as const;
const saranaDTO = (s: { id: number; nama: string; icon: string | null }) => ({ id: s.id, nama: s.nama, ikon: s.icon });
const kategoriSelect = { id: true, nama: true, slug: true } as const;
const select = {
  id: true, nama: true, slug: true, alamat: true, labelLokasi: true, deskripsi: true, kapasitas: true,
  hargaPerJam: true, ratingAvg: true, reviewCount: true, status: true,
  kategori: { select: kategoriSelect }, sarana: { select: { sarana: { select: saranaSelect } }, orderBy: { saranaId: "asc" } },
  foto: { select: fotoSelect, orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }, { id: "asc" }], take: 1 },
} satisfies Prisma.FasilitasSelect;
function item(f: Prisma.FasilitasGetPayload<{ select: typeof select }>) {
  return { fasilitas: { id: String(f.id), nama: f.nama, slug: f.slug, alamat: f.alamat, label_lokasi: f.labelLokasi,
    deskripsi: f.deskripsi, kapasitas: f.kapasitas, harga_per_jam: f.hargaPerJam, rating_rata: Number(f.ratingAvg),
    jumlah_ulasan: f.reviewCount, status: f.status }, kategori: f.kategori,
    sarana: f.sarana.map(x => saranaDTO(x.sarana)), foto_sampul: f.foto[0] ? fotoDTO(f.foto[0]) : null };
}

const capacities: Record<string, Prisma.IntFilter> = {
  le50: { lte: 50 }, "51-100": { gte: 51, lte: 100 }, "101-300": { gte: 101, lte: 300 }, gt300: { gt: 300 },
};
const sorts: Record<string, Prisma.FasilitasOrderByWithRelationInput[]> = {
  populer: [{ ratingAvg: "desc" }, { reviewCount: "desc" }], "harga-rendah": [{ hargaPerJam: "asc" }],
  "harga-tinggi": [{ hargaPerJam: "desc" }], rating: [{ ratingAvg: "desc" }], terbaru: [{ createdAt: "desc" }],
};
export async function getFasilitasList(filter: FasilitasFilter = {}): Promise<FacilityListResult> {
  const and: Prisma.FasilitasWhereInput[] = [];
  const q = filter.q?.trim();
  if (q) {
    const matches = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM fasilitas WHERE status = 'aktif' AND (nama % ${q} OR search_vector @@
        websearch_to_tsquery(COALESCE((SELECT oid::regconfig FROM pg_ts_config
          WHERE cfgnamespace = 'pg_catalog'::regnamespace AND cfgname='indonesian'), 'simple'::regconfig), ${q}))`;
    and.push({ id: { in: matches.map(row => row.id) } });
  }
  const date = tanggalValid(filter.tanggal);
  if (date) {
    const matches = await prisma.$queryRaw<{ id: number }[]>`
      SELECT j.fasilitas_id AS id FROM jam_operasional j
      WHERE j.hari = ${hariISO(date)} AND j.is_open AND EXISTS (
        SELECT FROM generate_series(0,23) AS h(hour)
        WHERE make_time(h.hour,0,0) >= j.jam_buka AND h.hour + 1 <= extract(epoch FROM j.jam_tutup)/3600
          AND NOT EXISTS (SELECT FROM slot_peminjaman s WHERE s.fasilitas_id=j.fasilitas_id
            AND s.tanggal_slot=${date}::date AND s.jam_slot=h.hour)
          AND NOT EXISTS (SELECT FROM jadwal_ditutup c WHERE c.fasilitas_id=j.fasilitas_id
            AND c.start_at < ((${date}::date + (h.hour+1)*interval '1 hour') AT TIME ZONE 'Asia/Jakarta')
            AND c.end_at > ((${date}::date + h.hour*interval '1 hour') AT TIME ZONE 'Asia/Jakarta'))
      )`;
    and.push({ id: { in: matches.map(row => row.id) } });
  }
  for (const saranaId of new Set(filter.sarana)) and.push({ sarana: { some: { saranaId } } });
  const min = filter.kapasitas?.match(/^min:(\d+)$/);
  const where: Prisma.FasilitasWhereInput = { AND: and, status: "aktif",
    kategori: filter.kategori ? { slug: filter.kategori } : undefined,
    kapasitas: min ? { gte: Math.min(Number(min[1]), 2147483647) } : Object.hasOwn(capacities, filter.kapasitas ?? "") ? capacities[filter.kapasitas!] : undefined,
    hargaPerJam: { gte: filter.hargaMin, lte: filter.hargaMax } };
  const [total, categories, amenities] = await Promise.all([
    prisma.fasilitas.count({ where }), prisma.kategoriFasilitas.findMany({ select: kategoriSelect, orderBy: { id: "asc" } }),
    prisma.sarana.findMany({ select: saranaSelect, orderBy: { id: "asc" } }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / 12));
  const page = Math.min(pageCount, Math.max(1, filter.hal || 1));
  const order = Object.hasOwn(sorts, filter.urut ?? "") ? sorts[filter.urut!] : sorts.populer;
  const rows = await prisma.fasilitas.findMany({ select, where, orderBy: [...order, { id: "asc" }], skip: (page-1)*12, take: 12 });
  return { items: rows.map(item), total, page, pageCount, categories, amenities: amenities.map(saranaDTO) };
}

export async function getFasilitasBeranda() {
  const rows = await prisma.fasilitas.findMany({
    select,
    where: { status: "aktif" },
    orderBy: [...sorts.populer, { id: "asc" }],
  });
  return rows.map(item);
}

const schedule = {
  jamOperasional: { select: { hari: true, isOpen: true, jamBuka: true, jamTutup: true }, orderBy: { hari: "asc" } },
  jadwalDitutup: { select: { startAt: true, endAt: true } },
  slot: { select: { tanggalSlot: true, jamSlot: true } },
} satisfies Prisma.FasilitasSelect;
function jadwal(row: Prisma.FasilitasGetPayload<{ select: typeof schedule }>) {
  return {
    jam_operasional: row.jamOperasional.map(x => ({ hari: x.hari, buka: x.isOpen, jam_buka: jamSQL(x.jamBuka), jam_tutup: jamSQL(x.jamTutup) })),
    jadwal_ditutup: row.jadwalDitutup.map(x => ({ mulai_pada: x.startAt.toISOString(), selesai_pada: x.endAt.toISOString() })),
    slot_peminjaman: row.slot.map(x => ({ tanggal_slot: tanggalSQL(x.tanggalSlot), jam_slot: x.jamSlot })),
  };
}
function scheduleFrom(date: string, singleDay = false) {
  const start = new Date(date + "T00:00:00+07:00");
  return { ...schedule, slot: { ...schedule.slot, where: { tanggalSlot: singleDay ? new Date(date) : { gte: new Date(date) } } },
    jadwalDitutup: { ...schedule.jadwalDitutup, where: { endAt: { gt: start },
      startAt: singleDay ? { lt: new Date(tambahHari(date, 1) + "T00:00:00+07:00") } : undefined } } };
}
export async function getKetersediaan(fasilitasId: number, tanggal: string) {
  if (!tanggalValid(tanggal)) return [];
  const row = await prisma.fasilitas.findFirst({ where: { id: fasilitasId, status: "aktif" }, select: scheduleFrom(tanggal, true) });
  if (!row) return [];
  const data = jadwal(row);
  const hours = data.jam_operasional.find(x => x.hari === hariISO(tanggal) && x.buka);
  if (!hours) return [];
  const start = batasJam(hours.jam_buka, true), end = batasJam(hours.jam_tutup, false);
  return Array.from({ length: Math.max(0, end-start) }, (_, i) => {
    const jam = start+i;
    const status = jamDitutup(tanggal, jam, data.jadwal_ditutup) ? "ditutup" :
      data.slot_peminjaman.some(x => x.jam_slot === jam) ? "dipesan" : "tersedia";
    return { jam, status };
  });
}
export async function getFasilitasBySlug(slug: string): Promise<FasilitasDetail | null> {
  const row = await prisma.fasilitas.findFirst({ where: { slug, status: "aktif" }, select: {
    ...select, ...scheduleFrom(hariIniWIB()), foto: { ...select.foto, take: undefined },
    aturan: { select: { id: true, isi: true, sortOrder: true }, orderBy: { sortOrder: "asc" } },
  } });
  if (!row) return null;
  const result = item(row);
  const [reviews, settings] = await Promise.all([getUlasanFasilitas(row.id), getPengaturan()]);
  return { fasilitas: result.fasilitas, kategori: result.kategori, foto_fasilitas: row.foto.map(fotoDTO),
    fasilitas_sarana: result.sarana.map(sarana => ({ sarana })), ...jadwal(row), ...reviews,
    aturan_fasilitas: row.aturan.map(x => ({ id: x.id, urutan: x.sortOrder, isi: x.isi })), biaya_layanan: Number(settings.biaya_layanan) };
}
export const getJenisAcara = () => prisma.jenisAcara.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } });
