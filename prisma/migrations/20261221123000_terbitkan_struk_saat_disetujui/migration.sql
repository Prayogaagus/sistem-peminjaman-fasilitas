INSERT INTO "struk" ("peminjaman_id", "nomor_struk", "tanggal_terbit", "subtotal", "biaya_layanan", "total")
SELECT
  p."id",
  p."kode",
  (COALESCE(persetujuan."pertama", p."processed_at", p."submitted_at") AT TIME ZONE 'Asia/Jakarta')::date,
  p."harga_per_jam" * p."durasi_jam",
  p."biaya_layanan",
  p."total_biaya"
FROM "peminjaman" AS p
LEFT JOIN LATERAL (
  SELECT MIN(l."created_at") AS "pertama"
  FROM "log_status_peminjaman" AS l
  WHERE l."peminjaman_id" = p."id" AND l."status_ke" = 'disetujui'
) AS persetujuan ON TRUE
WHERE p."status" IN ('disetujui', 'berlangsung', 'selesai')
  AND NOT EXISTS (SELECT 1 FROM "struk" AS s WHERE s."peminjaman_id" = p."id")
ON CONFLICT ("peminjaman_id") DO NOTHING;
