import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { authSecret } from "./session";

export async function bolehMencobaMasuk(email: string) {
  const requestHeaders = await headers();
  const source = process.env.AUTH_TRUSTED_IP_HEADER || (process.env.VERCEL ? "x-vercel-forwarded-for" : "");
  const candidate = source ? requestHeaders.get(source)?.trim() : undefined;
  const ip = candidate && isIP(candidate) ? candidate : "unknown";
  const limits = [[`ip:${ip}`, ip === "unknown" ? 100 : 30], [`email:${email}`, 5]] as const;
  const keys = limits.map(([value, limit]) => ({ key: createHmac("sha256", authSecret()).update(value).digest("hex"), limit }));

  return prisma.$transaction(async tx => {
    for (const { key, limit } of keys) {
      const rows = await tx.$queryRaw<{ jumlah: number }[]>`
        INSERT INTO "percobaan_masuk" ("kunci", "jumlah", "berakhir_pada")
        VALUES (${key}, 1, now() + interval '15 minutes')
        ON CONFLICT ("kunci") DO UPDATE SET
          "jumlah" = CASE WHEN "percobaan_masuk"."berakhir_pada" <= now()
            THEN 1 ELSE "percobaan_masuk"."jumlah" + 1 END,
          "berakhir_pada" = CASE WHEN "percobaan_masuk"."berakhir_pada" <= now()
            THEN EXCLUDED."berakhir_pada" ELSE "percobaan_masuk"."berakhir_pada" END
        WHERE "percobaan_masuk"."berakhir_pada" <= now() OR "percobaan_masuk"."jumlah" < ${limit}
        RETURNING "jumlah"`;
      if (!rows.length) return false;
    }
    return true;
  });
}
