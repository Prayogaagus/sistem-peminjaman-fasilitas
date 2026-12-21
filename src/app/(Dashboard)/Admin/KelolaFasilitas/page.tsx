import KelolaFasilitas from "../../../../../components/(Admin)/KelolaFasilitas";
import { fasilitasAdmin } from "@/lib/data/admin/fasilitas";

export default async function KelolaFasilitasPage() {
  const data = await fasilitasAdmin();
  return <KelolaFasilitas {...data} />;
}
