import { getSiteSettings } from "@/lib/site-settings.server";
import type { Metadata } from "next";
import { CalendarClock, ClipboardCheck, CreditCard, FileText, Images, Mail, Scale, ScrollText } from "lucide-react";
import PageHero from "@/components/PageHero";
import { fillEditorial } from "@/lib/site-editorial";

export async function generateMetadata(): Promise<Metadata> {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.terms;
  return { title: copy.seoTitle, description: copy.seoDescription.replaceAll("{brand}", company.name) };
}

export default async function TermsPage() {
  const { company, home } = await getSiteSettings();
  const copy = home.editorial.terms;
  return (
    <>
      <PageHero
        icon={ScrollText}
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
            <h2 className="policy-heading"><FileText aria-hidden="true" />{copy.headingQuotationsBookings}</h2>
            <p>
              {copy.textPackagePricesDisplayedOnThe}
            </p>
          </div>
          <div id="payments" className="scroll-mt-20">
            <h2 className="policy-heading"><CreditCard aria-hidden="true" />{copy.headingPayments}</h2>
            <p>
              {copy.textPaymentSchedulesAcceptedModesAnd}
            </p>
          </div>
          <div id="cancellations" className="scroll-mt-20">
            <h2 className="policy-heading"><CalendarClock aria-hidden="true" />{copy.headingCancellationsChanges}</h2>
            <p>
              {copy.textCancellationAndReschedulingPoliciesDepend}
            </p>
          </div>
          <div>
            <h2 className="policy-heading"><ClipboardCheck aria-hidden="true" />{copy.headingTravellerResponsibilities}</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>{copy.itemEnsureValidIdPassportVisa}</li>
              <li>{copy.itemReviewItineraryDetailsBeforeTravel}</li>
              <li>{copy.itemFollowLocalLawsAndHotel}</li>
              <li>{copy.itemPurchaseTravelInsuranceWhereRecommended}</li>
            </ul>
          </div>
          <div>
            <h2 className="policy-heading"><Scale aria-hidden="true" />{copy.headingLiability}</h2>
            <p>
              {copy.textWhileWeCarefullySelectPartners}
            </p>
          </div>
          <div>
            <h2 className="policy-heading"><Images aria-hidden="true" />{copy.headingWebsiteContent}</h2>
            <p>
              {copy.textImagesAndDescriptionsAreFor}
            </p>
          </div>
          <div>
            <h2 className="policy-heading"><Mail aria-hidden="true" />{copy.headingContact}</h2>
            <p>
              {fillEditorial(copy.contactText, { email: company.email, phone: company.phone })}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
