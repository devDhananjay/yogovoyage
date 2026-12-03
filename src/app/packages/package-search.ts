import type { Destination, PackageCategory } from "@/types";

export function getDestinationCategory(destination: Destination): PackageCategory {
  return destination.region.trim().toLowerCase() === "international" ? "international" : "domestic";
}

export function getPackageSelection(
  destinations: Destination[],
  categoryParam: string | undefined,
  destinationParam: string | undefined,
  forcedCategory?: PackageCategory,
) {
  const category =
    forcedCategory ??
    (categoryParam === "international" || categoryParam === "domestic"
      ? categoryParam
      : undefined);
  const candidate = destinationParam
    ? destinations.find((item) => item.slug === destinationParam.trim().toLowerCase())
    : undefined;
  const destination =
    candidate && (!category || category === getDestinationCategory(candidate))
      ? candidate
      : undefined;

  return {
    category: category ?? (destination && getDestinationCategory(destination)),
    destination,
    unavailableDestination: Boolean(destinationParam?.trim() && !destination),
  };
}
