"use server";

import { revalidatePath } from "next/cache";
import { gantiKataSandi, updateProfil } from "@/lib/data/pengguna";

export async function simpanProfilAdmin(input: Parameters<typeof updateProfil>[0]) {
  const result = await updateProfil(input, "admin");
  if (result.ok) revalidatePath("/Admin/Profil");
  return result;
}

export async function gantiKataSandiAdmin(input: Parameters<typeof gantiKataSandi>[0]) {
  return gantiKataSandi(input, "admin");
}
