"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps, FormEvent, ReactNode } from "react";
import { useState } from "react";
import { ArrowUpRight, Bookmark, CalendarDays, Clock3, Heart, LogOut, Mail, MapPin, NotebookPen, Package, Phone, Plane, Plus, Save, Star, Trash2, Users, UserRound, type LucideIcon } from "lucide-react";
import Button from "@/components/Button";
import { useCatalog } from "@/components/SiteSettingsProvider";
import { navigateAfterAuth } from "@/lib/auth-navigation";
import { requestChange } from "@/lib/client-request";
import { todayISODate } from "@/lib/enquiry";
import AccountPhoto from "./AccountPhoto";
import TripFeedback from "./TripFeedback";
import styles from "./account.module.css";

type Tab = "profile" | "favorites" | "plans" | "trips";

type Favorite = {
  id: string;
  packageId: string;
  name: string;
  slug: string;
  destination: string;
  duration: string;
  price: string;
  rating: number;
  reviewCount: number;
  image: string;
  published: boolean;
};

type Journey = {
  id: string;
  title: string;
  destination: string;
  travelDate: string | null;
  notes: string | null;
  image: string | null;
};

type Plan = Journey & { travellers: number; budget: string | null };
type Trip = Journey & { status: string; rating: number | null; review: string | null; canReview: boolean; packageSlug: string | null };

const emptyPlan = { title: "", destination: "", travelDate: "", travellers: "2", budget: "", notes: "" };
const emptyTrip = { title: "", destination: "", travelDate: "", notes: "", packageId: "" };
const dateFormatter = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });

function displayDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

function TextField({ label, icon: Icon, ...input }: ComponentProps<"input"> & { label: string; icon?: LucideIcon }) {
  return (
    <label className="form-field">
      <span>{Icon && <Icon aria-hidden="true" />}{label}</span>
      <input {...input} className="form-control" />
    </label>
  );
}

