import { timingSafeEqual } from "node:crypto";
import { sinkronkanStatusPeminjaman } from "@/lib/data/status-peminjaman";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "Cron belum dikonfigurasi." }, { status: 503 });
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return Response.json({ error: "Akses ditolak." }, { status: 401 });
  }
  return Response.json(await sinkronkanStatusPeminjaman(), { headers: { "Cache-Control": "no-store" } });
}
