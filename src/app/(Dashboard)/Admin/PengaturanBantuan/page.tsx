import PengaturanBantuan from "../../../../../components/(Admin)/PengaturanBantuan";
import { wajibAdmin } from "@/lib/data/admin/akses";
import { getPengaturan } from "@/lib/data/pengaturan";
import { bantuanDariPengaturan } from "@/lib/bantuan-settings";
import { daftarFaqAdmin } from "@/lib/data/admin/faq";

export default async function PengaturanBantuanPage() {
  await wajibAdmin();
  const [settings, faq] = await Promise.all([getPengaturan(), daftarFaqAdmin()]);
  return <PengaturanBantuan initial={bantuanDariPengaturan(settings)} faq={faq}/>;
}
