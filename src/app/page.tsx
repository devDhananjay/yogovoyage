import Image from "next/image";
import { ArrowUpRight, Headset, MessageCircle } from "lucide-react";
import Button from "@/components/Button";
import CuratedExperiences from "@/components/CuratedExperiences";
import CustomizeTripCTA from "@/components/CustomizeTripCTA";
import TrustStats from "@/components/TrustStats";
import GetInspired from "@/components/GetInspired";
import HeroEnquiryForm from "@/components/HeroEnquiryForm";
import HomeEvents from "@/components/HomeEvents";
import HomeHero from "@/components/HomeHero";
import IconBadge from "@/components/IconBadge";
import NewsletterForm from "@/components/NewsletterForm";
import SeasonWhenToGo from "@/components/SeasonWhenToGo";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import TestimonialCard from "@/components/TestimonialCard";
import ThingsToDo from "@/components/ThingsToDo";
import TrendingPackages from "@/components/TrendingPackages";
import { getCurrentSeason } from "@/data/seasons";
import { buildWhatsappLink } from "@/lib/site-settings";
import { getSiteSettings } from "@/lib/site-settings.server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getSiteSettings();
  const { company, home } = settings;
  const copy = home.editorial.home;
  const show = (value: string) => value === "yes";
  const showFooterBanner = show(copy.showFooterBanner);
  const showNewsletter = show(copy.showNewsletter);

  return (
    <>
      <HomeHero hero={home.hero} promoSlides={home.promoSlides} companyName={company.name} />

      {show(copy.showCuratedExperiences) && <CuratedExperiences />}

      {show(copy.showTravelStories) && <GetInspired
        eyebrow={home.getInspired.eyebrow}
        title={home.getInspired.title}
        stories={home.getInspired.stories}
      />}

      {show(copy.showFeaturedPackages) && <TrendingPackages />}

      {show(copy.showEnquiryForm) && <section className="section-pad travel-surface">
        <div className="container-page grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
          <Reveal className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
              {home.enquiry.eyebrow}
            </p>
            <h2 className="mt-3 text-3xl leading-tight text-balance text-navy md:text-[2.75rem]">
              {home.enquiry.title}
            </h2>
            <p className="mt-4 text-muted">{home.enquiry.body}</p>
            <ul className="mt-6 space-y-2 text-sm text-foreground">
              {home.enquiry.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {bullet}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <HeroEnquiryForm />
          </Reveal>
        </div>
      </section>}

      {show(copy.showEvents) && <HomeEvents
        upcoming={home.upcomingEvents}
        previous={home.previousEvents}
      />}

      {show(copy.showThingsToDo) && <ThingsToDo
        eyebrow={home.thingsToDo.eyebrow}
        title={home.thingsToDo.title}
        items={home.thingsToDo.items}
      />}

      {show(copy.showSeasonalTrips) && <SeasonWhenToGo initialSeason={getCurrentSeason()} />}
      {show(copy.showTrustStats) && home.trustStats.length > 0 && <TrustStats stats={home.trustStats} />}
      {show(copy.showCustomTripBanner) && <CustomizeTripCTA
        {...home.customizeCta}
        buttonLabel={copy.customTripButton}
        buttonHref={copy.customTripLink}
        whatsappLabel={copy.whatsappBriefButton}
        whatsappHref={buildWhatsappLink(company.whatsapp, undefined, company.name)}
      />}

      {show(copy.showWhyChooseUs) && <section className="section-pad bg-brand-soft">
        <div className="container-page">
          <SectionHeading
            eyebrow={home.whyChooseUs.eyebrow}
            title={home.whyChooseUs.title}
            description={home.whyChooseUs.description}
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {home.whyChooseUs.items.map((item, index) => (
              <Reveal key={item.title} as="article" delay={index * 70}>
                <div className="travel-panel h-full p-5">
                  <div className="travel-icon mb-4">
                    <IconBadge name={item.icon} />
                  </div>
                  <h3 className="text-lg font-bold text-[#09163a]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>}

      {show(copy.showServices) && <section className="section-pad">
        <div className="container-page">
          <SectionHeading
            eyebrow={home.services.eyebrow}
            title={home.services.title}
            description={home.services.description}
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {home.services.items.map((service, index) => (
              <Reveal key={service.id} as="article" delay={index * 60}>
                <div className="travel-panel h-full p-5">
                  <div className="travel-icon mb-4">
                    <IconBadge name={service.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[#09163a]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {service.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button href={copy.linkExploreTravelServices}>
              {copy.buttonExploreTravelServices}<ArrowUpRight size={17} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>}

      {show(copy.showTestimonials) && <section className="section-pad bg-[#f7f8fb]">
        <div className="container-page">
          <SectionHeading
            eyebrow={home.testimonials.eyebrow}
            title={home.testimonials.title}
            description={home.testimonials.description}
          />
          <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
            {home.testimonials.items.map((t, index) => (
              <div
                key={t.id}
                className="w-[85%] shrink-0 sm:w-[60%] md:w-auto"
              >
                <TestimonialCard testimonial={t} delay={index * 80} />
              </div>
            ))}
          </div>
        </div>
      </section>}

      {(showFooterBanner || showNewsletter) && <div className="travel-surface py-8 sm:py-12">
        <div className={`container-page travel-panel grid overflow-hidden ${showFooterBanner && showNewsletter ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
          {showFooterBanner && <section aria-labelledby="plan-a-trip" className="relative isolate flex items-center bg-navy p-5 text-white sm:p-8">
            <Image
              src={home.bottomCta.image}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1023px) 100vw, 650px"
            />
            <div className="absolute inset-0 bg-linear-to-r from-navy/95 to-navy/70" />
            <div className="relative">
              <h2 id="plan-a-trip" className="text-2xl sm:text-3xl">
                {home.bottomCta.title}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
                {home.bottomCta.body}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button href={copy.linkTalkToATravelExpert} variant="accent">
                  <Headset size={17} aria-hidden="true" />{copy.buttonTalkToATravelExpert}
                </Button>
                <Button
                  href={buildWhatsappLink(
                    company.whatsapp,
                    `Hi! I want to plan my next trip with ${company.name}.`,
                    company.name,
                  )}
                  variant="outline"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-white/40 bg-white/10 text-white hover:bg-white hover:text-foreground"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {copy.buttonWhatsappUs}
                </Button>
              </div>
            </div>
          </section>}

          {showNewsletter && <section aria-labelledby="newsletter" className="p-5 sm:p-8 sm:pb-11">
            <h2 id="newsletter" className="text-2xl text-navy sm:text-3xl">
              {home.newsletter.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              {home.newsletter.body}
            </p>
            <div className="mt-4">
              <NewsletterForm />
            </div>
          </section>}
        </div>
      </div>}
    </>
  );
}
