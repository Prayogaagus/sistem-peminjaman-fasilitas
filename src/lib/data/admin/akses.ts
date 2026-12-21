import "server-only";
import { redirect } from "next/navigation";
import { getPenggunaSaatIni } from "../pengguna";

export async function wajibAdmin() {
  const user = await getPenggunaSaatIni();
  if (!user) redirect("/masuk?next=/Admin");
  if (user.role !== "admin") redirect("/beranda");
  return Number(user.id);
}
