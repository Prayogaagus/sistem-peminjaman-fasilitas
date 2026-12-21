"use server";

import { revalidatePath } from "next/cache";
import { createPeminjaman } from "@/lib/data/peminjaman";
import type { PengajuanInput } from "@/types/venue";

export async function submitPeminjaman(input: PengajuanInput) {
  const result = await createPeminjaman(input);
  if (result.ok) {
    revalidatePath("/Admin", "layout");
    revalidatePath("/profil");
    revalidatePath("/beranda");
    revalidatePath("/tempat");
    revalidatePath("/tempat/[slug]", "page");
  }
  return result;
}
