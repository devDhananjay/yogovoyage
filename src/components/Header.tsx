"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Briefcase, CalendarDays, ChevronDown, Compass, FileText, Globe, House, Info, LogIn, Mail, MapPin, Menu, Package, Phone, UserRound, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDestinationCategory } from "@/app/packages/package-search";
import { useCatalog, useSiteSettings } from "./SiteSettingsProvider";
import { tripStyleIcons } from "@/lib/travel-icons";
import type { TripType } from "@/types";

const navigationIcons: Record<string, LucideIcon> = {
  "/": House,
  "/international-tours": Globe,
  "/domestic-tours": MapPin,
  "/packages": Package,
  "/about": Info,
  "/services": Briefcase,
  "/visa": FileText,
  "/destinations": Compass,
  "/contact": Mail,
};

function packageMenuIcon(href: string) {
  const query = href.split("?")[1]?.split("#")[0];
  const tripType = new URLSearchParams(query).get("tripType") as TripType | null;
  return tripType && Object.hasOwn(tripStyleIcons, tripType) ? tripStyleIcons[tripType] : Package;
}

export default function Header({ signedIn }: { signedIn: boolean }) {
  const { company, home } = useSiteSettings();
  const copy = home.editorial.header;
  const { destinations } = useCatalog();
  const pathname = usePathname();
  const accountHref = signedIn ? "/account" : copy.linkLogin;
  const accountLabel = signedIn ? copy.buttonMyAccount : copy.buttonLogin;
  const AccountIcon = signedIn ? UserRound : LogIn;
  const primaryNav = home.lists.headerMenu.filter(({ href, label }) => href && label).map((item) => {
    const { submenu } = item;
    const children = submenu === "packageStyles"
      ? home.lists.packageMenu.filter(({ href, label }) => href && label).map(({ href, label }) => ({
          href, label, Icon: packageMenuIcon(href),
        }))
      : destinations.filter((destination) => getDestinationCategory(destination) === submenu).map(({ slug, name }) => ({
          href: `/packages?category=${submenu}&destination=${slug}`, label: name, Icon: MapPin,
        }));
    return { label: item.label, href: item.href, Icon: navigationIcons[item.href.split(/[?#]/)[0]] ?? Compass, children };
  });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const isAdmin = pathname?.startsWith("/admin");
  const isHome = pathname === "/";

  useEffect(() => {
    if (isAdmin) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin || !open) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = "";
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open, isAdmin]);

  if (isAdmin) return null;

  const overlay = isHome && !scrolled && !open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[55] border-b border-white/12 text-white transition-colors",
        overlay ? "bg-navy/70 backdrop-blur-md" : "bg-navy shadow-md shadow-navy/15",
      )}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div
        className="mx-auto flex w-full max-w-[1440px] items-center gap-3 px-4 xl:gap-4"
        style={{ height: "var(--site-header-height)" }}
      >
        <Link
          href="/"
          aria-label={company.name}
          onClick={() => setOpen(false)}
          className="flex max-w-[calc(100%-3.75rem)] shrink-0 items-center gap-2.5 text-[1.05rem] font-semibold tracking-tight text-white lg:max-w-52 xl:text-xl"
        >
          <Image src={company.logoMark} alt="" width={44} height={44} className="size-10 shrink-0 rounded-full bg-white object-contain sm:size-11" />
          <span className="min-w-0 break-words leading-tight lg:hidden min-[70rem]:inline">{company.name}</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden flex-1 items-center justify-center gap-0.5 lg:flex xl:gap-1">
          {primaryNav.map((item) => {
            const Icon = item.Icon;
            const hasChildren = Boolean(item.children?.length);
            const isOpen = activeMenu === item.label;
            const isCurrent = pathname === item.href;
            const menuId = `desktop-menu-${item.label.toLowerCase().replaceAll(" ", "-")}`;

            return (
              <div
                key={item.label}
                className="relative flex items-center rounded-lg hover:bg-white/8"
                onMouseLeave={(event) => {
                  if (!event.currentTarget.contains(document.activeElement)) setActiveMenu(null);
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setActiveMenu(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && isOpen) {
                    setActiveMenu(null);
                    event.currentTarget.querySelector("button")?.focus();
                  }
                }}
              >
                <Link
                  href={item.href}
                  onMouseEnter={() => setActiveMenu(hasChildren ? item.label : null)}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => setActiveMenu(null)}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-1.5 text-sm font-medium whitespace-nowrap transition-colors hover:text-accent-soft focus-visible:outline-accent xl:px-2",
                    hasChildren && "pr-0.5",
                    isCurrent && "text-accent-soft underline decoration-accent/80 underline-offset-5",
                  )}
                >
                  <Icon className="hidden size-3.5 shrink-0 text-accent-soft min-[85rem]:block" aria-hidden="true" />
                  {item.label}
                </Link>
                {hasChildren ? (
                  <button
                    type="button"
                    aria-label={`Show ${item.label.toLowerCase()}`}
                    aria-controls={menuId}
                    aria-expanded={isOpen}
                    className="grid min-h-10 w-6 place-items-center rounded-lg text-slate-200 hover:text-accent-soft focus-visible:outline-accent"
                    onClick={() => setActiveMenu(isOpen ? null : item.label)}
                  >
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition",
                        isOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                ) : null}

                {hasChildren ? (
                  <div id={menuId} hidden={!isOpen} className="absolute left-1/2 top-full z-50 w-52 -translate-x-1/2 pt-2">
                    <div className="overflow-hidden rounded-xl border border-accent/25 bg-navy p-1.5 shadow-xl shadow-navy/25">
                      {item.children.map(({ href, label, Icon }) => (
                        <Link
                          key={href + label}
                          href={href}
                          onClick={() => setActiveMenu(null)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-white transition-colors hover:bg-white/10 hover:text-accent-soft focus-visible:outline-accent"
                        >
                          <Icon className="size-4 shrink-0 text-accent-soft" aria-hidden="true" />
                          {label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:flex xl:gap-3">
          <Link
            href={accountHref}
            aria-current={pathname === accountHref ? "page" : undefined}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-1 py-2 text-sm font-semibold whitespace-nowrap transition-colors hover:text-accent-soft focus-visible:outline-accent"
          >
            <AccountIcon className="size-4 shrink-0 text-accent" aria-hidden="true" />
            {accountLabel}
          </Link>
          <a
            href={`tel:${company.phoneRaw}`}
            aria-label={`Call ${company.phone}`}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-white/25 px-2.5 text-sm font-medium transition-colors hover:border-accent focus-visible:outline-accent"
          >
            <Phone className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span className="hidden whitespace-nowrap 2xl:inline">{company.phone}</span>
          </a>
          <Link href={copy.linkPlanATrip} aria-current={pathname === "/contact" ? "page" : undefined} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#f8d58f] px-3 text-sm font-bold whitespace-nowrap text-navy transition-colors hover:bg-[#ffe5ad] focus-visible:outline-accent">
            <CalendarDays className="hidden size-4 shrink-0 min-[85rem]:block" aria-hidden="true" />
            {copy.buttonPlanATrip}
          </Link>
        </div>

        <button
          type="button"
          ref={menuButton}
          className="ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white focus-visible:outline-accent lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-white/15 bg-navy shadow-xl lg:hidden">
          <nav aria-label="Mobile navigation" className="container-page max-h-[calc(100dvh-var(--site-header-height))] overflow-y-auto py-4">
            <div className="grid grid-cols-2 gap-2 pb-3">
              <Link href={copy.linkBrowsePackages} onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 px-2 py-3 text-center text-sm font-semibold hover:bg-white/10">
                <Package className="size-4 shrink-0 text-accent-soft" aria-hidden="true" />
                {copy.buttonBrowsePackages}
              </Link>
              <Link href={copy.linkPlanATrip} onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f8d58f] px-2 py-3 text-center text-sm font-bold text-navy">
                <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                {copy.buttonPlanATrip}
              </Link>
            </div>
            {primaryNav.map(({ Icon, ...item }) => (
              item.children.length ? (
                <details key={item.label} className="group border-t border-white/10">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-2 text-base font-medium [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4 shrink-0 text-accent-soft" aria-hidden="true" />
                      {item.href === "/packages" ? "Holiday Themes" : item.label}
                    </span>
                    <ChevronDown className="size-4 shrink-0 text-accent-soft group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="grid grid-cols-2 gap-1 pb-2">
                    {item.href !== "/packages" ? (
                      <Link href={item.href} onClick={() => setOpen(false)} className="col-span-2 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-semibold text-accent-soft">
                        Browse {item.label}
                      </Link>
                    ) : null}
                    {item.children.map(({ href, label, Icon }) => (
                      <Link key={href + label} href={href} onClick={() => setOpen(false)} className="flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-100 hover:bg-white/10">
                        <Icon className="mt-0.5 size-3.5 shrink-0 text-accent-soft" aria-hidden="true" />
                        {label}
                      </Link>
                    ))}
                  </div>
                </details>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-2.5 border-t border-white/10 px-2 font-medium aria-[current=page]:text-accent-soft"
                >
                  <Icon className="size-4 shrink-0 text-accent-soft" aria-hidden="true" />
                  {item.label}
                </Link>
              )
            ))}
            <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              <Link href={accountHref} aria-current={pathname === accountHref ? "page" : undefined} onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-2 py-3 text-center text-sm font-semibold">
                <AccountIcon className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {accountLabel}
              </Link>
              <a href={`tel:${company.phoneRaw}`} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-2 py-3 text-center text-sm font-semibold">
                <Phone className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {copy.buttonCallUs}
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
