import { getSiteSettings } from "@/lib/site-settings.server";
import type { Metadata } from "next";
import { ClipboardList, FileCheck2, LockKeyhole, Mail, Share2, Shield, SlidersHorizontal } from "lucide-react";
import PageHero from "@/components/PageHero";
import { fillEditorial } from "@/lib/site-editorial";

export async function generateMetadata(): Promise<Metadata> {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.privacy;
  return { title: copy.seoTitle, description: copy.seoDescription.replaceAll("{brand}", company.name) };
}

export default async function PrivacyPolicyPage() {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.privacy;
  const [choicesBefore, ...choicesAfter] = copy.choicesText.split("{email}");
  return (
    <>
      <PageHero
        icon={Shield}
        title={copy.heroTitle}
        description={copy.heroDescription}
        image={copy.heroImage}
      />
      <section className="travel-surface py-8 md:py-14">
        <div className="container-page travel-panel max-w-3xl space-y-6 px-5 py-7 leading-relaxed text-muted sm:p-10 [&>div]:border-t [&>div]:border-border [&>div]:pt-6">
          <p>
            {fillEditorial(copy.introduction, { brand: company.name })}
          </p>
          <div>
            <h2 className="policy-heading"><ClipboardList aria-hidden="true" />{copy.headingInformationWeCollect}</h2>
            <p>
              {copy.textWeMayCollectYourName}
            </p>
          </div>
          <div>
            <h2 className="policy-heading"><FileCheck2 aria-hidden="true" />{copy.headingHowWeUseInformation}</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>{copy.itemToRespondToEnquiriesAnd}</li>
              <li>{copy.itemToProcessBookingsAndCoordinate}</li>
              <li>{copy.itemToSendTripUpdatesAnd}</li>
              <li>{copy.itemToImproveOurWebsiteAnd}</li>
            </ul>
          </div>
          <div>
            <h2 className="policy-heading"><Share2 aria-hidden="true" />{copy.headingSharingOfData}</h2>
            <p>
              {copy.textWeShareNecessaryDetailsOnly}
            </p>
          </div>
          <div>
            <h2 className="policy-heading"><LockKeyhole aria-hidden="true" />{copy.headingDataSecurity}</h2>
            <p>
              {copy.textWeTakeReasonableAdministrativeAnd}
            </p>
          </div>
          <div>
            <h2 className="policy-heading"><SlidersHorizontal aria-hidden="true" />{copy.headingYourChoices}</h2>
            <p>
              {choicesBefore}
              {choicesAfter.length > 0 && (
                <>
                  <a className="text-brand underline" href={`mailto:${company.email}`}>{company.email}</a>
                  {choicesAfter.join(company.email)}
                </>
              )}
            </p>
          </div>
          <div>
            <h2 className="policy-heading"><Mail aria-hidden="true" />{copy.headingContact}</h2>
            <p>
              {fillEditorial(copy.contactText, { email: company.email, phone: company.phone, address: company.address })}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
