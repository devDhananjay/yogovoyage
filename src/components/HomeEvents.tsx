"use client";

import { useSiteSettings } from "./SiteSettingsProvider";
import { fillEditorial } from "@/lib/site-editorial";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import type { HomeEvent } from "@/lib/site-settings";
import { cn } from "@/lib/utils";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

function formatEventDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function HomeEvents({
  upcoming,
  previous,
}: {
  upcoming: HomeEvent[];
  previous: HomeEvent[];
}) {
  const copy = useSiteSettings().home.editorial.events;
  const [tab, setTab] = useState<"upcoming" | "previous">(
    upcoming.length ? "upcoming" : "previous",
  );
  const list = tab === "upcoming" ? upcoming : previous;

  if (!upcoming.length && !previous.length) return null;

  return (
    <section className="section-pad">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={copy.sectionEventsGroupDeparturesEyebrow}
            title={copy.sectionEventsGroupDeparturesTitle}
            description={copy.sectionEventsGroupDeparturesDescription}
          />
        </Reveal>

        <div className="mb-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter travel events">
          <button
            type="button"
            aria-pressed={tab === "upcoming"}
            onClick={() => setTab("upcoming")}
            className={cn(
              "min-h-11 rounded-full px-5 py-2 text-sm font-semibold transition-colors",
              tab === "upcoming"
                ? "bg-navy text-white"
                : "border border-border bg-white text-stone-700 hover:border-brand hover:text-brand",
            )}
          >
            {copy.upcomingTab}
            {upcoming.length ? (
              <span className="ml-2 text-xs opacity-80">({upcoming.length})</span>
            ) : null}
          </button>
          <button
            type="button"
            aria-pressed={tab === "previous"}
            onClick={() => setTab("previous")}
            className={cn(
              "min-h-11 rounded-full px-5 py-2 text-sm font-semibold transition-colors",
              tab === "previous"
                ? "bg-navy text-white"
                : "border border-border bg-white text-stone-700 hover:border-brand hover:text-brand",
            )}
          >
            {copy.previousTab}
            {previous.length ? (
              <span className="ml-2 text-xs opacity-80">({previous.length})</span>
            ) : null}
          </button>
        </div>

        {list.length === 0 ? (
          <p className="rounded-2xl border border-border bg-surface p-8 text-center text-muted">
            {fillEditorial(copy.emptyMessage, { period: tab })}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((event, index) => (
              <Reveal key={event.id} delay={index * 60} as="article">
                <Link
                  href={event.href || "/contact"}
                  className="group travel-panel flex h-full flex-col overflow-hidden focus-visible:outline-brand"
                >
                  <div className="relative h-44 overflow-hidden">
                    <Image
                      src={event.image}
                      alt=""
                      fill
                      className="img-zoom object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <span
                      className={cn(
                        "absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide",
                        tab === "upcoming"
                          ? "bg-accent-soft text-navy"
                          : "bg-white/95 text-stone-700",
                      )}
                    >
                      {tab === "upcoming" ? "Upcoming" : "Past"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-xl text-foreground">{event.title}</h3>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-brand" />
                        {formatEventDate(event.date)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-brand" />
                        {event.location}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                      {event.description}
                    </p>
                    <span className="mt-auto pt-4 text-sm font-semibold text-brand group-hover:underline">
                      {tab === "upcoming" ? "View details" : "See highlights"}
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
