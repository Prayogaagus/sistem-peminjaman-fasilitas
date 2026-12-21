UPDATE "pengaturan_situs" AS pengaturan
SET "nilai" = aturan."nilai", "updated_at" = CURRENT_TIMESTAMP
FROM (VALUES
  ('min_pengajuan_hari_sebelum', '0'),
  ('maks_durasi_jam', '24')
) AS aturan ("kunci", "nilai")
WHERE pengaturan."kunci" = aturan."kunci";
