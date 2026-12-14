import type { Facility } from "./types";
import { initialFacilities } from "./data";

const STORAGE_KEY = "pkpvenue_facilities";
const UPDATE_EVENT = "pkpvenue-facilities-updated";

let cachedRaw: string | null = null;
let cachedFacilities: Facility[] = initialFacilities;

export function getFacilitiesSnapshot(): Facility[] {
  if (typeof window === "undefined") {
    return initialFacilities;
  }

  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return initialFacilities;
  }

  if (raw !== cachedRaw) {
    try {
      cachedFacilities = JSON.parse(raw) as Facility[];
      cachedRaw = raw;
    } catch {
      cachedFacilities = initialFacilities;
      cachedRaw = raw;
    }
  }

  return cachedFacilities;
}

export function subscribeFacilities(callback: () => void) {
  window.addEventListener(UPDATE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(UPDATE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function saveFacilities(facilities: Facility[]) {
  const raw = JSON.stringify(facilities);

  localStorage.setItem(STORAGE_KEY, raw);

  cachedRaw = raw;
  cachedFacilities = facilities;

  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function addFacility(facility: Facility) {
  const facilities = getFacilitiesSnapshot();

  saveFacilities([...facilities, facility]);
}

export function updateFacility(updatedFacility: Facility) {
  const facilities = getFacilitiesSnapshot();

  const updatedFacilities = facilities.map((facility) =>
    facility.id === updatedFacility.id ? updatedFacility : facility,
  );

  saveFacilities(updatedFacilities);
}

export function deleteFacility(id: string) {
  const facilities = getFacilitiesSnapshot();

  saveFacilities(facilities.filter((facility) => facility.id !== id));
}
