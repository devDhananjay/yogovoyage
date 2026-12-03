import type { HotelOption } from "@/types";

export function readPackageStays(value: string): { hotels: string[]; hotelOptions: HotelOption[] } {
  try {
    const stored = JSON.parse(value);
    const notes = Array.isArray(stored) ? stored : stored?.notes;
    return {
      hotels: Array.isArray(notes) ? notes.filter((note): note is string => typeof note === "string") : [],
      hotelOptions: Array.isArray(stored?.options) ? stored.options : [],
    };
  } catch {
    return { hotels: [], hotelOptions: [] };
  }
}
