import { fillEditorial } from "@/lib/site-editorial";
import { getSiteSettings } from "@/lib/site-settings.server";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, Compass, MapPin, MessageSquare, Package, Search } from "lucide-react";
import CategoryDestinations from "@/components/CategoryDestinations";
import Button from "@/components/Button";
import PageHero from "@/components/PageHero";
import { formatPrice } from "@/data/company";
import { getPublishedDestinations, getPublishedPackages } from "@/lib/content";
import PackagesClient from "./PackagesClient";
import styles from "./Packages.module.css";
import { getPackageSelection } from "./package-search";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function selectDestination(params: Awaited<Props["searchParams"]>) {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  return getPackageSelection(await getPublishedDestinations(), first(params.category), first(params.destination));
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { destination } = await selectDestination(await searchParams);
  const copy = (await getSiteSettings()).home.editorial.packages;
  if (!destination) return { title: copy.seoTitle, description: copy.seoDescription };
  return {
    title: fillEditorial(copy.destinationTitle, { destination: destination.name }),
    description: destination.shortDescription,
  };
}

export default async function PackagesPage({ searchParams }: Props) {
  const copy = (await getSiteSettings()).home.editorial.packages;
  const { category, destination } = await selectDestination(await searchParams);

  if (destination) {
    const destinationPackages = (await getPublishedPackages()).filter((tour) => tour.destinationSlug === destination.slug);
    const lowestPrice = destinationPackages.length
      ? Math.min(...destinationPackages.map((tour) => tour.startingPrice))
      : undefined;

    return (
      <>
        <div className="container-page">
          <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
            <Link href={copy.linkTourPackages}>{copy.buttonTourPackages}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{destination.name}</span>
          </nav>
          <section className={styles.destinationHero} aria-labelledby="destination-title">
            <div className={styles.heroCopy}>
              <p className={styles.destinationLabel}>
                <MapPin size={17} aria-hidden="true" />
                {category === "international" ? copy.internationalLabel : destination.region}
              </p>
              <h1 id="destination-title">{fillEditorial(copy.destinationTitle, { destination: destination.name })}</h1>
              <p className={styles.heroDescription}>{destination.shortDescription}</p>
              <dl className={styles.heroFacts}>
                {destination.bestTime && (
                  <div>
                    <dt>{copy.labelBestTimeToVisit}</dt>
                    <dd>{destination.bestTime}</dd>
                  </div>
                )}
                {lowestPrice !== undefined && (
                  <div>
                    <dt>{copy.labelStartingPricePerPerson}</dt>
                    <dd>{formatPrice(lowestPrice)}</dd>
                  </div>
                )}
              </dl>
            </div>
            <div className={styles.heroPhoto}>
              <Image
                src={destination.image}
                alt=""
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 767px) 100vw, 46vw"
                className={styles.heroImage}
              />
            </div>
          </section>
        </div>

        <PackagesClient />

        <section className={styles.destinationGuide} aria-labelledby="destination-guide">
          <div className={`container-page ${styles.guideLayout}`}>
            <div>
              <h2 id="destination-guide">{fillEditorial(copy.destinationGuideTitle, { destination: destination.name })}</h2>
              <p>{destination.description}</p>
              <Button href={`/contact?destination=${destination.slug}#enquiry`} className="mt-5">
                <MessageSquare size={17} aria-hidden="true" />{copy.buttonGetACustomItinerary}
              </Button>
            </div>
            <div className={styles.guideHighlights}>
              <h3>{fillEditorial(copy.destinationHighlightsTitle, { destination: destination.name })}</h3>
              <ul>
                {destination.highlights.map((highlight) => (
                  <li key={highlight}>
                    <Check size={17} aria-hidden="true" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </>
    );
  }

  if (category) {
    return (
      <>
        <CategoryDestinations category={category} />
        <PackagesClient />
      </>
    );
  }

  return (
    <>
      <PageHero
        icon={Package}
        title={copy.heroTitle}
        description={copy.heroDescription}
        image={copy.heroImage}
      >
        <Button href={copy.linkFindAPackage} variant="accent"><Search size={17} aria-hidden="true" />{copy.buttonFindAPackage}</Button>
        <Button href={copy.linkBrowseDestinations} variant="outline"><Compass size={17} aria-hidden="true" />{copy.buttonBrowseDestinations}</Button>
      </PageHero>
      <PackagesClient />
    </>
  );
}
