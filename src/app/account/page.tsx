import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Bookmark, Heart, Plane, Shield, UserRound } from "lucide-react";
import Button from "@/components/Button";
import { getCurrentUser } from "@/lib/auth";
import { getPublishedDestinations } from "@/lib/content";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/data/company";
import { todayISODate } from "@/lib/enquiry";
import { getSiteSettings } from "@/lib/site-settings.server";
import { completedTripStatus } from "@/lib/trip-feedback";
import AccountClient from "./AccountClient";
import AccountPhoto from "./AccountPhoto";
import styles from "./account.module.css";

export const dynamic = "force-dynamic";

const accountTabs = ["profile", "favorites", "plans", "trips"] as const;
type AccountTab = (typeof accountTabs)[number];

export default async function AccountPage({ searchParams }: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const activeTab = accountTabs.find((item) => item === tab) ?? "profile";
  const nextPath = activeTab === "profile" ? "/account" : `/account?tab=${activeTab}`;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);

  const [favorites, plans, trips, destinations, { home }] = await Promise.all([
    prisma.favorite.findMany({
      where: { userId: user.id },
      include: { package: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.savedPlan.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.pastTrip.findMany({
      where: { userId: user.id },
      include: { package: { select: { slug: true, image: true, published: true } } },
      orderBy: [{ travelDate: "desc" }, { createdAt: "desc" }],
    }),
    getPublishedDestinations(),
    getSiteSettings(),
  ]);

  const normalize = (value: string) => value.trim().toLowerCase().replace(/[\s&-]+/g, "");
  const photos = new Map(destinations.flatMap(({ name, slug, image }) =>
    [[normalize(name), image], [normalize(slug), image]] as const,
  ));
  const destinationPhoto = (value: string) => photos.get(normalize(value)) ?? null;
  const today = todayISODate();
  const navigation: Array<{ tab: AccountTab; title: string; description: string; icon: typeof Heart; count?: number }> = [
    { tab: "profile", title: "Profile", description: "Contact details", icon: UserRound },
    { tab: "favorites", title: "Favourites", description: "Shortlisted holidays", icon: Heart, count: favorites.length },
    { tab: "plans", title: "Saved plans", description: "Trips in the making", icon: Bookmark, count: plans.length },
    { tab: "trips", title: "Trip history", description: "Past trips and reviews", icon: Plane, count: trips.length },
  ];

  return (
    <section className={styles.page}>
      <div className={`container-page ${styles.workspace}`}>
        <div className={styles.hero} data-compact={activeTab !== "profile"}>
          <AccountPhoto source={home.hero.image} className={styles.heroPhoto} sizes="(max-width: 767px) 100vw, 1180px" priority />
          <div className={styles.heroShade} />
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>My account</p>
            <h1>Hi, {user.name}</h1>
            <p>Keep your favourite holidays, travel plans and past trips together.</p>
            <div className={styles.heroActions}>
              <Button href="/packages" variant="accent">Explore tour packages <ArrowRight size={16} aria-hidden="true" /></Button>
              {user.role === "SUPERADMIN" && (
                <Link href="/admin" className={styles.adminLink}><Shield size={16} aria-hidden="true" />Open Superadmin</Link>
              )}
            </div>
          </div>
        </div>

        <nav className={styles.navigation} aria-label="Account sections">
          {navigation.map(({ tab, title, description, icon: Icon, count }) => (
            <Link
              key={tab}
              href={tab === "profile" ? "/account" : `/account?tab=${tab}`}
              className={styles.navItem}
              scroll={false}
              aria-current={activeTab === tab ? "page" : undefined}
            >
              <div className={styles.navTop}>
                <span className={styles.navIcon}><Icon size={19} aria-hidden="true" /></span>
                {count !== undefined && <span className={styles.navCount} aria-label={`${count} items`}>{count}</span>}
              </div>
              <span className={styles.navTitle}>{title}</span>
              <span className={styles.navDescription}>{description}</span>
            </Link>
          ))}
        </nav>

        <AccountClient
          tab={activeTab}
          user={{ name: user.name, email: user.email, phone: user.phone, joined: user.createdAt.toISOString().slice(0, 10), packageEmailOptIn: user.packageEmailOptIn }}
          favorites={favorites.map(({ id, package: tour }) => ({
            id,
            packageId: tour.id,
            name: tour.name,
            slug: tour.slug,
            destination: tour.destinationName,
            image: tour.image,
            duration: tour.duration,
            price: formatPrice(tour.startingPrice),
            rating: tour.rating,
            reviewCount: tour.reviewCount,
            published: tour.published,
          }))}
          plans={plans.map(({ id, title, destination, travelDate, travellers, budget, notes }) => ({
            id, title, destination, travelDate, travellers, budget, notes,
            image: destinationPhoto(destination),
          }))}
          trips={trips.map(({ id, title, destination, travelDate, status, rating, review, notes, package: tour }) => ({
            id, title, destination, travelDate, status, rating, review, notes,
            canReview: status === completedTripStatus && (!travelDate || travelDate <= today),
            image: tour?.image || destinationPhoto(destination),
            packageSlug: tour?.published ? tour.slug : null,
          }))}
        />
      </div>
    </section>
  );
}
