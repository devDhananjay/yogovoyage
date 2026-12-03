import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import type { HomeStory } from "@/lib/site-settings";

export default function GetInspired({
  eyebrow,
  title,
  stories,
}: {
  eyebrow: string;
  title: string;
  stories: HomeStory[];
}) {
  const featured =
    stories.find((s) => s.featured) || stories[0] || null;
  const rest = stories.filter((s) => s.id !== featured?.id);

  if (!featured) return null;

  return (
    <section className="section-pad bg-white">
      <div className="container-page">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-brand">
              {eyebrow}
            </p>
            <h2 className="mt-2 text-3xl leading-tight text-navy md:text-[2.75rem]">
              {title}
            </h2>
          </div>
          <Link
            href="/destinations"
            className="inline-flex min-h-11 items-center rounded-xl border border-border bg-white px-4 text-sm font-semibold text-brand transition-colors hover:border-brand hover:bg-brand-soft"
          >
            Browse Destinations
          </Link>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <Reveal>
            <Link
              href={featured.href}
              className="group relative block min-h-[360px] overflow-hidden rounded-3xl bg-navy shadow-lg shadow-navy/10 lg:h-full"
            >
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                className="img-zoom object-cover"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <span className="rounded-full border border-white/40 bg-navy/65 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                  {featured.tag}
                </span>
                <h3 className="mt-3 max-w-md text-2xl font-bold text-white md:text-3xl">
                  {featured.title}
                </h3>
              </div>
            </Link>
          </Reveal>

          <div className="grid gap-5">
            {rest.map((item, index) => (
              <Reveal key={item.id} delay={80 + index * 70}>
                <Link
                  href={item.href}
                  className="group grid min-h-[120px] overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-brand/40 hover:bg-brand-soft sm:grid-cols-[140px_1fr]"
                >
                  <div className="relative min-h-[120px]">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className="img-zoom object-cover"
                      sizes="(max-width: 639px) 100vw, 140px"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-brand">
                      {item.tag}
                    </span>
                    <h3 className="mt-1 text-lg font-semibold text-foreground transition group-hover:text-brand">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
