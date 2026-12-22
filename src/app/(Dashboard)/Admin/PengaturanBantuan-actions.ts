"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { wajibAdmin } from "@/lib/data/admin/akses";
import { prisma } from "@/lib/prisma";
import { bantuanKeys } from "@/lib/bantuan-settings";
import { buatLinkWhatsapp } from "@/lib/whatsapp";

const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Jam tidak valid.");
const schema = z.object({
  whatsapp_aktif: z.enum(["true", "false"]),
  whatsapp_nomor: z.string().trim().max(30),
  whatsapp_pesan_awal: z.string().trim().min(1, "Pesan awal wajib diisi.").max(1000),
  nama_kantor: z.string().trim().max(160),
  jam_bantuan_mulai: time,
  jam_bantuan_selesai: time,
  estimasi_balas_menit: z.string().regex(/^\d+$/, "Masukkan jumlah menit.").refine(v => +v >= 1 && +v <= 1440, "Estimasi harus 1–1440 menit."),
  kontak_alamat: z.string().trim().max(500),
  kontak_telepon: z.string().trim().max(30),
  kontak_email: z.string().trim().max(254).refine(v => !v || z.email().safeParse(v).success, "Email tidak valid."),
}).superRefine((v, ctx) => {
  if (v.whatsapp_aktif === "true" && !buatLinkWhatsapp(v.whatsapp_nomor, ""))
    ctx.addIssue({ code: "custom", path: ["whatsapp_nomor"], message: "Masukkan nomor WhatsApp yang valid." });
  if (v.jam_bantuan_selesai <= v.jam_bantuan_mulai)
    ctx.addIssue({ code: "custom", path: ["jam_bantuan_selesai"], message: "Jam selesai harus setelah jam mulai." });
});

export async function simpanPengaturanBantuan(input: unknown) {
  await wajibAdmin();
  const result = schema.safeParse(input);
  if (!result.success) {
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false as const, errors, message: "Periksa kembali pengaturan bantuan." };
  }
  await prisma.$transaction(bantuanKeys.map(kunci => prisma.pengaturanSitus.upsert({
    where: { kunci }, create: { kunci, nilai: result.data[kunci] }, update: { nilai: result.data[kunci] },
  })));
  revalidatePath("/", "layout");
  return { ok: true as const, settings: result.data, message: "Pengaturan bantuan berhasil disimpan." };
}
