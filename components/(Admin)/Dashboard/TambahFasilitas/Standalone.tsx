"use client";

import { useRouter } from "next/navigation";
import type { FacilityOptions } from "../../KelolaFasilitas/types";
import AddFacilityModal from ".";

export default function Standalone({ options }: { options: FacilityOptions }) {
  const router = useRouter();
  return <AddFacilityModal options={options} onClose={() => router.replace("/Admin/KelolaFasilitas")} />;
}
