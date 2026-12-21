import "server-only";
import type { Prisma } from "@/generated/prisma/client";

export async function kunciFasilitas(tx: Prisma.TransactionClient, id: number) {
  const [row] = await tx.$queryRaw<{ id: number }[]>`SELECT id FROM fasilitas WHERE id = ${id} FOR UPDATE`;
  return row;
}

export async function kunciFasilitasDariSlug(tx: Prisma.TransactionClient, slug: string) {
  await tx.$queryRaw`SELECT id FROM fasilitas WHERE slug = ${slug} FOR UPDATE`;
}
