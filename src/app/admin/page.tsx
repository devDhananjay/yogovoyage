import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowUpRight, Shield, UserRound } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings.server";
import { readPackageStays } from "@/lib/package-stays";
import { readPackageDetails } from "@/lib/package-details.server";
import { readPackageDraft } from "@/lib/package-draft.server";
import { adminUserSelect, toAdminUser } from "@/lib/admin-users.server";
import type { ItineraryDay } from "@/types";
import AdminClient from "./AdminClient";
import "./admin-workspace.css";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "SUPERADMIN") redirect("/account");

  const [destinations, packages, drafts, users, favCount, planCount, visitorCount, siteSettings] =
    await Promise.all([
      prisma.destination.findMany({
        orderBy: { updatedAt: "desc" },
        include: { _count: { select: { packages: true } } },
      }),
      prisma.package.findMany({ orderBy: { updatedAt: "desc" } }),
      prisma.packageDraft.findMany({
        where: { userId: session.id },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: adminUserSelect,
      }),
      prisma.favorite.count(),
      prisma.savedPlan.count(),
      prisma.siteVisitor.count(),
      getSiteSettings(),
    ]);

  return (
    <div className="admin-shell min-h-screen">
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <div className="admin-topbar-brand">
            <Image src={siteSettings.company.logoMark} width={42} height={42} alt="" className="size-10 shrink-0 rounded-xl bg-white object-contain" />
            <div className="min-w-0">
              <h1>{siteSettings.company.name}</h1>
              <p><Shield size={13} aria-hidden="true" /> Superadmin</p>
            </div>
          </div>
          <div className="admin-topbar-actions">
            <Link href="/">
              View website
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/account" title={session.name || session.email} aria-label="My account">
              <UserRound size={16} aria-hidden="true" />
              <span className="max-w-[12rem] truncate">{session.name || "My account"}</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="admin-workspace-frame">
        <AdminClient
          stats={{
            destinations: destinations.length,
            packages: packages.length,
            users: users.length,
            favorites: favCount,
            plans: planCount,
            visitors: visitorCount,
            livePackages: packages.filter((p) => p.published).length,
            featuredPackages: packages.filter((p) => p.featured).length,
          }}
          destinations={destinations.map((d) => ({
            id: d.id,
            slug: d.slug,
            name: d.name,
            shortDescription: d.shortDescription,
            description: d.description,
            image: d.image,
            startingPrice: d.startingPrice,
            region: d.region,
            bestTime: d.bestTime,
            highlights: safeParse(d.highlights),
            published: d.published,
            packageCount: d._count.packages,
            updatedAt: d.updatedAt.toISOString(),
          }))}
          packages={packages.map((p) => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            destinationName: p.destinationName,
            destinationSlug: p.destinationSlug,
            duration: p.duration,
            nights: p.nights,
            days: p.days,
            startingPrice: p.startingPrice,
            originalPrice: p.originalPrice,
            emiFrom: p.emiFrom,
            category: p.category,
            tripType: p.tripType,
            rating: p.rating,
            reviewCount: p.reviewCount,
            badge: p.badge,
            featured: p.featured,
            published: p.published,
            image: p.image,
            overview: p.overview,
            highlights: safeParse(p.highlights),
            gallery: safeParse(p.gallery),
            inclusions: safeParse(p.inclusions),
            exclusions: safeParse(p.exclusions),
            ...readPackageStays(p.hotels),
            transportation: safeParse(p.transportation),
            importantInfo: safeParse(p.importantInfo),
            detailContent: readPackageDetails(p.detailContent),
            itinerary: safeParseJson<
              ItineraryDay[]
            >(p.itinerary, []),
            faqs: safeParseJson<Array<{ question: string; answer: string }>>(
              p.faqs,
              [],
            ),
            updatedAt: p.updatedAt.toISOString(),
          }))}
          drafts={drafts.map((row) => {
            const { id, name, updatedAt, revision } = readPackageDraft(row);
            return { id, name, updatedAt, revision };
          })}
          users={users.map(toAdminUser)}
          currentUserId={session.id}
          siteSettings={siteSettings}
        />
      </div>
    </div>
  );
}

function safeParse(value: string): string[] {
  return safeParseJson<string[]>(value, []);
}

function safeParseJson<T>(value: string, fallback: T): T {
  try {
    const parsed = JSON.parse(value);
    return (Array.isArray(parsed) ? parsed : fallback) as T;
  } catch {
    return fallback;
  }
}
