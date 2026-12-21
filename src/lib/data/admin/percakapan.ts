import "server-only";
import { prisma } from "@/lib/prisma";
import { WIB } from "@/lib/waktu";
import { wajibAdmin } from "./akses";

const time = new Intl.DateTimeFormat("id-ID", { timeZone: WIB, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export async function percakapanAdmin() {
  await wajibAdmin();
  const rows = await prisma.percakapan.findMany({ orderBy: { id: "desc" }, select: {
    id: true, status: true, pengguna: { select: { namaLengkap: true } },
    peminjaman: { select: { kode: true, fasilitas: { select: { nama: true } } } },
    pesan: { orderBy: { id: "asc" }, select: { id: true, isi: true, createdAt: true, readAt: true, pengirim: { select: { role: true } } } },
  } });
  return rows.map(row => ({
    id: row.id, name: row.pengguna.namaLengkap, bookingCode: row.peminjaman?.kode ?? "—",
    facility: row.peminjaman?.fasilitas.nama ?? "—", lastMessage: row.pesan.at(-1)?.isi ?? "",
    time: row.pesan.length ? time.format(row.pesan.at(-1)!.createdAt) : "",
    unread: row.pesan.filter(x => !x.readAt && x.pengirim.role === "peminjam").length,
    closed: row.status === "ditutup",
    messages: row.pesan.map(x => ({ id: x.id, sender: x.pengirim.role === "admin" ? "admin" as const : "tenant" as const,
      message: x.isi, time: time.format(x.createdAt) })),
  }));
}

export async function kirimPesanAdmin(admin: number, id: number, isi: string) {
  return prisma.$transaction(async tx => {
    const conversation = await tx.percakapan.updateMany({ where: { id, status: "terbuka" }, data: { handledBy: admin } });
    if (!conversation.count) return false;
    await tx.pesanPercakapan.create({ data: { percakapanId: id, senderId: admin, isi }, select: { id: true } });
    return true;
  });
}

export async function bacaPercakapan(id: number) {
  await prisma.pesanPercakapan.updateMany({ where: { percakapanId: id, readAt: null, pengirim: { role: "peminjam" } },
    data: { readAt: new Date() } });
}
