"use client";

import { useState } from "react";
import { ArrowUpRight, Compass } from "lucide-react";
import PackageCard from "@/components/PackageCard";
import SectionHeading from "@/components/SectionHeading";
import Button from "@/components/Button";
import { useCatalog, useSiteSettings } from "./SiteSettingsProvider";
import type { PackageCategory } from "@/types";
import { categoryIcons } from "@/lib/travel-icons";

export default function TrendingPackages() {
  const copy = useSiteSettings().home.editorial.trending;
  const { packages } = useCatalog();
  const tabs = [
    { id: "international", label: copy.internationalTab, Icon: categoryIcons.international },
    { id: "domestic", label: copy.domesticTab, Icon: categoryIcons.domestic },
    { id: "all", label: copy.allTab, Icon: Compass },
  ] as const;
  const [active, setActive] = useState<PackageCategory | "all">(
    "international",
  );

  const list =
    active === "all"
      ? [
          ...packages.filter((p) => p.featured && p.category === "international"),
          ...packages.filter((p) => p.featured && p.category === "domestic"),
        ].slice(0, 6)
      : packages.filter((p) => p.category === active).slice(0, 6);

  return (
    <section className="section-pad border-y border-border bg-linear-to-b from-surface to-white">
      <div className="container-page">
        <SectionHeading
          eyebrow={copy.sectionHandpickedHolidaysForEveryEyebrow}
          title={copy.sectionHandpickedHolidaysForEveryTitle}
          description={copy.sectionHandpickedHolidaysForEveryDescription}
        />

        <div className="mb-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter featured packages">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={active === id}
              onClick={() => setActive(id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                active === id
                  ? "border-navy bg-navy text-white shadow-md"
                  : "border-border bg-white text-foreground hover:border-brand hover:text-brand"
              }`}
            >
              <Icon size={16} aria-hidden="true" />{label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((tour, index) => (
            <PackageCard key={tour.id} tour={tour} delay={index * 70} />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button
            href={
              active === "all"
                ? "/packages"
                : active === "international"
                  ? "/international-tours"
                  : "/domestic-tours"
            }
            size="lg"
          >
            {active === "all"
              ? copy.allButton
              : active === "international"
                ? copy.internationalButton
                : copy.domesticButton}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
