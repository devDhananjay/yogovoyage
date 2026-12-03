"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowDownUp, CalendarDays, Compass, IndianRupee, MapPin, MessageSquare, RotateCcw, Search, SlidersHorizontal, type LucideIcon } from "lucide-react";
import Button from "@/components/Button";
import PackageCard from "@/components/PackageCard";
import { formatPrice } from "@/data/company";
import { fillEditorial } from "@/lib/site-editorial";
import { useCatalog, useSiteSettings } from "@/components/SiteSettingsProvider";
import { categoryIcons, tripStyleIcons } from "@/lib/travel-icons";
import type { PackageCategory, TourPackage, TripType } from "@/types";
import styles from "./Packages.module.css";
import { getDestinationCategory, getPackageSelection } from "./package-search";

const tripTypes: { id: TripType | ""; label: string }[] = [
  { id: "", label: "All styles" },
  { id: "leisure", label: "Leisure" },
  { id: "honeymoon", label: "Honeymoon" },
  { id: "family", label: "Family" },
  { id: "adventure", label: "Adventure" },
];

const categories: { id: PackageCategory | ""; label: string }[] = [
  { id: "", label: "All trips" },
  { id: "international", label: "International" },
  { id: "domestic", label: "India trips" },
];

const budgets = [20000, 30000, 40000, 50000, 75000, 100000];
const sortingOptions = [
  { id: "price-low", label: "Lowest price first" },
  { id: "price-high", label: "Highest price first" },
  { id: "duration", label: "Shortest trip first" },
  { id: "rating", label: "Highest rating first" },
] as const;

type Sort = (typeof sortingOptions)[number]["id"];

const sorting: Record<Sort, (a: TourPackage, b: TourPackage) => number> = {
  "price-low": (a, b) => a.startingPrice - b.startingPrice,
  "price-high": (a, b) => b.startingPrice - a.startingPrice,
  duration: (a, b) => a.days - b.days,
  rating: (a, b) => b.rating - a.rating,
};

