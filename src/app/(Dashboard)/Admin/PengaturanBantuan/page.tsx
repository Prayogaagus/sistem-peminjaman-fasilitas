import PengaturanBantuan from "../../../../../components/(Admin)/PengaturanBantuan";
import { wajibAdmin } from "@/lib/data/admin/akses";
import { getPengaturan } from "@/lib/data/pengaturan";
import { bantuanDariPengaturan } from "@/lib/bantuan-settings";

export default async function PengaturanBantuanPage() {
  await wajibAdmin();
  const settings = await getPengaturan();
  return <PengaturanBantuan initial={bantuanDariPengaturan(settings)}/>;
}
