"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { wajibAdmin } from "@/lib/data/admin/akses";
import { daftarFaqAdmin } from "@/lib/data/admin/faq";
import { prisma } from "@/lib/prisma";

const idSchema = z.int().positive().max(2147483647);
const faqSchema = z.object({
  id: idSchema.optional(),
  pertanyaan: z.string().trim().min(1).max(255),
  jawaban: z.string().trim().min(1).max(10000),
  urutan: z.int().min(0).max(32767),
  aktif: z.boolean(),
});

async function refreshed() {
  revalidatePath("/beranda");
  revalidatePath("/Admin/PengaturanBantuan");
  return { ok: true as const, rows: await daftarFaqAdmin() };
}

export async function simpanFaqAdmin(input: unknown) {
  await wajibAdmin();
  const parsed = faqSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, message: "Periksa pertanyaan, jawaban, dan urutan." };
  const { id, pertanyaan, jawaban, urutan, aktif } = parsed.data;
  const data = { pertanyaan, jawaban, sortOrder: urutan, isActive: aktif };
  if (id) {
    const result = await prisma.faq.updateMany({ where: { id }, data });
    if (!result.count) return { ok: false as const, message: "Pertanyaan tidak ditemukan." };
  } else {
    await prisma.faq.create({ data });
  }
  return refreshed();
}

export async function hapusFaqAdmin(input: unknown) {
  await wajibAdmin();
  const id = idSchema.safeParse(input);
  if (!id.success) return { ok: false as const, message: "Pertanyaan tidak valid." };
  const result = await prisma.faq.deleteMany({ where: { id: id.data } });
  if (!result.count) return { ok: false as const, message: "Pertanyaan tidak ditemukan." };
  return refreshed();
}