function PackagesGrid({ forcedCategory }: { forcedCategory?: PackageCategory }) {
  const { destinations: allDestinations, packages } = useCatalog();
  const copy = useSiteSettings().home.editorial.packages;
  const durations = [...new Set(packages.map((tour) => tour.days))].sort((a, b) => a - b);
  const searchParams = useSearchParams();
  const { category, destination, unavailableDestination } = getPackageSelection(
    allDestinations,
    searchParams.get("category") ?? undefined,
    searchParams.get("destination") ?? undefined,
    forcedCategory,
  );
  const tripType = searchParams.get("tripType") || "";
  const rawQuery = searchParams.get("q")?.trim() || "";
  const q = rawQuery.toLowerCase();
  const service = searchParams.get("service");
  const duration = Number(searchParams.get("duration"));
  const budget = Number(searchParams.get("budget"));
  const sort = sortingOptions.find((option) => option.id === searchParams.get("sort"))?.id;
  const base = forcedCategory ? `/${forcedCategory}-tours` : "/packages";

  const destinationOptions = allDestinations.filter(
    (item) => !category || getDestinationCategory(item) === category,
  );
  const matchingPackages = packages.filter((tour) => {
    if (unavailableDestination) return false;
    if (destination && tour.destinationSlug !== destination.slug) return false;
    if (category && tour.category !== category) return false;
    if (tripType && tour.tripType !== tripType) return false;
    if (duration > 0 && tour.days !== duration) return false;
    if (budget > 0 && tour.startingPrice > budget) return false;
    if (!q) return true;

    return [
      tour.name,
      tour.destination,
      tour.category,
      tour.tripType,
      tour.badge,
      ...tour.highlights,
    ]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
  if (sort) matchingPackages.sort(sorting[sort]);

  const showSearchResults = unavailableDestination || (!destination && Boolean(q || tripType || service));
  useEffect(() => {
    if (showSearchResults && !window.location.hash) {
      document.getElementById("results")?.scrollIntoView({ block: "start" });
    }
  }, [showSearchResults]);

  function resultsHref(params: URLSearchParams, path = base) {
    const query = params.toString();
    return `${path}${query ? `?${query}` : ""}#results`;
  }

  function categoryHref(nextCategory: PackageCategory | "") {
    const params = new URLSearchParams(searchParams);
    params.delete("destination");
    if (nextCategory) {
      params.set("category", nextCategory);
    } else {
      params.delete("category");
    }
    return resultsHref(params, "/packages");
  }

  function styleHref(nextStyle: TripType | "") {
    const params = new URLSearchParams(searchParams);
    if (nextStyle) {
      params.set("tripType", nextStyle);
    } else {
      params.delete("tripType");
    }
    return resultsHref(params);
  }

  const resetParams = new URLSearchParams();
  if (category && !forcedCategory) resetParams.set("category", category);
  if (destination) resetParams.set("destination", destination.slug);

  const resultTitle = destination
    ? fillEditorial(copy.destinationResults, { destination: destination.name })
    : category === "international"
      ? copy.internationalResults
      : category === "domestic"
        ? copy.domesticResults
        : copy.allResults;

  return (
    <section id="package-filters" className={styles.listing} aria-label="Find a tour package">
      <div className="container-page">
        <nav aria-label="Tour category" className={styles.chips}>
          {categories.map(({ id, label }) => (
            <FilterChip
              key={id}
              href={forcedCategory ? (id ? `/${id}-tours` : "/packages") : categoryHref(id)}
              active={(category ?? "") === id}
              label={label}
              icon={id ? categoryIcons[id] : Compass}
            />
          ))}
        </nav>

        <form
          key={searchParams.toString()}
          action={`${base}#results`}
          method="get"
          aria-label="Filter tour packages"
          className={styles.filters}
        >
          {category && !forcedCategory && <input type="hidden" name="category" value={category} />}
          {tripType && <input type="hidden" name="tripType" value={tripType} />}
          {rawQuery && <input type="hidden" name="q" value={rawQuery} />}
          {service && <input type="hidden" name="service" value={service} />}

          <div className={styles.filterField}>
            <label htmlFor="filter-destination"><MapPin size={16} aria-hidden="true" />{copy.destinationFilter}</label>
            <select id="filter-destination" name="destination" defaultValue={destination?.slug ?? ""}>
              <option value="">{copy.allDestinations}</option>
              {destinationOptions.map((item) => (
                <option key={item.slug} value={item.slug}>{item.name}</option>
              ))}
            </select>
          </div>
          <div className={styles.filterField}>
            <label htmlFor="filter-duration"><CalendarDays size={16} aria-hidden="true" />{copy.durationFilter}</label>
            <select id="filter-duration" name="duration" defaultValue={durations.includes(duration) ? duration : ""}>
              <option value="">{copy.anyDuration}</option>
              {durations.map((days) => (
                <option key={days} value={days}>{days} days</option>
              ))}
            </select>
          </div>
          <div className={styles.filterField}>
            <label htmlFor="filter-budget"><IndianRupee size={16} aria-hidden="true" />{copy.budgetFilter}</label>
            <select id="filter-budget" name="budget" defaultValue={budgets.includes(budget) ? budget : ""}>
              <option value="">{copy.anyBudget}</option>
              {budgets.map((amount) => (
                <option key={amount} value={amount}>Up to {formatPrice(amount)}</option>
              ))}
            </select>
          </div>
          <div className={styles.filterField}>
            <label htmlFor="filter-sort"><ArrowDownUp size={16} aria-hidden="true" />{copy.sortFilter}</label>
            <select id="filter-sort" name="sort" defaultValue={sort ?? ""}>
              <option value="">{copy.defaultSort}</option>
              {sortingOptions.map(({ id, label }) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </div>
          <Button type="submit" className={styles.searchButton}>
            <Search size={17} aria-hidden="true" />
            {copy.searchButton}
          </Button>
        </form>

        <div id="results" className={styles.results} aria-labelledby="package-results-title">
          <div className={styles.resultsHeading}>
            <h2 id="package-results-title">{resultTitle}</h2>
            <div className={styles.resultsSummary}>
              <p>
                {matchingPackages.length} {matchingPackages.length === 1 ? "package" : "packages"}
                {rawQuery ? <> matching “{rawQuery}”</> : " found"}
              </p>
              <a href="#package-filters" className="inline-flex items-center gap-1.5"><SlidersHorizontal size={15} aria-hidden="true" />{copy.refineButton}</a>
            </div>
          </div>
          <nav aria-label="Trip style" className={styles.chips}>
            {tripTypes.map(({ id, label }) => (
              <FilterChip key={id} href={styleHref(id)} active={tripType === id} label={label} icon={id ? tripStyleIcons[id] : Compass} />
            ))}
          </nav>

          {matchingPackages.length ? (
            <div className={styles.cards}>
              {matchingPackages.map((tour) => <PackageCard key={tour.id} tour={tour} />)}
            </div>
          ) : (
            <div className={styles.empty}>
              <p className="flex items-start gap-2"><Search size={18} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />{unavailableDestination ? copy.unavailableDestination : copy.emptyMessage}</p>
              <div>
                <Link href={resultsHref(resetParams)} className="inline-flex items-center gap-1.5"><RotateCcw size={16} aria-hidden="true" />{copy.clearButton}</Link>
                <Link href={destination ? `/contact?destination=${destination.slug}` : "/contact"} className="inline-flex items-center gap-1.5">
                  <MessageSquare size={16} aria-hidden="true" />
                  {copy.quoteButton}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FilterChip({ href, label, active, icon: Icon }: { href: string; label: string; active: boolean; icon: LucideIcon }) {
  return (
    <Link href={href} className={styles.chip} aria-current={active ? "true" : undefined}>
      <Icon size={16} aria-hidden="true" />{label}
    </Link>
  );
}

export default function PackagesClient({ forcedCategory }: { forcedCategory?: PackageCategory }) {
  return (
    <Suspense fallback={<div className="container-page section-pad text-muted">Loading packages…</div>}>
      <PackagesGrid forcedCategory={forcedCategory} />
    </Suspense>
  );
}
