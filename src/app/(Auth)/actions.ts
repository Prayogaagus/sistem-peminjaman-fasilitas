"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { databaseTidakTersedia } from "@/lib/auth/database-error";
import { authSecret } from "@/lib/auth/session";
import { tujuanMasuk } from "@/lib/auth/destination";
import { bolehMencobaMasuk } from "@/lib/auth/rate-limit";
import { simpanSesi, keluar } from "@/lib/data/pengguna";

type State = { message?: string; errors?: Record<string, string>; values?: Record<string, string> };
const emailSchema = z.string().trim().toLowerCase().max(160).pipe(z.email("Masukkan email yang valid."));
const maxBcryptLength = (value: string) => Buffer.byteLength(value) <= 72;
const passwordSchema = z.string().min(1).refine(maxBcryptLength);
const read = (form: FormData, name: string) => String(form.get(name) ?? "");
const unavailable = "Layanan akun sedang tidak tersedia. Coba lagi sebentar.";
const invalidLogin = { errors: { password: "Email atau kata sandi salah. Periksa kembali lalu coba lagi." } };
// A cost-12 dummy hash keeps the same verification path for unknown accounts.
const dummyHash = bcrypt.hashSync("akun-tidak-ada", 12);
const accountSelect = { id: true, role: true, updatedAt: true } as const;

export async function masukAction(_state: State, form: FormData): Promise<State> {
  const email = read(form, "email").trim().toLowerCase().slice(0, 161);
  const password = read(form, "password");
  try {
    if (!await bolehMencobaMasuk(email)) return { message: "Terlalu banyak percobaan. Coba lagi dalam 15 menit.", values: { email } };
    if (!emailSchema.safeParse(email).success || !passwordSchema.safeParse(password).success) return { ...invalidLogin, values: { email } };
    const account = await prisma.pengguna.findUnique({ where: { email }, select: {
      ...accountSelect, isActive: true, passwordHash: true,
    } });
    const verified = await bcrypt.compare(password, account?.passwordHash ?? dummyHash);
    if (!account?.isActive || !verified) return { ...invalidLogin, values: { email } };

    const [user] = await prisma.pengguna.updateManyAndReturn({ where: {
      id: account.id, isActive: true, role: account.role, updatedAt: account.updatedAt,
    }, data: { lastLoginAt: new Date(), updatedAt: account.updatedAt }, select: accountSelect });
    if (!user) return { ...invalidLogin, values: { email } };

    await simpanSesi(user, form.get("ingat") === "on");
    redirect(tujuanMasuk(user.role, read(form, "next")));
  } catch (error) {
    if (databaseTidakTersedia(error)) return { message: unavailable, values: { email } };
    throw error;
  }
}

const registerSchema = z.object({
  nama_lengkap: z.string().trim().min(2, "Masukkan minimal 2 karakter.").max(120, "Maksimal 120 karakter."),
  email: emailSchema,
  no_hp: z.string().transform(value => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(?:\+62|62|0)8[1-9][0-9]{6,11}$/, "Masukkan nomor HP Indonesia yang valid.")),
  instansi: z.string().trim().max(160, "Maksimal 160 karakter."),
  password: z.string().min(8, "Gunakan minimal 8 karakter.").regex(/\p{L}/u, "Sertakan huruf.")
    .regex(/[0-9]/, "Sertakan angka.").refine(maxBcryptLength, "Kata sandi maksimal 72 byte."),
  ulangi: z.string().min(1, "Ulangi kata sandi Anda."),
  setuju: z.literal("on", { error: "Anda harus menyetujui ketentuan." }),
}).refine(data => data.password === data.ulangi, { path: ["ulangi"], message: "Kata sandi tidak sama." });

export async function daftarAction(_state: State, form: FormData): Promise<State> {
  const fields = { nama_lengkap: read(form, "nama_lengkap"), email: read(form, "email"), no_hp: read(form, "no_hp"), instansi: read(form, "instansi") };
  const values = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.slice(0, 160)]));
  const parsed = registerSchema.safeParse({ ...fields, password: read(form, "password"), ulangi: read(form, "ulangi"), setuju: form.get("setuju") });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { errors, values };
  }
  authSecret();
  const { nama_lengkap, email, no_hp, instansi, password } = parsed.data;
  try {
    const existingAccounts = await prisma.pengguna.findMany({ select: { passwordHash: true } });
    for (const account of existingAccounts) {
      if (await bcrypt.compare(password, account.passwordHash)) {
        return { errors: { password: "Kata sandi sudah digunakan. Buat kata sandi yang berbeda." }, values };
      }
    }
    const user = await prisma.pengguna.create({ data: {
      namaLengkap: nama_lengkap, email, noHp: no_hp, instansi: instansi || null, role: "peminjam",
      passwordHash: await bcrypt.hash(password, 12), lastLoginAt: new Date(),
    }, select: accountSelect });
    await simpanSesi(user);
  } catch (error) {
    if (databaseTidakTersedia(error)) return { message: unavailable, values };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { errors: { email: "Email sudah terdaftar." }, values };
    }
    throw error;
  }
  redirect("/beranda");
}

export async function keluarAction() {
  await keluar();
  redirect("/masuk");
}
