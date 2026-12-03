import { getSiteSettings } from "@/lib/site-settings.server";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, CalendarDays, Compass, Headset, Info } from "lucide-react";
import Button from "@/components/Button";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import IconBadge from "@/components/IconBadge";

export async function generateMetadata(): Promise<Metadata> {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.about;
  return { title: copy.seoTitle, description: copy.seoDescription.replaceAll("{brand}", company.name) };
}

export default async function AboutPage() {
  const { home } = await getSiteSettings();
  const copy = home.editorial.about;
  return (
    <>
      <PageHero
        icon={Info}
        title={copy.heroTitle}
        description={copy.heroDescription}
        image={copy.heroImage}
      >
        <Button href={copy.linkExploreDestinations} variant="accent"><Compass size={17} aria-hidden="true" />{copy.buttonExploreDestinations}</Button>
      </PageHero>

      <section className="section-pad travel-surface">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div className="relative h-[clamp(15rem,38vw,27.5rem)] overflow-hidden rounded-3xl bg-navy shadow-lg shadow-navy/12">
            <Image
              src={copy.sectionImage}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-brand">
              {copy.textOurShortStory}
            </p>
            <h2 className="text-3xl md:text-4xl">
              {copy.headingTravelThoughtfullyPlanned}
            </h2>
            <p className="mt-4 leading-relaxed text-muted">
              {copy.textYogoVoyageBeganAsA}
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              {copy.textTodayOurDestinationSpecialistsCombine}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={copy.linkBrowsePackages}>{copy.buttonBrowsePackages}<ArrowUpRight size={16} aria-hidden="true" /></Button>
              <Button href={copy.linkSpeakToAnExpert} variant="outline">
                <Headset size={17} aria-hidden="true" />{copy.buttonSpeakToAnExpert}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface">
        <div className="container-page">
          <SectionHeading
            title={copy.sectionWhatDrivesUsTitle}
            description={copy.sectionWhatDrivesUsDescription}
          />
          <div className="grid gap-5 md:grid-cols-3">
            {home.lists.aboutValues.filter(({ title }) => title).map((item, index) => (
              <article
                key={index}
                className="travel-panel p-6"
              >
                <h3 className="text-xl">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page">
          <SectionHeading title={copy.sectionWhyTravellersTrustUsTitle} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {home.whyChooseUs.items.map((item) => (
              <article
                key={item.title}
                className="travel-panel p-5"
              >
                <div className="travel-icon mb-3">
                  <IconBadge name={item.icon} />
                </div>
                <h3 className="text-lg">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.description}</p>
              </article>
            ))}
          </div>
          <div className="travel-banner mt-10 p-6 text-center md:p-8">
            <p className="text-lg text-slate-100">
              {copy.bannerLine}
            </p>
            <Button href={copy.linkStartPlanningToday} className="mt-5" variant="accent">
              <CalendarDays size={17} aria-hidden="true" />{copy.buttonStartPlanningToday}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
