export type Facility = {
  id: string;
  name: string;
  pricePerHour: number;
  capacity: number;
  location: string;
  status: "Aktif" | "Non-Aktif" | "Perawatan";
  image: string | null;
};

export type FacilityOptions = {
  categories: { id: number; nama: string }[];
  amenities: { id: number; nama: string }[];
};
export type OperatingHours = { day: number; open: boolean; from: string; to: string }[];



