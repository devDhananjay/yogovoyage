"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Building2, Compass, Globe, Mail, MapPin, Phone } from "lucide-react";
import { getDestinationCategory } from "@/app/packages/package-search";
import { useCatalog, useSiteSettings } from "./SiteSettingsProvider";
import VisitorCount from "./VisitorCount";
import { fillEditorial } from "@/lib/site-editorial";

function SocialIcon({
  href,
  label,
  path,
}: {
  href: string;
  label: string;
  path: string;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 text-white transition-colors hover:border-accent hover:text-accent focus-visible:outline-accent"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
        <path d={path} />
      </svg>
    </a>
  );
}

export default function Footer() {
  const { company, home } = useSiteSettings();
  const copy = home.editorial.footer;
  const pathname = usePathname();
  const { destinations } = useCatalog();
  if (pathname?.startsWith("/admin")) return null;

  const groups = [
    {
      title: copy.internationalTitle,
      Icon: Globe,
      links: destinations.filter((item) => getDestinationCategory(item) === "international").map(({ name, slug }) => ({
        label: name,
        href: `/packages?category=international&destination=${slug}`,
      })),
      browseHref: "/international-tours",
      twoColumns: true,
    },
    {
      title: copy.domesticTitle,
      Icon: MapPin,
      links: destinations.filter((item) => getDestinationCategory(item) === "domestic").map(({ name, slug }) => ({
        label: name,
        href: `/packages?category=domestic&destination=${slug}`,
      })),
      browseHref: "/domestic-tours",
    },
    { title: copy.themesTitle, Icon: Compass, links: home.lists.footerThemes.filter(({ href, label }) => href && label) },
    { title: copy.companyTitle, Icon: Building2, links: home.lists.footerCompany.filter(({ href, label }) => href && label) },
  ];

  return (
    <footer className="border-t border-accent/25 bg-[radial-gradient(ellipse_at_top_left,#1c365f,transparent_60%)] bg-navy text-slate-200">
      <div className="container-page grid gap-7 py-8 lg:py-11">
        <div className="grid items-start gap-5 border-b border-white/15 pb-6 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <Link href="/" className="inline-flex min-w-0 items-center gap-3 rounded-lg text-lg font-semibold text-white focus-visible:outline-accent">
            <Image
              src={company.logoMark}
              alt=""
              width={44}
              height={44}
              loading="eager"
              className="h-11 w-11 shrink-0 rounded-full bg-white object-contain"
            />
            <span>{company.name}</span>
          </Link>
          <ul className="flex min-w-0 flex-wrap gap-x-5 gap-y-2 text-sm sm:justify-center">
            <li className="flex min-w-0 items-baseline gap-2">
              <MapPin className="relative top-0.5 h-4 w-4 shrink-0 self-start text-accent" aria-hidden="true" />
              <span>{company.address}</span>
            </li>
            <li className="flex min-w-0 items-baseline gap-2">
              <Phone className="relative top-0.5 h-4 w-4 shrink-0 self-start text-accent" aria-hidden="true" />
              <a href={`tel:${company.phoneRaw}`} className="break-words transition hover:text-accent-soft hover:underline focus-visible:outline-accent">
                {company.phone}
              </a>
            </li>
            <li className="flex min-w-0 items-baseline gap-2">
              <Mail className="relative top-0.5 h-4 w-4 shrink-0 self-start text-accent" aria-hidden="true" />
              <a href={`mailto:${company.email}`} className="break-words transition hover:text-accent-soft hover:underline focus-visible:outline-accent">
                {company.email}
              </a>
            </li>
          </ul>
          <div className="flex gap-2">
            <SocialIcon
              href={company.social.facebook}
              label="Facebook"
              path="M14 13.5h2.5l.5-3H14v-1.5c0-.8.2-1.3 1.4-1.3H17V5.1C16.5 5 15.6 5 14.7 5 12.5 5 11 6.3 11 8.6V10.5H8.5v3H11V20h3v-6.5z"
            />
            <SocialIcon
              href={company.social.instagram}
              label="Instagram"
              path="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 4.5A4.5 4.5 0 1 0 16.5 12 4.5 4.5 0 0 0 12 7.5zm0 7.4A2.9 2.9 0 1 1 14.9 12 2.9 2.9 0 0 1 12 14.9zM17.7 6.8a1.05 1.05 0 1 0 1.05 1.05A1.05 1.05 0 0 0 17.7 6.8z"
            />
          </div>
        </div>

        <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-[1.5fr_1fr_1fr_0.85fr] lg:gap-x-6">
          {groups.map(({ title, Icon, links, browseHref, twoColumns }) => (
            <div key={title} className="min-w-0 lg:border-l lg:border-white/15 lg:pl-5 lg:first:border-l-0 lg:first:pl-0">
              <h3 className="mb-3 flex items-start gap-2 text-base font-semibold text-accent-soft">
                <Icon className="mt-1 size-4 shrink-0" aria-hidden="true" />{title}
              </h3>
              <ul className={twoColumns ? "grid gap-x-3 gap-y-2 text-sm lg:grid-cols-2" : "grid gap-y-2 text-sm"}>
                {links.map(({ href, label }) => (
                  <li key={label}>
                    <Link href={href} className="inline-flex min-h-6 items-center transition-colors hover:text-accent-soft hover:underline focus-visible:outline-accent">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              {browseHref && (
                <Link href={browseHref} className="mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/20 px-2.5 text-sm font-medium text-accent-soft hover:bg-white/10 focus-visible:outline-accent">
                  {copy.buttonBrowseAll}{" "} <span className="sr-only">{title}</span>
                  <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/10 bg-black/20">
        <div className="container-page pt-4 pb-20 md:pb-7">
          <div className="flex flex-col gap-3 text-sm text-slate-300 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {home.lists.footerPolicies.filter(({ href, label }) => href && label).map((link, i) => (
                <span key={link.label} className="inline-flex items-center gap-3">
                  {i > 0 ? (
                    <span className="hidden h-3 w-px bg-slate-600 sm:block" />
                  ) : null}
                  <Link href={link.href} className="break-words transition hover:text-accent-soft hover:underline focus-visible:outline-accent">
                    {link.label}
                  </Link>
                </span>
              ))}
            </div>
            <p>
              {fillEditorial(copy.copyright, { year: new Date().getFullYear(), brand: company.name })}
            </p>
          </div>
          <VisitorCount show={copy.showVisitorCounter.trim().toLowerCase() !== "no"} />
        </div>
      </div>
    </footer>
  );
}
