import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET(_request: Request, { params }: RouteContext<"/api/foto-fasilitas/[key]">) {
  const { key } = await params;
  if (!z.uuid().safeParse(key).success) return new Response(null, { status: 404 });
  const photo = await prisma.fotoFasilitas.findFirst({
    where: { url: `/api/foto-fasilitas/${key}` },
    select: { imageData: true, contentType: true },
  });
  if (!photo?.imageData || !photo.contentType) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo.imageData), { headers: {
    "Content-Type": photo.contentType, "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=3600",
  } });
}
