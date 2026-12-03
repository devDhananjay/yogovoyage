import { seasons } from "@/data/seasons";
import { isEditorialImage, isEditorialLink, type EditorialGroup } from "./site-editorial";

type ListDefinition = {
  group: EditorialGroup;
  label: string;
  fields: Record<string, string>;
  items: Record<string, string>[];
};

export const siteLists = {
  headerMenu: {
    group: "header", label: "Main navigation",
    fields: { label: "Label", href: "Link", submenu: "Dropdown" },
    items: [
      { label: "Home", href: "/", submenu: "" },
      { label: "International Trips", href: "/international-tours", submenu: "international" },
      { label: "Domestic Trips", href: "/domestic-tours", submenu: "domestic" },
      { label: "Tour Packages", href: "/packages", submenu: "packageStyles" },
      { label: "About Us", href: "/about", submenu: "" },
      { label: "Services", href: "/services", submenu: "" },
      { label: "Visa", href: "/visa", submenu: "" },
    ],
  },
  packageMenu: {
    group: "header", label: "Tour package dropdown",
    fields: { label: "Label", href: "Link" },
    items: [
      { href: "/packages?tripType=honeymoon", label: "Honeymoon" },
      { href: "/packages?tripType=family", label: "Family" },
      { href: "/packages?tripType=leisure", label: "Beach Lovers" },
      { href: "/packages?tripType=adventure", label: "Adventure" },
    ],
  },
  footerThemes: {
    group: "footer", label: "Holiday theme links", fields: { label: "Label", href: "Link" },
    items: [
      { href: "/packages?tripType=honeymoon", label: "Honeymoon" },
      { href: "/packages?tripType=family", label: "Family" },
      { href: "/packages?tripType=leisure", label: "Beach Lovers" },
      { href: "/international-tours", label: "International Tours" },
      { href: "/packages?tripType=adventure", label: "Adventure Tours" },
    ],
  },
  footerCompany: {
    group: "footer", label: "Company links", fields: { label: "Label", href: "Link" },
    items: [
      { href: "/destinations", label: "All Destinations" },
      { href: "/packages", label: "Tour Packages" },
      { href: "/about", label: "About Us" },
      { href: "/services", label: "Services" },
      { href: "/visa", label: "Visa Assistance" },
      { href: "/contact", label: "Contact Us" },
    ],
  },
  footerPolicies: {
    group: "footer", label: "Policy links", fields: { label: "Label", href: "Link" },
    items: [
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Conditions" },
      { href: "/terms#cancellations", label: "Cancellations & Changes" },
      { href: "/terms#payments", label: "Payments" },
    ],
  },
  heroShortcuts: {
    group: "homeHero", label: "Hero trip shortcuts", fields: { label: "Label", href: "Link", icon: "Icon" },
    items: [
      { href: "/international-tours", label: "International Trips", icon: "Plane" },
      { href: "/domestic-tours", label: "Domestic Trips", icon: "MapPin" },
      { href: "/packages?tripType=leisure", label: "Beach Holidays", icon: "Palmtree" },
      { href: "/packages?tripType=family", label: "Family Tours", icon: "Users" },
      { href: "/packages?tripType=adventure", label: "Adventure Trips", icon: "Mountain" },
      { href: "/packages?tripType=honeymoon", label: "Honeymoon Packages", icon: "Camera" },
    ],
  },
  heroBenefits: {
    group: "homeHero", label: "Hero booking benefits", fields: { title: "Title", description: "Description", icon: "Icon" },
    items: [
      { title: "Tailored itineraries", description: "At your pace", icon: "Route" },
      { title: "India & beyond", description: "Domestic and international", icon: "Plane" },
      { title: "Travel support", description: "Talk to a dedicated planner", icon: "Headset" },
      { title: "Secure payments", description: "Book with confidence", icon: "CreditCard" },
    ],
  },
  aboutValues: {
    group: "about", label: "Mission, vision and promise", fields: { title: "Title", description: "Description" },
    items: [
      { title: "Our Mission", description: "To make premium travel accessible through transparent pricing and personalised planning." },
      { title: "Our Vision", description: "To be India’s most trusted companion for domestic and international holidays." },
      { title: "Our Promise", description: "Clear communication, dependable partners and support whenever you need us." },
    ],
  },
  serviceButtons: {
    group: "services", label: "Service card buttons", fields: { target: "Service ID", label: "Label", href: "Link" },
    items: [
      { target: "1", href: "/domestic-tours", label: "Browse India tours" },
      { target: "2", href: "/international-tours", label: "Browse international tours" },
      { target: "3", href: "/packages?tripType=honeymoon", label: "Browse honeymoon packages" },
      { target: "4", href: "/packages?tripType=family", label: "Browse family holidays" },
    ],
  },
  visaDestinations: {
    group: "visa", label: "Supported destinations", fields: { title: "Destination" },
    items: ["Dubai / UAE", "Bali / Indonesia", "Thailand", "Singapore", "Maldives", "Schengen (guidance)"].map((title) => ({ title })),
  },
  visaDocuments: {
    group: "visa", label: "Typical documents", fields: { title: "Document" },
    items: [
      "Valid passport with adequate blank pages", "Recent passport-size photographs",
      "Confirmed flight & hotel bookings (as required)", "Bank statements / financial proof where needed",
      "Cover letter and travel itinerary", "Additional documents by destination (we guide you)",
    ].map((title) => ({ title })),
  },
  visaSteps: {
    group: "visa", label: "Visa assistance steps", fields: { title: "Title", description: "Description", icon: "Icon" },
    items: [
      { title: "Share your trip", description: "Tell us destination, travel dates and passport details.", icon: "Globe" },
      { title: "Document checklist", description: "We share a clear list tailored to your destination and visa type.", icon: "FileText" },
      { title: "Application support", description: "Form filling guidance, appointment tips and status follow-ups.", icon: "Shield" },
    ],
  },
  bookingSteps: {
    group: "packageDetail", label: "How booking works", fields: { title: "Title", description: "Description" },
    items: [
      { title: "Share your travel plans", description: "Send your dates, group size and any special requests." },
      { title: "Review your quote", description: "Check the final itinerary, hotel options, inclusions and total price." },
      { title: "Confirm the trip", description: "Our team will share payment steps and booking details once you approve the plan." },
    ],
  },
  tripChecklist: {
    group: "packageDetail", label: "Before you travel", fields: { title: "Title", description: "Description", domesticText: "Domestic wording (optional)" },
    items: [
      { title: "Visa & passport requirements", description: "Keep your passport valid and confirm the latest visa requirements before departure.", domesticText: "Carry a valid government ID for hotel check-in and travel bookings." },
      { title: "Flights & baggage", description: "Review confirmed flight timings, baggage allowance and ticket conditions in your final quote.", domesticText: "" },
      { title: "Transfers & sightseeing", description: "Confirm pickup timings, vehicle details and included activities before your journey.", domesticText: "" },
      { title: "Payments & cancellation", description: "Review the payment schedule, cancellation charges and refund terms before confirming.", domesticText: "" },
    ],
  },
  seasonalCards: {
    group: "seasons", label: "Season cards",
    fields: { season: "Season", label: "Tab label", title: "Heading", description: "Description", image: "Background photo", slugs: "Package slugs (comma separated)" },
    items: seasons.map((season) => ({
      season: season.id, label: season.label, title: season.headline, description: season.description,
      image: season.background, slugs: season.packageSlugs.join(", "),
    })),
  },
} satisfies Record<string, ListDefinition>;

export type SiteList = keyof typeof siteLists;
export type SiteListRow = Record<string, string>;
export type SiteLists = Record<SiteList, SiteListRow[]>;

export const siteListEntries = Object.entries(siteLists) as [SiteList, ListDefinition][];

export function mergeSiteLists(raw: unknown): SiteLists {
  const value = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  return Object.fromEntries(siteListEntries.map(([list, definition]) => {
    const rows = value[list];
    if (!Array.isArray(rows)) return [list, definition.items];
    return [list, rows.filter((row) => row && typeof row === "object").map((row) =>
      Object.fromEntries(Object.keys(definition.fields).map((key) => {
        const cell = typeof row[key] === "string" ? row[key] : "";
        if (key === "href" && !isEditorialLink(cell)) return [key, ""];
        if (key === "image" && !isEditorialImage(cell)) return [key, ""];
        return [key, cell];
      })),
    )];
  })) as SiteLists;
}
