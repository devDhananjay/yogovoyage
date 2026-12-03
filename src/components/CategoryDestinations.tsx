import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageSquare, SlidersHorizontal } from "lucide-react";
import { categoryIcons } from "@/lib/travel-icons";
import { getSiteSettings } from "@/lib/site-settings.server";
import { getPublishedDestinations } from "@/lib/content";
import { getDestinationCategory } from "@/app/packages/package-search";
import type { PackageCategory } from "@/types";
import Button from "./Button";

export default async function CategoryDestinations({
  category,
}: {
  category: PackageCategory;
}) {
  const { home } = await getSiteSettings();
  const copy = home.editorial[category];
  const intro = category === "international" ? home.international : home.india;
  const CategoryIcon = categoryIcons[category];
  const items = (await getPublishedDestinations()).filter((item) => getDestinationCategory(item) === category);

  return (
    <section className="bg-linear-to-b from-surface to-white py-12 md:py-16">
      <div className="mx-auto w-full max-w-[1180px] px-4">
        <div className="text-center">
          <span className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <CategoryIcon className="size-5" aria-hidden="true" />
          </span>
          <h1 className="text-3xl leading-tight text-balance text-navy md:text-4xl lg:text-5xl">
            {copy.heroTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-muted">{copy.heroDescription}</p>
          <div aria-hidden="true" className="mx-auto mt-6 h-0.5 w-12 rounded-full bg-accent" />
          <Button href="#package-filters" variant="outline" className="mt-5">
            <SlidersHorizontal size={17} aria-hidden="true" />{copy.compareButton}
          </Button>
        </div>

        <div className="mx-auto mt-9 mb-5 max-w-xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand">{intro.eyebrow}</p>
          <h2 className="mt-2 text-2xl text-navy">{intro.title}</h2>
          <p className="mt-2 text-sm text-muted">{intro.description}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {items.map((destination) => (
            <div
              key={destination.id}
              className="relative aspect-[3/4] min-h-40 rounded-2xl bg-navy shadow-[0_12px_32px_rgba(9,22,58,0.14)]"
            >
              <Link
                href={`/packages?category=${category}&destination=${destination.slug}`}
                className="group/package absolute inset-0 overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                aria-label={`View Packages for ${destination.name}`}
              >
                <Image
                  src={destination.image}
                  alt=""
                  fill
                  className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover/package:scale-105"
                  sizes="(max-width: 1023px) 48vw, (max-width: 1200px) 24vw, 280px"
                />
                <div className="absolute inset-0 bg-linear-to-t from-navy/95 via-navy/10 to-navy/25" />
                <span className="absolute inset-x-2.5 bottom-3 grid justify-items-start gap-1.5 text-white sm:inset-x-4 sm:bottom-4">
                  <span className="font-[family-name:var(--font-script)] text-[clamp(1.65rem,5vw,2.8rem)] leading-tight drop-shadow-md">
                    {destination.name}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-accent-soft/60 bg-navy/60 px-2.5 py-1 text-sm font-semibold text-accent-soft transition-colors group-hover/package:bg-accent-soft group-hover/package:text-navy group-focus-visible/package:bg-accent-soft group-focus-visible/package:text-navy">
                    {copy.packagesButton}<ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                  </span>
                </span>
              </Link>
              <Link
                href={`/contact?destination=${destination.slug}`}
                aria-label={`Get a quote for ${destination.name}`}
                className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-white/35 bg-navy/90 px-2.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />{copy.quoteButton}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
