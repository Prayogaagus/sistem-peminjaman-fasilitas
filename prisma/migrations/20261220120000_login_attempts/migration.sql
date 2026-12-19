CREATE TABLE "percobaan_masuk" (
    "kunci" VARCHAR(64) NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "berakhir_pada" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "percobaan_masuk_pkey" PRIMARY KEY ("kunci")
);
CREATE INDEX "percobaan_masuk_berakhir_pada_idx" ON "percobaan_masuk"("berakhir_pada");
