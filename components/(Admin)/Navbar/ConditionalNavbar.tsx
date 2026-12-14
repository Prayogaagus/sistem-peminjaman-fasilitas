
"use client";

import { usePathname } from "next/navigation";
import Navbar from "./";

export default function ConditionalNavbar() {
  const pathname = usePathname();

  if (
    pathname === "/Admin/KelolaFasilitas" ||
    pathname === "/Admin/JadwalFasilitas"
  ) {
    return null;
  }

  return <Navbar />;
}
