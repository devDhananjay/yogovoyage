"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, CloudRain, Snowflake, Sun } from "lucide-react";
import { formatPrice } from "@/data/company";
import { useCatalog, useSiteSettings } from "./SiteSettingsProvider";
import type { SeasonId } from "@/data/seasons";
import { cn } from "@/lib/utils";

const seasonIcons: Record<SeasonId, typeof Snowflake> = {
  winter: Snowflake,
  summer: Sun,
  monsoon: CloudRain,
};

export default function SeasonWhenToGo({ initialSeason }: { initialSeason: SeasonId }) {
  const { home } = useSiteSettings();
  const copy = home.editorial.seasons;
  const seasons = home.lists.seasonalCards;
  const { packages } = useCatalog();
  const [active, setActive] = useState(initialSeason);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const season = seasons.find((item) => item.season === active) ?? seasons[0];
  if (!season) return null;
  const tours = [...new Set(season.slugs.split(",").map((slug) => slug.trim()).filter(Boolean))]
    .map((slug) => packages.find((item) => item.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const scrollBy = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(320, el.clientWidth * 0.75), behavior: "auto" });
  };

  return (
    <section className="relative isolate overflow-hidden py-16 md:py-20">
      <div className="absolute inset-0">
        {season.image && <Image
          key={season.season}
          src={season.image}
          alt=""
          fill
          className="object-cover opacity-40"
          sizes="100vw"
        />}
        <div className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/80 to-white/90" />
      </div>

      <div className="container-page relative">
        <h2 className="text-center text-3xl text-foreground md:text-4xl">
          {copy.headingNotSureWhenToGo}
        </h2>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3" role="group" aria-label="Choose a travel season">
          {seasons.map((s, index) => {
            const id = s.season as SeasonId;
            const Icon = Object.hasOwn(seasonIcons, id) ? seasonIcons[id] : Sun;
            const isActive = season === s;
            return (
              <button
                key={index}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "border-navy bg-navy text-white shadow-md"
                    : "border-border bg-white text-brand-dark hover:border-brand hover:bg-brand-soft",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(240px,300px)_1fr] lg:items-stretch">
          <div className="travel-banner flex flex-col justify-center p-6 md:p-8">
            <h3 className="text-2xl leading-snug md:text-[1.65rem]">
              {season.title}
            </h3>
            <p className="mt-3 leading-relaxed text-slate-200">
              {season.description}
            </p>
          </div>

          <div className="relative min-w-0">
            <button
              type="button"
              aria-label="Previous packages"
              onClick={() => scrollBy(-1)}
              className="absolute left-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-white/90 text-foreground shadow-md backdrop-blur md:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next packages"
              onClick={() => scrollBy(1)}
              className="absolute right-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-white/90 text-foreground shadow-md backdrop-blur md:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div
              ref={scrollerRef}
              className="flex gap-4 overflow-x-auto pb-2 motion-safe:scroll-smooth md:px-12 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {tours.map((tour) => (
                <Link
                  key={tour.id}
                  href={`/packages/${tour.slug}`}
                  className="group travel-panel w-60 shrink-0 overflow-hidden transition-shadow hover:shadow-md focus-visible:outline-brand sm:w-[260px]"
                >
                  <div className="relative h-40 overflow-hidden">
                    <Image
                      src={tour.image}
                      alt=""
                      fill
                      className="img-zoom object-cover"
                      sizes="260px"
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="line-clamp-2 min-h-[2.75rem] text-[15px] font-semibold leading-snug text-foreground">
                      {tour.name}
                    </h4>
                    <div className="mt-3 flex items-end justify-between gap-2 border-t border-border/70 pt-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 text-muted"><CalendarDays className="size-4 text-brand" aria-hidden="true" />{tour.days} Days</span>
                      <span className="font-semibold text-foreground">
                        {formatPrice(tour.startingPrice)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
