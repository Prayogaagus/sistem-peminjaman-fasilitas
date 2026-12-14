export type Facility = {
  id: string;
  name: string;
  pricePerHour: number;
  capacity: number;
  location: string;
  status: "Aktif" | "Non-Aktif";
  image: string | null;
};



