"use server";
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
