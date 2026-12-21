import AddFacility from "../../../../../../components/(Admin)/Dashboard/TambahFasilitas/Standalone";
import { opsiFasilitasAdmin } from "@/lib/data/admin/fasilitas";

export default async function TambahFasilitasPage() {
  return <AddFacility options={await opsiFasilitasAdmin()} />;
}
