import "server-only";
import { prisma } from "@/lib/prisma";
export async function getFaq() {
  const rows = await prisma.faq.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: { id: true, pertanyaan: true, jawaban: true, sortOrder: true, isActive: true } });
  return rows.map(({ sortOrder, isActive, ...row }) => ({ ...row, urutan: sortOrder, aktif: isActive }));
}
