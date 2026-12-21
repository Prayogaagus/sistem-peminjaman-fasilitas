import { notFound } from "next/navigation";
import DetailPeminjaman from "../../../../../../components/(Admin)/DataPeminjaman/DetailPeminjaman";
import { detailPeminjamanAdmin } from "@/lib/data/admin/peminjaman";

export default async function DetailPage({ params }: PageProps<"/Admin/DataPeminjaman/[id]">) {
  const { id } = await params;
  const data = await detailPeminjamanAdmin(id);
  if (!data) notFound();
  return <DetailPeminjaman data={data} />;
}
