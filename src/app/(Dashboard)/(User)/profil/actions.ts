"use server";
import { scryptSync, timingSafeEqual, randomBytes } from "node:crypto";
import { mockProfilPengguna } from "@/lib/mock/profil";
const hash = (value: string, salt = randomBytes(16).toString("hex")) => `${salt}:${scryptSync(value, salt, 64).toString("hex")}`;
let passwordHash = process.env.PKP_MOCK_PROFILE_PASSWORD ? hash(process.env.PKP_MOCK_PROFILE_PASSWORD) : "";
export type ActionResult = { ok: boolean; message: string; errors?: Record<string,string> };
export async function updateProfil(form: { nama: string; email: string; no_hp: string }): Promise<ActionResult> {
  const nama = form.nama.trim(); const email = form.email.trim().toLowerCase(); const no = form.no_hp.trim();
  const errors: Record<string,string> = {};
  if (nama.length < 2 || nama.length > 120) errors.nama = "Nama harus terdiri dari 2–120 karakter.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Masukkan email yang valid.";
  if (no && !/^(?:\+62|62|0)8[1-9][0-9]{6,11}$/.test(no.replace(/[\s-]/g,""))) errors.no_hp = "Masukkan nomor HP Indonesia yang valid.";
  if (errors.email) return { ok: false, message: "Periksa kembali data profil.", errors };
  // TODO: enforce email uniqueness in the database for the authenticated user ID.
  Object.assign(mockProfilPengguna, { nama_lengkap: nama, email, no_hp: no || null, diperbarui_pada: new Date().toISOString() });
  return { ok: true, message: "Profil berhasil diperbarui." };
}
export async function gantiKataSandi(form: { lama: string; baru: string; ulangi: string }): Promise<ActionResult> {
  const errors: Record<string,string> = {};
  if (!passwordHash) return { ok: false, message: "Penggantian kata sandi mock belum dikonfigurasi. Atur PKP_MOCK_PROFILE_PASSWORD di environment server." };
  if (!form.lama) errors.lama = "Kata sandi saat ini wajib diisi.";
  if (form.baru.length < 8 || !/[A-Za-z]/.test(form.baru) || !/[0-9]/.test(form.baru)) errors.baru = "Minimal 8 karakter, kombinasi huruf dan angka.";
  if (form.baru !== form.ulangi) errors.ulangi = "Ulangi kata sandi baru dengan benar.";
  const [salt, expectedHex] = passwordHash.split(":");
  if (!errors.lama && salt && expectedHex) {
    const actual = scryptSync(form.lama, salt, 64); const expected = Buffer.from(expectedHex,"hex");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) errors.lama = "Kata sandi saat ini tidak sesuai.";
  }
  if (Object.keys(errors).length) return { ok: false, message: "Kata sandi belum dapat disimpan.", errors };
  passwordHash = hash(form.baru);
  return { ok: true, message: "Kata sandi berhasil diperbarui." };
}
