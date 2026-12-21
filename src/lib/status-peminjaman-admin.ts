import type { StatusPeminjaman } from "@/generated/prisma/client";

export const labelStatusPeminjaman = {
  menunggu: "Menunggu", disetujui: "Disetujui", ditolak: "Ditolak",
  dibatalkan: "Dibatalkan", berlangsung: "Berlangsung", selesai: "Selesai",
} as const satisfies Record<StatusPeminjaman, string>;

export type TujuanStatusAdmin = "menunggu" | "disetujui" | "ditolak" | "dibatalkan";

export const tujuanStatusAdmin: Record<StatusPeminjaman, readonly TujuanStatusAdmin[]> = {
  menunggu: ["disetujui", "ditolak", "dibatalkan"],
  disetujui: ["ditolak", "dibatalkan", "menunggu"],
  ditolak: ["disetujui", "menunggu"],
  dibatalkan: ["disetujui", "menunggu"],
  berlangsung: ["dibatalkan"],
  selesai: ["dibatalkan"],
};

export function kesalahanAlasanAdmin(status: TujuanStatusAdmin, alasan: string) {
  if (status === "ditolak" && alasan.trim().length < 5) return "Alasan penolakan wajib diisi minimal 5 karakter.";
  if (status === "dibatalkan" && !alasan.trim()) return "Alasan pembatalan wajib diisi.";
}
