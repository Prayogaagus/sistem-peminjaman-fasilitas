"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { wajibAdmin } from "@/lib/data/admin/akses";
import { hapusFasilitas, idAdmin, simpanFasilitas, simpanJadwal } from "@/lib/data/admin/fasilitas";
import { aturVisibilitasUlasan } from "@/lib/data/mutasi-ulasan";
import { jawabUlasan } from "@/lib/data/admin/peminjaman";
import { bacaPercakapan, kirimPesanAdmin } from "@/lib/data/admin/percakapan";
import { ubahStatusPeminjaman } from "@/lib/data/status-peminjaman";

function refresh(slug?: string) {
  revalidatePath("/Admin", "layout");
  for (const path of ["/beranda", "/tempat", "/profil", "/peminjaman", "/peminjaman/ajukan"]) revalidatePath(path);
  if (slug) revalidatePath(`/tempat/${slug}`);
  else revalidatePath("/tempat/[slug]", "page");
}

export async function putuskanPeminjaman(input: unknown) {
  const admin = await wajibAdmin();
  const parsed = z.object({ id: idAdmin, status: z.enum(["menunggu", "disetujui", "ditolak", "dibatalkan"]),
    statusSebelumnya: z.enum(["menunggu", "disetujui", "ditolak", "dibatalkan", "berlangsung", "selesai"]),
    alasan: z.string().trim().max(300).optional() }).safeParse(input);
  if (!parsed.success) return { ok: false as const, message: "Periksa keputusan dan alasan (maksimal 300 karakter)." };
  const result = await ubahStatusPeminjaman(admin, parsed.data);
  if (result.ok) {
    refresh(result.slug);
    revalidatePath("/Admin/DataPeminjaman");
    revalidatePath(`/Admin/DataPeminjaman/${encodeURIComponent(result.kode)}`);
  }
  return result;
}

export async function tampilkanUlasan(input: unknown) {
  const admin = await wajibAdmin();
  const parsed = z.object({ id: idAdmin, visible: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false as const, message: "Ulasan tidak valid." };
  const result = await aturVisibilitasUlasan(admin, parsed.data.id, parsed.data.visible);
  if (result.ok) refresh(result.slug);
  return result;
}

export async function simpanFasilitasAdmin(input: unknown) {
  const result = await simpanFasilitas(await wajibAdmin(), input);
  if (result.ok) refresh(result.slug);
  return result;
}

export async function hapusFasilitasAdmin(input: unknown) {
  const admin = await wajibAdmin();
  const parsed = idAdmin.safeParse(input);
  if (!parsed.success) return { ok: false as const, message: "Fasilitas tidak valid." };
  const result = await hapusFasilitas(admin, parsed.data);
  if (result.ok) refresh(result.slug);
  return result;
}

export async function simpanJadwalAdmin(input: unknown) {
  const result = await simpanJadwal(await wajibAdmin(), input);
  if (result.ok) refresh(result.slug);
  return result;
}

export async function tanggapiUlasan(input: unknown) {
  const admin = await wajibAdmin();
  const parsed = z.object({ id: idAdmin, reply: z.string().trim().min(1).max(1000) }).safeParse(input);
  if (!parsed.success) return { ok: false, message: "Isi tanggapan maksimal 1000 karakter." };
  const ok = await jawabUlasan(admin, parsed.data.id, parsed.data.reply);
  if (ok) refresh();
  return { ok, message: ok ? "Tanggapan tersimpan." : "Ulasan tidak ditemukan." };
}

export async function kirimBalasanAdmin(input: unknown) {
  const admin = await wajibAdmin();
  const parsed = z.object({ id: idAdmin, message: z.string().trim().min(1).max(3000) }).safeParse(input);
  if (!parsed.success) return { ok: false, message: "Isi pesan maksimal 3000 karakter." };
  const ok = await kirimPesanAdmin(admin, parsed.data.id, parsed.data.message);
  if (ok) revalidatePath("/Admin/EvaluasiPeminjaman/Chat");
  return { ok, message: ok ? "Pesan terkirim." : "Percakapan sudah ditutup atau tidak tersedia." };
}

export async function tandaiPercakapanDibaca(input: unknown) {
  await wajibAdmin();
  const parsed = idAdmin.safeParse(input);
  if (!parsed.success) return;
  await bacaPercakapan(parsed.data);
  revalidatePath("/Admin/EvaluasiPeminjaman/Chat");
}
