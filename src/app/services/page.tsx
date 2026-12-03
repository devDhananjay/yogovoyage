import { getSiteSettings } from "@/lib/site-settings.server";
import type { Metadata } from "next";
import { ArrowUpRight, Briefcase, CalendarDays, MessagesSquare } from "lucide-react";
import Button from "@/components/Button";
import IconBadge from "@/components/IconBadge";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";

export async function generateMetadata(): Promise<Metadata> {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.services;
  return { title: copy.seoTitle, description: copy.seoDescription.replaceAll("{brand}", company.name) };
}

export default async function ServicesPage() {
  const { home } = await getSiteSettings();
  const copy = home.editorial.services;
  return (
    <>
      <PageHero
        icon={Briefcase}
        title={copy.heroTitle}
        description={copy.heroDescription}
        image={copy.heroImage}
      >
        <Button href={copy.linkPlanACustomTrip} variant="accent"><CalendarDays size={17} aria-hidden="true" />{copy.buttonPlanACustomTrip}</Button>
      </PageHero>

      <section className="section-pad travel-surface">
        <div className="container-page">
          <SectionHeading
            title={copy.sectionEverythingYouNeedForTitle}
            description={copy.sectionEverythingYouNeedForDescription}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {home.services.items.map((service) => {
              const link = home.lists.serviceButtons.find(({ target, href, label }) => target === service.id && href && label);
              return (
                <article
                  key={service.id}
                  className="travel-panel flex h-full flex-col p-5 sm:p-6"
                >
                  <div className="travel-icon mb-4">
                    <IconBadge name={service.icon} />
                  </div>
                  <h3 className="text-xl text-navy">{service.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">
                    {service.description}
                  </p>
                  {link ? (
                    <div className="mt-auto pt-4">
                      <Button href={link.href} variant="outline">{link.label}<ArrowUpRight size={16} aria-hidden="true" /></Button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          <div className="travel-banner mt-12 px-6 py-10 text-center md:px-10">
            <h2 className="text-3xl">{copy.headingNeedACustomTravelPlan}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-200">
              {copy.textTellUsYourDestinationDates}
            </p>
            <Button href={copy.linkRequestACustomQuote} className="mt-6" variant="accent" size="lg">
              <MessagesSquare size={17} aria-hidden="true" />{copy.buttonRequestACustomQuote}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
