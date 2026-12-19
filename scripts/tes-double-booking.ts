import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { buatPeminjamanUntukPeminjam } from "../src/lib/data/transaksi-peminjaman";
import { getAturanPeminjaman } from "../src/lib/data/aturan-peminjaman";
import { hariIniWIB, hariISO, tambahHari } from "../src/lib/waktu";
import type { PengajuanInput } from "../src/types/venue";

async function main() {
  const target = new URL(process.env.DATABASE_URL ?? "");
  assert(["localhost", "127.0.0.1", "[::1]"].includes(target.hostname), "Tes hanya boleh dijalankan pada PostgreSQL lokal.");

  const [user, category, event, settings] = await Promise.all([
    prisma.pengguna.findFirstOrThrow({
      where: { isActive: true, role: "peminjam" }, select: { id: true, namaLengkap: true, email: true },
    }),
    prisma.kategoriFasilitas.findFirstOrThrow({ select: { id: true } }),
    prisma.jenisAcara.findFirstOrThrow({ select: { id: true } }),
    getAturanPeminjaman(prisma),
  ]);
  const date = tambahHari(hariIniWIB(), Math.max(settings.min_pengajuan_hari_sebelum + 1, 7));
  const slug = `uji-double-booking-${randomUUID()}`;
  const facility = await prisma.fasilitas.create({ data: {
    slug, nama: "Fasilitas uji double-booking", alamat: "Data tes lokal",
    kapasitas: 20, hargaPerJam: 100000, kategoriFasilitasId: category.id,
    jamOperasional: { create: { hari: hariISO(date) } },
  }, select: { id: true } });

  try {
    const payload: PengajuanInput = {
      fasilitas: slug, nama_peminjam: user.namaLengkap, no_hp: "081234567890", email: user.email,
      nama_acara: "Uji konkurensi", jenis_acara_id: event.id, jumlah_peserta: 10,
      deskripsi_acara: "", tanggal: date, jam_mulai: "10:00", jam_selesai: "11:00", setuju_ketentuan: true,
    };
    const results = await Promise.all(Array.from({ length: 5 }, () => buatPeminjamanUntukPeminjam(user.id, payload)));
    for (const [i, result] of results.entries()) {
      console.log(`Permintaan ${i + 1}: ${result.ok ? `berhasil (${result.kode})` : result.message}`);
    }
    assert.equal(results.filter(x => x.ok).length, 1, "Tepat satu permintaan harus berhasil.");
    assert.equal(results.filter(x => !x.ok && x.reason === "conflict").length, 4, "Empat permintaan harus ditolak karena konflik.");
    const rows = await prisma.peminjaman.findMany({ where: { fasilitasId: facility.id },
      select: { status: true, _count: { select: { slot: true, log: true } } },
    });
    assert.deepEqual(rows, [{ status: "menunggu", _count: { slot: 1, log: 1 } }]);
    console.log("LULUS: 1 peminjaman, 1 slot, 1 log, 4 konflik tanpa baris sisa.");
  } finally {
    await prisma.$transaction([
      prisma.peminjaman.deleteMany({ where: { fasilitasId: facility.id } }),
      prisma.fasilitas.delete({ where: { id: facility.id } }),
    ]);
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
