import { ArrowUpRight, MapPin, Search } from "lucide-react";
import { fillEditorial } from "@/lib/site-editorial";
import IconBadge from "./IconBadge";
import type { HomeContent } from "@/lib/site-settings";
import PromoSlideshow from "./PromoSlideshow";
import styles from "./HomeHero.module.css";

import { getSiteSettings } from "@/lib/site-settings.server";
import Image from "next/image";
import Link from "next/link";
export default async function HomeHero({
  hero,
  promoSlides,
  companyName,
}: Pick<HomeContent, "hero" | "promoSlides"> & { companyName: string }) {
  const { home } = await getSiteSettings();
  const copy = home.editorial.homeHero;
  const categories = home.lists.heroShortcuts.filter(({ href, label }) => href && label);
  const trustItems = home.lists.heroBenefits.filter(({ title }) => title);
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      {promoSlides.length ? (
        <PromoSlideshow slides={promoSlides} />
      ) : (
        <Image
          src={hero.image}
          alt={hero.alt}
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />
      )}
      <div className={styles.shade} aria-hidden="true" />

      <div className={`container-page ${styles.content}`}>
        <div className={styles.intro}>
          <p className={styles.tagline}>{copy.textExploreExperienceRememberForever}</p>
          <h1 className={styles.headline}>{copy.headingCustomisedHolidayPackages}</h1>
          <p className={styles.subtitle}>{copy.textMadeForYourNextAdventure}</p>
          <p className={styles.description}>
            {fillEditorial(copy.heroDescription, { brand: companyName })}
          </p>
          <form
            action="/packages"
            method="get"
            role="search"
            className={styles.search}
          >
            <MapPin className="ml-2 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
            <input
              name="q"
              type="search"
              placeholder={copy.placeholderSearchForADestination}
              aria-label="Search for a destination"
              className="min-w-0 flex-1 px-1 py-2 outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[1.25rem] bg-navy px-3 text-sm font-semibold text-white transition-colors hover:bg-brand sm:px-4"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {copy.buttonSearch}
            </button>
          </form>
          <Link href={copy.linkExploreTourPackages} className={styles.browseLink}>
            {copy.buttonExploreTourPackages}
            <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Explore by travel category">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6 lg:gap-3">
            {categories.map(({ href, label, icon }, index) => (
              <li key={index} className="min-w-0">
                <Link
                  href={href}
                  className={styles.categoryLink}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/15 text-accent-soft lg:h-8 lg:w-8">
                    <IconBadge name={icon} className="h-4 w-4" />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul aria-label="Booking benefits" className={`grid grid-cols-2 gap-x-2 gap-y-3 rounded-2xl px-3 py-3 text-left text-white sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-white/20 ${styles.trustBar}`}>
          {trustItems.map(({ title, description, icon }, index) => (
            <li key={index} className="flex min-w-0 items-center gap-2 text-xs leading-tight sm:px-2 md:px-3">
              <IconBadge name={icon} className="h-4 w-4 shrink-0 text-accent sm:h-5 sm:w-5" />
              <div>
                <p className="font-semibold sm:text-sm">{title}</p>
                <p className="mt-0.5 text-slate-300">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
