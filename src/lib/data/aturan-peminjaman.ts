import "server-only";
import type { Prisma } from "@/generated/prisma/client";

const defaults = { min_pengajuan_hari_sebelum: 0, maks_durasi_jam: 24, biaya_layanan: 0, batas_pembatalan_hari: 1 };
export async function getAturanPeminjaman(tx: Prisma.TransactionClient) {
  const rows = await tx.pengaturanSitus.findMany({
    where: { kunci: { in: Object.keys(defaults) } }, select: { kunci: true, nilai: true },
  });
  const parsed = { ...defaults };
  for (const { kunci, nilai } of rows) {
    const key = kunci as keyof typeof defaults;
    const number = Number(nilai);
    const max = key === "biaya_layanan" ? 2147483647 : key === "maks_durasi_jam" ? 24 : 365;
    if (!/^\d+$/.test(nilai) || number > max || (key === "maks_durasi_jam" && number === 0)) {
      throw new Error(`Pengaturan ${key} tidak valid.`);
    }
    parsed[key] = number;
  }
  return parsed;
}
