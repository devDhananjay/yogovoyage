import type { Metadata } from "next";
import { CheckCircle2, FileText, Globe2, Shield } from "lucide-react";
import Button from "@/components/Button";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Visa Assistance",
  description:
    "Get tourist visa guidance for Dubai, Bali, Thailand, Singapore, Maldives and more with Yogo Voyage.",
};

const supported = [
  "Dubai / UAE",
  "Bali / Indonesia",
  "Thailand",
  "Singapore",
  "Maldives",
  "Schengen (guidance)",
];

const checklist = [
  "Valid passport with adequate blank pages",
  "Recent passport-size photographs",
  "Confirmed flight & hotel bookings (as required)",
  "Bank statements / financial proof where needed",
  "Cover letter and travel itinerary",
  "Additional documents by destination (we guide you)",
];

const steps = [
  {
    icon: Globe2,
    title: "Share your trip",
    text: "Tell us destination, travel dates and passport details.",
  },
  {
    icon: FileText,
    title: "Document checklist",
    text: "We share a clear list tailored to your destination and visa type.",
  },
  {
    icon: Shield,
    title: "Application support",
    text: "Form filling guidance, appointment tips and status follow-ups.",
  },
];

export default function VisaPage() {
  return (
    <>
      <PageHero
        title="Visa Assistance"
        description="Clear guidance for tourist visas — so your international holiday starts with confidence, not paperwork stress."
        image="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1600&q=80"
      />

      <section className="section-pad">
        <div className="container-page">
          <SectionHeading
            eyebrow="How it works"
            title="Simple visa support with your holiday"
            description="We help travellers complete tourist visa requirements for popular short-haul destinations, alongside package planning."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.title}
                  className="rounded-2xl border border-border bg-white p-6"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-xl text-foreground">{step.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {step.text}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Destinations"
              title="Where we assist"
              description="Tourist visa guidance for popular holidays from India."
            />
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {supported.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading
              eyebrow="Documents"
              title="Typical checklist"
              description="Exact requirements vary by embassy — we confirm the latest list for your trip."
            />
            <ul className="mt-2 space-y-3">
              {checklist.map((item) => (
                <li
                  key={item}
                  className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-muted"
                >
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page rounded-3xl border border-border bg-brand-soft px-6 py-12 text-center md:px-12">
          <h2 className="text-3xl text-foreground md:text-4xl">
            Need visa help for your next trip?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted">
            Share your destination and travel month — our team will guide you on
            timelines, documents and the right package options.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href="/contact?intent=visa">Request Visa Assistance</Button>
            <Button href="/packages?category=international" variant="outline">
              Browse International Trips
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
