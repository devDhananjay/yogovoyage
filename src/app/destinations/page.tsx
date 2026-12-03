import { getSiteSettings } from "@/lib/site-settings.server";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Compass, Globe, MapPin, MessageSquare } from "lucide-react";
import Button from "@/components/Button";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import { getPublishedDestinations } from "@/lib/content";
import { formatPrice } from "@/data/company";

export async function generateMetadata(): Promise<Metadata> {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.destinations;
  return { title: copy.seoTitle, description: copy.seoDescription.replaceAll("{brand}", company.name) };
}

export default async function DestinationsPage() {
  const copy = (await getSiteSettings()).home.editorial.destinations;
  const destinations = await getPublishedDestinations();
  return (
    <>
      <PageHero
        icon={Compass}
        title={copy.heroTitle}
        description={copy.heroDescription}
        image={copy.heroImage}
      >
        <Button href={copy.linkExploreIndia} variant="accent"><MapPin size={17} aria-hidden="true" />{copy.buttonExploreIndia}</Button>
        <Button href={copy.linkExploreInternationalTrips} variant="outline"><Globe size={17} aria-hidden="true" />{copy.buttonExploreInternationalTrips}</Button>
      </PageHero>

      <section className="section-pad travel-surface">
        <div className="container-page">
          <SectionHeading
            title={copy.sectionWhereWillYouGoTitle}
            description={copy.sectionWhereWillYouGoDescription}
          />
          <nav aria-label="Jump to a destination" className="mb-8 flex flex-wrap justify-center gap-2 sm:mb-12">
            {destinations.map(({ name, slug }) => (
              <Link key={slug} href={`#${slug}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-brand-dark hover:border-brand hover:bg-brand-soft focus-visible:outline-brand">
                <MapPin size={15} className="shrink-0" aria-hidden="true" />
                {name}
              </Link>
            ))}
          </nav>
          <div className="space-y-10">
            {destinations.map((destination, index) => (
              <article
                key={destination.id}
                id={destination.slug}
                className="travel-panel scroll-mt-[calc(var(--site-header-height)+1rem)] overflow-hidden"
              >
                <div
                  className={`grid lg:grid-cols-2 ${index % 2 === 1 ? "lg:[&>div:first-child]:order-2" : ""}`}
                >
                  <div className="relative min-h-52 bg-navy sm:min-h-72">
                    <Image
                      src={destination.image}
                      alt={destination.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>
                  <div className="p-6 md:p-8">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand">
                      {destination.region}
                    </p>
                    <h2 className="mt-2 text-3xl text-navy">{destination.name}</h2>
                    <p className="mt-3 leading-relaxed text-muted">
                      {destination.description}
                    </p>
                    <p className="mt-4 text-sm text-muted">
                      <span className="font-semibold text-foreground">
                        {copy.labelBestTime}
                      </span>{" "}
                      {destination.bestTime}
                    </p>
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {destination.highlights.map((item) => (
                        <li
                          key={item}
                          className="rounded-xl bg-surface px-3 py-2 text-sm text-stone-700"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted">
                          {copy.textPackagesFrom}
                        </p>
                        <p className="text-2xl font-semibold text-brand">
                          {formatPrice(destination.startingPrice)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          href={`/packages?destination=${destination.slug}`}
                        >
                          {copy.buttonViewPackages}<ArrowUpRight size={16} aria-hidden="true" />
                        </Button>
                        <Button href={`/contact?destination=${destination.slug}#enquiry`} variant="outline">
                          <MessageSquare size={16} aria-hidden="true" />{copy.buttonEnquire}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
