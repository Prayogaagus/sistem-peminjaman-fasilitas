import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
export const getPengaturan = cache(async () => {
  const rows = await prisma.pengaturanSitus.findMany({
    where: { kunci: { in: ["jam_bantuan_mulai", "jam_bantuan_selesai", "estimasi_balas_menit", "sla_proses_hari_kerja",
      "min_pengajuan_hari_sebelum", "batas_pembatalan_hari", "biaya_layanan", "maks_durasi_jam",
      "kontak_alamat", "kontak_telepon", "kontak_email", "whatsapp_aktif", "whatsapp_nomor", "whatsapp_pesan_awal", "nama_kantor"] } },
    select: { kunci: true, nilai: true } });
  return Object.fromEntries(rows.map(x => [x.kunci, x.nilai])) as Record<string, string>;
});
