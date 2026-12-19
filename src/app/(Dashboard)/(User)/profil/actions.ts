"use server";
import { revalidatePath } from "next/cache";
import { ubahStatusPeminjaman } from "@/lib/data/peminjaman";
import { createUlasan, updateUlasan } from "@/lib/data/ulasan";
import { redirect } from "next/navigation";
import { masuk, keluar } from "@/lib/data/pengguna";
import * as pengguna from "@/lib/data/pengguna";
export async function updateProfil(form: Parameters<typeof pengguna.updateProfil>[0]) {
  return pengguna.updateProfil(form);
}
export async function gantiKataSandi(form: Parameters<typeof pengguna.gantiKataSandi>[0]) {
  return pengguna.gantiKataSandi(form);
}
export async function login(form: FormData) {
  if (await masuk(String(form.get("email") ?? ""), String(form.get("password") ?? ""))) redirect("/profil");
  redirect("/profil?masuk=gagal");
}
export async function logout() { await keluar(); redirect("/profil"); }

export async function batalkanPeminjaman(id: number, alasan?: string) {
  const user = await pengguna.getPenggunaSaatIni();
  if (!user || !Number.isInteger(id) || id < 1 || id > 2147483647 || (alasan !== undefined && typeof alasan !== "string"))
    return { ok: false, message: "Peminjaman tidak dapat diubah." } as const;
  const result = await ubahStatusPeminjaman(Number(user.id), { id, alasan, status: "dibatalkan" });
  if (result.ok) {
    revalidatePath("/profil");
    revalidatePath("/beranda");
    revalidatePath("/tempat");
    revalidatePath("/tempat/[slug]", "page");
  }
  return result;
}

export async function simpanUlasan(peminjamanId: number, rating: number, komentar: string, edit: boolean) {
  const input = { peminjamanId, rating, komentar };
  const result = edit === true ? await updateUlasan(input) : await createUlasan(input);
  if (result.ok) {
    revalidatePath("/profil");
    revalidatePath("/beranda");
    revalidatePath("/tempat");
    revalidatePath("/tempat/" + result.slug);
  }
  return result;
}
