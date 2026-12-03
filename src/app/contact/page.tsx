import type { Metadata } from "next";
import { Suspense } from "react";
import { ExternalLink, Headset, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import Button from "@/components/Button";
import ContactForm from "@/components/ContactForm";
import PageHero from "@/components/PageHero";
import { buildWhatsappLink } from "@/lib/site-settings";
import { getSiteSettings } from "@/lib/site-settings.server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.contact;
  return { title: copy.seoTitle, description: copy.seoDescription.replaceAll("{brand}", company.name) };
}

export default async function ContactPage() {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.contact;
  const mapQuery = encodeURIComponent(company.address);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&z=16&output=embed`;

  return (
    <>
      <PageHero
        icon={Headset}
        title={copy.heroTitle}
        description={copy.heroDescription}
        image={copy.heroImage}
      >
        <Button href={copy.linkSendATripEnquiry} variant="accent"><Send size={17} aria-hidden="true" />{copy.buttonSendATripEnquiry}</Button>
      </PageHero>

      <section className="travel-surface py-6 sm:py-10 lg:py-14">
        <div className="container-page grid min-w-0 items-start gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
          <div id="enquiry" className="min-w-0 scroll-mt-[calc(var(--site-header-height)+1rem)]">
            <Suspense fallback={<div className="travel-panel p-6 text-muted">{copy.labelLoadingContactForm}</div>}>
              <ContactForm />
            </Suspense>
          </div>
          <div className="space-y-5">
            <div className="travel-panel p-6 md:p-8">
              <h2 className="text-2xl text-navy">{copy.headingGetInTouch}</h2>
              <ul className="mt-5 space-y-4 text-base">
                <li className="flex gap-3">
                  <span className="travel-icon"><Phone className="h-5 w-5" aria-hidden="true" /></span>
                  <div>
                    <p className="font-semibold text-foreground">{copy.textPhone}</p>
                    <a
                      href={`tel:${company.phoneRaw}`}
                      className="text-muted hover:text-brand"
                    >
                      {company.phone}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="travel-icon"><Mail className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{copy.textEmail}</p>
                    <a
                      href={`mailto:${company.email}`}
                      className="break-words text-muted hover:text-brand"
                    >
                      {company.email}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="travel-icon"><MapPin className="h-5 w-5" aria-hidden="true" /></span>
                  <div>
                    <p className="font-semibold text-foreground">{copy.textAddress}</p>
                    <address className="text-muted not-italic leading-relaxed">{company.address}</address>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"
                    >
                      {copy.buttonOpenInGoogleMaps}{" "} <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </div>
                </li>
              </ul>
              <p className="mt-5 text-sm text-muted">{company.workingHours}</p>
              <Button
                href={buildWhatsappLink(
                  company.whatsapp,
                  undefined,
                  company.name,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-full"
                variant="accent"
              >
                <MessageCircle className="h-4 w-4" />
                {copy.buttonWhatsappEnquiry}
              </Button>
            </div>

            <div className="travel-panel overflow-hidden">
              <iframe
                title={`${company.name} office location map`}
                src={mapEmbedUrl}
                className="block h-72 w-full"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
