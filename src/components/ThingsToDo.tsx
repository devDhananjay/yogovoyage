import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import type { HomeExperience } from "@/lib/site-settings";

export default function ThingsToDo({
  eyebrow,
  title,
  items,
}: {
  eyebrow: string;
  title: string;
  items: HomeExperience[];
}) {
  return (
    <section className="section-pad travel-surface">
      <div className="container-page">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
              {eyebrow}
            </p>
            <h2 className="mt-2 text-3xl text-navy md:text-4xl">
              {title}
            </h2>
          </div>
          <Link
            href="/packages"
            className="inline-flex min-h-11 items-center rounded-xl border border-border bg-white px-4 text-sm font-semibold text-brand transition-colors hover:border-brand hover:bg-brand-soft"
          >
            Browse All Trips
          </Link>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={item.id} delay={index * 100}>
              <Link
                href={item.href}
                className="group relative block min-h-[16rem] overflow-hidden rounded-2xl bg-navy shadow-lg shadow-navy/15 focus-visible:outline-accent md:min-h-[22rem]"
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  className="img-zoom object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-navy/95 via-navy/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 grid justify-items-start gap-2 p-5 sm:p-6">
                  <span className="rounded-full border border-white/40 bg-navy/65 px-3 py-1 text-xs font-semibold tracking-wide text-accent-soft">
                    {item.tag}
                  </span>
                  <h3 className="max-w-xs text-2xl leading-tight text-white md:text-3xl">
                    {item.title}
                  </h3>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
