import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPenggunaSaatIni } from "@/lib/data/pengguna";
import AdminProfile from "../../../../../components/(Admin)/Profile";

export const metadata: Metadata = { title: "Profil Admin | PKPVenue" };

export default async function ProfilAdminPage() {
  const user = await getPenggunaSaatIni();
  if (!user) redirect("/masuk?next=%2FAdmin%2FProfil");
  if (user.role !== "admin") redirect("/beranda");

  return <AdminProfile user={user} />;
}
