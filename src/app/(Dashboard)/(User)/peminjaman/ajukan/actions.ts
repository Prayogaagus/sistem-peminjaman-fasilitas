"use server";

import type { PengajuanInput, PengajuanResult } from "@/types/venue";

// The transactional writer is introduced in Phase C.
export async function submitPeminjaman(input: PengajuanInput): Promise<PengajuanResult> {
  if (!input?.fasilitas) return { ok: false, reason: "validation", message: "Pilih fasilitas terlebih dahulu." };
  return { ok: false, reason: "validation", message: "Pengiriman permohonan belum tersedia." };
}
