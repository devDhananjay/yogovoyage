import type { EditorialData } from "./site-editorial";

export const packageDetailFields = {
  coverage: {
    headingPackageInclusionsExclusions: "Section heading",
    textFinalDetailsWillBeConfirmed: "Quote note",
    includedTitle: "Inclusions heading",
    excludedTitle: "Exclusions heading",
  },
  stays: {
    headingHotelsTransportation: "Section heading",
    headingHotels: "Hotels heading",
    headingTransportation: "Transportation heading",
  },
  travel: {
    headingBeforeYouTravel: "Section heading",
    textCheckTheDetailsInYour: "Travel introduction",
    buttonCancellationTerms: "Cancellation button label",
    linkCancellationTerms: "Cancellation terms link",
  },
} as const satisfies Record<string, Partial<Record<keyof EditorialData["packageDetail"], string>>>;

export type PackageDetailField = {
  [Group in keyof typeof packageDetailFields]: keyof typeof packageDetailFields[Group];
}[keyof typeof packageDetailFields];

export type TravelChecklistItem = { title: string; description: string };

export type PackageDetails = {
  copy?: Partial<Record<PackageDetailField, string>>;
  checklist?: TravelChecklistItem[];
};

export function defaultTravelChecklist(
  items: Record<string, string>[],
  category: string,
): TravelChecklistItem[] {
  return items.filter(({ title }) => title).map(({ title, description, domesticText }) => ({
    title,
    description: category === "domestic" && domesticText ? domesticText : description,
  }));
}
