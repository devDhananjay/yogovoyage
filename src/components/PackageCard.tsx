"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, MessageSquare, Star } from "lucide-react";
import type { TourPackage } from "@/types";
import { formatPrice } from "@/data/company";
import { getDiscountPercent } from "@/data/packages";
import { GatedButton } from "./AccessGate";
import FavoriteButton from "./FavoriteButton";
import Reveal from "./Reveal";
import { useSiteSettings } from "./SiteSettingsProvider";
import { fillEditorial } from "@/lib/site-editorial";

export default function PackageCard({
  tour,
  delay = 0,
  compact = false,
}: {
  tour: TourPackage;
  delay?: number;
  compact?: boolean;
}) {
  const discount = getDiscountPercent(tour);
  const copy = useSiteSettings().home.editorial.packages;

  return (
    <Reveal as="article" delay={delay} className="h-full">
      <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-[0_8px_24px_rgba(9,22,58,0.07)] transition-shadow duration-300 focus-within:shadow-[0_16px_32px_rgba(9,22,58,0.15)] hover:shadow-[0_16px_32px_rgba(9,22,58,0.15)]">
        <Link
          href={`/packages/${tour.slug}`}
          className={`relative block overflow-hidden focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent ${compact ? "h-44" : "h-52"}`}
        >
          <Image
            src={tour.image}
            alt={tour.name}
            fill
            className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-navy/90 px-2.5 py-1 text-xs font-semibold text-white">
            <CalendarDays className="size-3.5 shrink-0 text-accent-soft" aria-hidden="true" />
            {tour.duration}
          </span>
          {tour.badge ? (
            <span className="absolute right-3 top-3 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-navy">
              {tour.badge}
            </span>
          ) : null}
          {discount ? (
            <span className="absolute bottom-3 left-3 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-navy">
              {discount}% OFF
            </span>
          ) : null}
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-navy">
            <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
            {tour.rating.toFixed(1)}
          </span>
        </Link>

        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
          <div>
            <p className="flex items-start gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand">
              <MapPin className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              <span>
                {tour.destination}<span className="mx-1.5 text-stone-300">·</span>
                {tour.category === "international" ? "International" : "India"}
              </span>
            </p>
            <Link href={`/packages/${tour.slug}`} className="block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <h3 className="mt-1 text-xl leading-snug text-navy transition-colors group-hover:text-brand">
                {tour.name}
              </h3>
            </Link>
          </div>

          {!compact ? (
            <ul className="space-y-1.5 text-sm text-muted">
              {tour.highlights.slice(0, 3).map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-auto border-t border-border pt-3.5">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted">
                  {copy.startingFrom}
                </p>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                  {tour.originalPrice ? (
                    <span className="text-sm text-muted line-through">
                      {formatPrice(tour.originalPrice)}
                    </span>
                  ) : null}
                  <span className="text-2xl font-bold leading-none text-navy">
                    {formatPrice(tour.startingPrice)}
                    <span className="ml-1 text-xs font-semibold text-stone-500">
                      {copy.perPerson}
                    </span>
                  </span>
                </div>
              </div>
              <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">
                {fillEditorial(copy.reviewCount, { count: tour.reviewCount })}
              </span>
            </div>

            <div className="flex gap-2">
              <Link
                href={`/packages/${tour.slug}`}
                className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-[1.25rem] bg-navy px-2.5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {copy.cardButtonViewItinerary}
                <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
              <GatedButton
                href={`/contact?package=${tour.slug}`}
                variant="outline"
                size="sm"
                className="min-h-11 min-w-0 flex-1 gap-1.5 px-2.5"
              >
                <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />{copy.cardButtonEnquire}
              </GatedButton>
            </div>
            <div className="mt-2">
              <FavoriteButton
                packageSlug={tour.slug}
                className="w-full justify-center"
              />
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
