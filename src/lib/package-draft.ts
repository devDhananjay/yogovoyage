export const packageSections = [
  "Basic details",
  "Duration & pricing",
  "Reviews & payment",
  "Category & visibility",
  "Images",
  "Content",
  "Inclusions & exclusions",
  "Hotels & transportation",
  "Before you travel",
  "Day-by-day itinerary",
  "FAQs",
] as const;

export type PackageSection = (typeof packageSections)[number];

export type PackageDraftSummary = {
  id: string;
  name: string;
  updatedAt: string;
  revision: number;
};