function NotesField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="form-field form-field-tall">
      <span><NotebookPen aria-hidden="true" />Notes</span>
      <textarea className="form-control" rows={3} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function EmptyState({ icon: Icon, title, children }: { icon: typeof Heart; title: string; children: ReactNode }) {
  return (
    <div className={styles.empty}>
      <span className={styles.panelIcon}><Icon size={21} aria-hidden="true" /></span>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function JourneyDetails({ item }: { item: Journey }) {
  return (
    <>
      <h3>{item.title}</h3>
      <div className={styles.facts}>
        <span><MapPin size={14} aria-hidden="true" />{item.destination}</span>
        {item.travelDate && <span><CalendarDays size={14} aria-hidden="true" />{displayDate(item.travelDate)}</span>}
      </div>
      {item.notes && <p className={styles.notes}>{item.notes}</p>}
    </>
  );
}

export default function AccountClient({ user, favorites, plans, trips, tab }: {
  user: { name: string; email: string; phone: string | null; joined: string; packageEmailOptIn: boolean };
  favorites: Favorite[];
  plans: Plan[];
  trips: Trip[];
  tab: Tab;
}) {
  const router = useRouter();
  const { destinations, packages } = useCatalog();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [packageEmailOptIn, setPackageEmailOptIn] = useState(user.packageEmailOptIn);
  const [feedback, setFeedback] = useState<{ tab: Tab; text: string; error?: boolean }>();
  const [updating, setUpdating] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [plan, setPlan] = useState(emptyPlan);
  const [trip, setTrip] = useState(emptyTrip);
  const busy = updating || loggingOut;

  async function changeAccount(url: string, options: RequestInit, success: string, after?: () => void) {
    if (busy) return;
    setUpdating(true);
    setFeedback(undefined);
    try {
      await requestChange(url, options, "Could not save your changes. Please try again.");
      after?.();
      setFeedback({ tab, text: success });
      router.refresh();
    } catch (error) {
      setFeedback({
        tab,
        text: error instanceof Error && !(error instanceof TypeError) ? error.message : "Connection lost. Please try again.",
        error: true,
      });
    } finally {
      setUpdating(false);
    }
  }

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    return changeAccount("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        packageEmailOptIn: packageEmailOptIn === user.packageEmailOptIn ? undefined : packageEmailOptIn,
      }),
    }, "Profile updated.");
  }

  function addPlan(event: FormEvent) {
    event.preventDefault();
    return changeAccount("/api/account/plans", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...plan, travellers: Number(plan.travellers) || 2 }),
    }, "Travel plan saved.", () => setPlan(emptyPlan));
  }

  function addTrip(event: FormEvent) {
    event.preventDefault();
    return changeAccount("/api/account/trips", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trip),
    }, "Past trip added. You can now review it in your history.", () => setTrip(emptyTrip));
  }

  function selectPackage(packageId: string) {
    const previous = packages.find((item) => item.id === trip.packageId);
    const next = packages.find((item) => item.id === packageId);
    setTrip((current) => ({
      ...current,
      packageId,
      title: !current.title || current.title === previous?.name ? next?.name ?? "" : current.title,
      destination: !current.destination || current.destination === previous?.destination ? next?.destination ?? "" : current.destination,
    }));
  }

  async function logout() {
    if (busy) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      await requestChange("/api/auth/logout", { method: "POST" }, "Could not log out. Please try again.");
      navigateAfterAuth("/login");
    } catch {
      setLogoutError("Could not log out. Please try again.");
      setLoggingOut(false);
    }
  }

  const headings: Record<Tab, { title: string; description: string; icon: LucideIcon }> = {
    profile: { title: "Your profile", description: "Manage the name and phone number on your account.", icon: UserRound },
    favorites: { title: "Your favourites", description: "Revisit the holiday packages you’ve shortlisted.", icon: Heart },
    plans: { title: "Saved plans", description: "Keep your dates, travel group and budget in one place.", icon: Bookmark },
    trips: { title: "Trip history", description: "Keep a record of past holidays and review your completed trips privately.", icon: Plane },
  };
  const { title, description, icon: PanelIcon } = headings[tab];
  const visibleFeedback = feedback?.tab === tab ? feedback : undefined;

  return (
    <section className={styles.panel} aria-labelledby="account-panel-title">
      <header className={styles.panelHeading}>
        <div className={styles.panelTitle}>
          <span className={styles.panelIcon}><PanelIcon size={20} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h2 id="account-panel-title">{title}</h2>
            <p>{description}</p>
          </div>
        </div>
        {tab === "profile" && (
          <Button type="button" variant="outline" size="sm" onClick={logout} disabled={busy}>
            <LogOut size={16} aria-hidden="true" />{loggingOut ? "Logging out…" : "Log out"}
          </Button>
        )}
      </header>
      {visibleFeedback && (
        <p className={visibleFeedback.error ? styles.feedbackError : styles.feedbackSuccess} role={visibleFeedback.error ? "alert" : "status"}>
          {visibleFeedback.text}
        </p>
      )}
      {tab === "profile" && logoutError && <p className={styles.feedbackError} role="alert">{logoutError}</p>}

      {tab === "profile" && (
        <div className={styles.profile}>
          <form onSubmit={saveProfile} className={styles.editor}>
            <fieldset className={styles.fields} disabled={busy}>
              <TextField label="Name" icon={UserRound} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} />
              <TextField label="Email" icon={Mail} type="email" value={user.email} readOnly />
              <TextField label="Phone" icon={Phone} type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
              <label className="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3 text-sm text-navy">
                <input type="checkbox" className="mt-1 accent-brand" checked={packageEmailOptIn} onChange={(event) => setPackageEmailOptIn(event.target.checked)} />
                Email me about newly published holiday packages
              </label>
              <Button type="submit" className={styles.formButton} disabled={busy}><Save size={16} aria-hidden="true" />{updating ? "Saving…" : "Save profile"}</Button>
            </fieldset>
          </form>
          <aside className={styles.member}>
            <span className={styles.memberAvatar}><UserRound size={26} aria-hidden="true" /></span>
            <h3>{user.name}</h3>
            <p>{user.email}</p>
            <div className={styles.memberSince}>
              <CalendarDays size={16} aria-hidden="true" /> Member since {displayDate(user.joined)}
            </div>
          </aside>
        </div>
      )}

      {tab === "favorites" && (favorites.length ? (
        <div className={styles.favoritesGrid}>
          {favorites.map((item) => (
            <article key={item.id} className={styles.favorite}>
              <div className={styles.favoriteCover}>
                <AccountPhoto source={item.image} className={styles.cardPhoto} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 46vw, 380px" />
                <span className={styles.duration}><Clock3 size={14} aria-hidden="true" />{item.duration}</span>
                {item.published && <span className={styles.savedIcon} title="Saved in favourites"><Heart size={17} aria-hidden="true" /></span>}
              </div>
              <div className={styles.favoriteBody}>
                <p className={styles.location}><MapPin size={15} aria-hidden="true" />{item.destination}</p>
                <h3>{item.name}</h3>
                {item.reviewCount > 0 && item.published && (
                  <p className={styles.packageRating}><Star size={15} aria-hidden="true" /> {item.rating.toFixed(1)} <span>({item.reviewCount} reviews)</span></p>
                )}
                {item.published ? (
                  <p className={styles.price}><span>Starting from</span><strong>{item.price}</strong><span>per person</span></p>
                ) : <p className={styles.unavailable}>This package is currently unavailable.</p>}
                <div className={styles.cardActions}>
                  {item.published && <Button href={`/packages/${item.slug}`} size="sm">View itinerary <ArrowUpRight size={15} aria-hidden="true" /></Button>}
                  <button type="button" className={styles.remove} disabled={busy} aria-label={`Remove ${item.name} from favourites`} onClick={() =>
                    void changeAccount(
                      `/api/account/favorites?${new URLSearchParams({ packageId: item.packageId, packageSlug: item.slug })}`,
                      { method: "DELETE" }, "Package removed from favourites.",
                    )
                  }><Trash2 size={15} aria-hidden="true" />Remove</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon={Heart} title="No favourites yet">
          <p>Tap the heart on a package to save it here.</p>
          <Button href="/packages" variant="outline" size="sm"><Package size={16} aria-hidden="true" />Browse packages</Button>
        </EmptyState>
      ))}

      {tab === "plans" && (
        <div className={styles.timelineLayout}>
          <div className={styles.timeline}>
            {plans.length ? plans.map((item) => (
              <article key={item.id} className={styles.journey}>
                <AccountPhoto source={item.image} className={styles.journeyPhoto} sizes="(max-width: 639px) 100vw, 175px" />
                <div className={styles.journeyBody}>
                  <JourneyDetails item={item} />
                  <div className={styles.facts}>
                    <span><Users size={14} aria-hidden="true" />{item.travellers} {item.travellers === 1 ? "traveller" : "travellers"}</span>
                    {item.budget && <span>Budget: {item.budget}</span>}
                  </div>
                  <button type="button" className={styles.remove} disabled={busy} aria-label={`Delete ${item.title}`} onClick={() =>
                    void changeAccount(`/api/account/plans?id=${encodeURIComponent(item.id)}`, { method: "DELETE" }, "Travel plan deleted.")
                  }><Trash2 size={15} aria-hidden="true" />Delete</button>
                </div>
              </article>
            )) : (
              <EmptyState icon={Bookmark} title="No saved plans yet">
                <p>Save a destination and keep the details handy while you plan.</p>
                <Button href="#account-form" variant="outline" size="sm">Create a plan</Button>
              </EmptyState>
            )}
          </div>
          <form id="account-form" onSubmit={addPlan} className={styles.editor}>
            <h3><Plus size={17} aria-hidden="true" />New travel plan</h3>
            <fieldset className={styles.fields} disabled={busy}>
              <TextField label="Title" value={plan.title} onChange={(event) => setPlan({ ...plan, title: event.target.value })} required minLength={2} />
              <TextField label="Destination" list="account-destinations" value={plan.destination} onChange={(event) => setPlan({ ...plan, destination: event.target.value })} required />
              <div className={styles.formPair}>
                <TextField label="Travel date" type="date" value={plan.travelDate} onChange={(event) => setPlan({ ...plan, travelDate: event.target.value })} />
                <TextField label="Travellers" type="number" min={1} max={50} value={plan.travellers} onChange={(event) => setPlan({ ...plan, travellers: event.target.value })} />
              </div>
              <TextField label="Budget" value={plan.budget} onChange={(event) => setPlan({ ...plan, budget: event.target.value })} />
              <NotesField value={plan.notes} onChange={(notes) => setPlan({ ...plan, notes })} />
              <Button type="submit" className={styles.formButton} disabled={busy}><Save size={16} aria-hidden="true" />{updating ? "Saving…" : "Save plan"}</Button>
            </fieldset>
          </form>
        </div>
      )}

      {tab === "trips" && (
        <div className={styles.timelineLayout}>
          <div className={styles.timeline}>
            {trips.length ? trips.map((item) => (
              <article key={item.id} className={styles.journey}>
                <AccountPhoto source={item.image} className={styles.journeyPhoto} sizes="(max-width: 639px) 100vw, 175px" />
                <div className={styles.journeyBody}>
                  <p className={styles.tripStatus}>{item.status.replace(/[_-]/g, " ")}</p>
                  <JourneyDetails item={item} />
                  {item.packageSlug && <Link className={styles.itineraryLink} href={`/packages/${item.packageSlug}`}>View itinerary <ArrowUpRight size={14} aria-hidden="true" /></Link>}
                  {item.canReview ? <TripFeedback id={item.id} rating={item.rating} review={item.review} /> : (
                    <p className={styles.feedbackUnavailable}>You can add a review and rating once the trip is complete.</p>
                  )}
                  <button type="button" className={styles.remove} disabled={busy} aria-label={`Delete ${item.title}`} onClick={() => {
                    if (window.confirm("Delete this trip and its review?")) {
                      void changeAccount(`/api/account/trips?id=${encodeURIComponent(item.id)}`, { method: "DELETE" }, "Past trip deleted.");
                    }
                  }}><Trash2 size={15} aria-hidden="true" />Delete trip</button>
                </div>
              </article>
            )) : (
              <EmptyState icon={Plane} title="Your trip history starts here">
                <p>Add a completed holiday to record where you went, rate it and write a review.</p>
                <Button href="#account-form" variant="outline" size="sm">Add a past trip</Button>
              </EmptyState>
            )}
          </div>
          <form id="account-form" onSubmit={addTrip} className={styles.editor}>
            <h3><Plus size={17} aria-hidden="true" />Add a past trip</h3>
            <fieldset className={styles.fields} disabled={busy}>
              <label className="form-field">
                <span>Link a package (optional)</span>
                <select className="form-control" value={trip.packageId} onChange={(event) => selectPackage(event.target.value)}>
                  <option value="">Entered manually</option>
                  {packages.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              <TextField label="Trip title" value={trip.title} onChange={(event) => setTrip({ ...trip, title: event.target.value })} required minLength={2} />
              <TextField label="Destination" list="account-destinations" value={trip.destination} onChange={(event) => setTrip({ ...trip, destination: event.target.value })} required />
              <TextField label="Travel date" type="date" max={todayISODate()} value={trip.travelDate} onChange={(event) => setTrip({ ...trip, travelDate: event.target.value })} />
              <NotesField value={trip.notes} onChange={(notes) => setTrip({ ...trip, notes })} />
              <Button type="submit" className={styles.formButton} disabled={busy}><Plus size={16} aria-hidden="true" />{updating ? "Saving…" : "Add trip"}</Button>
            </fieldset>
          </form>
        </div>
      )}

      {(tab === "plans" || tab === "trips") && (
        <datalist id="account-destinations">
          {destinations.map((item) => <option key={item.id} value={item.name} />)}
        </datalist>
      )}
    </section>
  );
}
