
import { notFound } from "next/navigation";

import DetailPeminjaman from "../../../../../../components/(Admin)/DataPeminjaman/DetailPeminjaman";
import { initialBookings } from "../../../../../../components/(Admin)/DataPeminjaman/data";

type DetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DetailPeminjamanPage({
  params,
}: DetailPageProps) {
  const { id } = await params;

  const bookingExists = initialBookings.some(
    (booking) => booking.id === id
  );

  if (!bookingExists) {
    notFound();
  }

  return <DetailPeminjaman bookingId={id} />;
}
