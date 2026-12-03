import { getSiteSettings } from "@/lib/site-settings.server";
import type { Metadata } from "next";
import { CheckCircle2, FileCheck2, Globe, MessageSquare } from "lucide-react";
import IconBadge from "@/components/IconBadge";
import Button from "@/components/Button";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";

export async function generateMetadata(): Promise<Metadata> {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.visa;
  return { title: copy.seoTitle, description: copy.seoDescription.replaceAll("{brand}", company.name) };
}

export default async function VisaPage() {
  const { home } = await getSiteSettings();
  const copy = home.editorial.visa;
  return (
    <>
      <PageHero
        icon={FileCheck2}
        title={copy.heroTitle}
        description={copy.heroDescription}
        image={copy.heroImage}
      >
        <Button href={copy.linkRequestVisaAssistance} variant="accent"><MessageSquare size={17} aria-hidden="true" />{copy.buttonRequestVisaAssistance}</Button>
      </PageHero>

      <section className="section-pad travel-surface">
        <div className="container-page">
          <SectionHeading
            eyebrow={copy.sectionSimpleVisaSupportWithEyebrow}
            title={copy.sectionSimpleVisaSupportWithTitle}
            description={copy.sectionSimpleVisaSupportWithDescription}
          />
          <div className="grid gap-5 md:grid-cols-3">
            {home.lists.visaSteps.filter(({ title }) => title).map((step, index) => {
              return (
                <article
                  key={index}
                  className="travel-panel p-6"
                >
                  <div className="travel-icon mb-4">
                    <IconBadge name={step.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl text-navy">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div className="travel-panel p-5 sm:p-7">
            <SectionHeading
              eyebrow={copy.sectionWhereWeAssistEyebrow}
              title={copy.sectionWhereWeAssistTitle}
              description={copy.sectionWhereWeAssistDescription}
              align="left"
              className="mb-5"
            />
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {home.lists.visaDestinations.map(({ title: item }, index) => (
                <li
                  key={index}
                  className="flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-3 text-sm font-medium text-navy"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="travel-panel p-5 sm:p-7">
            <SectionHeading
              eyebrow={copy.sectionTypicalChecklistEyebrow}
              title={copy.sectionTypicalChecklistTitle}
              description={copy.sectionTypicalChecklistDescription}
              align="left"
              className="mb-5"
            />
            <ul className="list-disc space-y-3 pl-5 marker:text-accent-dark">
              {home.lists.visaDocuments.map(({ title: item }, index) => (
                <li
                  key={index}
                  className="leading-relaxed text-muted"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page travel-banner px-6 py-12 text-center md:px-12">
          <h2 className="text-3xl md:text-4xl">
            {copy.headingNeedVisaHelpForYour}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-200">
            {copy.textShareYourDestinationAndTravel}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href={copy.linkRequestVisaAssistance} variant="accent"><MessageSquare size={17} aria-hidden="true" />{copy.buttonRequestVisaAssistance}</Button>
            <Button href={copy.linkBrowseInternationalTrips} variant="outline">
              <Globe size={17} aria-hidden="true" />{copy.buttonBrowseInternationalTrips}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
