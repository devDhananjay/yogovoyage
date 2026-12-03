"use client";

import Image from "next/image";
import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  LayoutDashboard,
  MapPin,
  Package,
  IndianRupee,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Eye,
  EyeOff,
  Star,
  Home,
  Globe,
  FileText,
  Heart,
  Mountain,
  Palmtree,
  Save,
} from "lucide-react";
import Button from "@/components/Button";
import { formatPrice } from "@/data/company";
import { cn } from "@/lib/utils";
import type { SiteSettingsData } from "@/lib/site-settings";
import SiteSettingsEditor from "./SiteSettingsEditor";
import ImageUploadField, { UploadActivity } from "./ImageUploadField";
import { adminRequest } from "./admin-request";
import { defaultTravelChecklist, packageDetailFields, type PackageDetailField, type PackageDetails } from "@/lib/package-details";
import type { HotelOption, ItineraryDay } from "@/types";
import { packageSections, type PackageDraftSummary, type PackageSection } from "@/lib/package-draft";
import type { PackageDraftData, PackageForm } from "@/lib/package-draft.server";
import AdminSelect from "./AdminSelect";
import AdminSectionHeader from "./AdminSectionHeader";
import AdminUsers from "./AdminUsers";
import type { AdminUser } from "@/lib/admin-users";
import "./admin-editor.css";

function CatalogIdentity({ name, detail, image }: { name: string; detail: string; image: string }) {
  return (
    <div className="admin-catalog-identity">
      <span className="admin-catalog-thumb" aria-hidden="true">
        {image && <Image src={image} alt="" fill sizes="46px" className="object-cover" />}
      </span>
      <div>
        <p className="admin-catalog-name">{name}</p>
        <p className="admin-catalog-meta">{detail}</p>
      </div>
    </div>
  );
}

function CatalogActions({ name, onEdit, onDelete }: { name: string; onEdit: () => void; onDelete?: () => void }) {
  return (
    <div className="admin-catalog-actions">
      <button type="button" className="admin-catalog-action" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}>
        <Pencil size={16} aria-hidden="true" />
      </button>
      {onDelete && (
        <button type="button" className="admin-catalog-action" data-danger="true" aria-label={`Delete ${name}`} title="Delete" onClick={onDelete}>
          <Trash2 size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function CatalogVisibility({ published, onToggle }: { published: boolean; onToggle: () => void }) {
  const Icon = published ? Eye : EyeOff;
  return (
    <button
      type="button"
      className="admin-catalog-flag"
      data-tone={published ? "live" : undefined}
      aria-pressed={published}
      aria-label="Published"
      title={published ? "Hide from website" : "Publish on website"}
      onClick={onToggle}
    >
      <Icon size={13} aria-hidden="true" /> {published ? "Live" : "Hidden"}
    </button>
  );
}

type DestinationRow = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  image: string;
  startingPrice: number;
  region: string;
  bestTime: string;
  highlights: string[];
  published: boolean;
  packageCount: number;
  updatedAt: string;
};

type PackageRow = {
  id: string;
  slug: string;
  name: string;
  destinationName: string;
  destinationSlug: string;
  duration: string;
  nights: number;
  days: number;
  startingPrice: number;
  originalPrice: number | null;
  emiFrom: number | null;
  category: string;
  tripType: string;
  rating: number;
  reviewCount: number;
  badge: string | null;
  featured: boolean;
  published: boolean;
  image: string;
  overview: string;
  highlights: string[];
  gallery: string[];
  inclusions: string[];
  exclusions: string[];
  hotels: string[];
  hotelOptions: HotelOption[];
  transportation: string[];
  importantInfo: string[];
  detailContent: PackageDetails;
  itinerary: ItineraryDay[];
  faqs: Array<{ question: string; answer: string }>;
  updatedAt: string;
};

type Tab =
  | "dashboard"
  | "site"
  | "destinations"
  | "packages"
  | "pricing"
  | "users";

const categoryOptions = [
  { value: "domestic", label: "Domestic", icon: MapPin },
  { value: "international", label: "International", icon: Globe },
];

const tripTypeOptions = [
  { value: "leisure", label: "Leisure", icon: Palmtree },
  { value: "honeymoon", label: "Honeymoon", icon: Heart },
  { value: "family", label: "Family", icon: Users },
  { value: "adventure", label: "Adventure", icon: Mountain },
  { value: "spiritual", label: "Spiritual", icon: Star },
];

const emptyDest = {
  id: "",
  slug: "",
  name: "",
  shortDescription: "",
  description: "",
  image:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
  startingPrice: "19999",
  region: "International",
  bestTime: "October – March",
  highlights: "",
  published: true,
};

const emptyPkg: PackageForm = {
  id: "",
  slug: "",
  name: "",
  destinationName: "",
  destinationSlug: "",
  duration: "4N / 5D",
  nights: "4",
  days: "5",
  startingPrice: "24999",
  originalPrice: "",
  emiFrom: "",
  rating: "4.5",
  reviewCount: "0",
  hotels: "",
  hotelOptions: [] as HotelOption[],
  transportation: "",
  importantInfo: "",
  detailContent: {} as PackageDetails,
  category: "domestic",
  tripType: "leisure",
  badge: "",
  featured: true,
  published: true,
  image:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
  gallery: "",
  overview: "A curated holiday package designed by Yogo Voyage.",
  highlights: "",
  inclusions: "Hotel stay\nBreakfast\nTransfers",
  exclusions: "Flights\nPersonal expenses",
  itinerary: [
    {
      day: 1,
      title: "Arrival",
      description: "Airport transfer and hotel check-in.",
    },
  ] as ItineraryDay[],
  faqs: [
    {
      question: "Can this package be customised?",
      answer: "Yes — share dates and preferences with our team.",
    },
  ],
};

const draftDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

function catalogNotice(message: string, emailsQueued = 0) {
  return emailsQueued ? `${message} Package email queued for ${emailsQueued} ${emailsQueued === 1 ? "subscriber" : "subscribers"}.` : message;
}

function splitCsv(value: string) {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitLines(value: string) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminClient({
  stats,
  destinations,
  packages,
  drafts,
  users,
  currentUserId,
  siteSettings,
}: {
  stats: {
    destinations: number;
    packages: number;
    users: number;
    favorites: number;
    plans: number;
    visitors: number;
    livePackages: number;
    featuredPackages: number;
  };
  destinations: DestinationRow[];
  packages: PackageRow[];
  drafts: PackageDraftSummary[];
  users: AdminUser[];
  currentUserId: string;
  siteSettings: SiteSettingsData;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<{ text: string; error: boolean }>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [siteOpened, setSiteOpened] = useState(false);

  const [destOpen, setDestOpen] = useState(false);
  const [pkgOpen, setPkgOpen] = useState(false);
  const [destForm, setDestForm] = useState(emptyDest);
  const [pkgForm, setPkgForm] = useState(emptyPkg);
  const [pkgSection, setPkgSection] = useState<PackageSection>(packageSections[0]);
  const [packageUpdatedAt, setPackageUpdatedAt] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ id: string; revision?: number; savedForm?: PackageForm }>();
  const [savingDraft, setSavingDraft] = useState(false);
  const [loadingDraft, setLoadingDraft] = useState<string>();
  const editorLocked = uploading || saving || savingDraft;

  function selectTab(next: Tab) {
    if (next === "site") setSiteOpened(true);
    setQuery("");
    setTab(next);
  }

  function notify(text: string, error = false) {
    const next = { text, error };
    setToast(next);
    if (!error) {
      window.setTimeout(() => setToast((current) => current === next ? undefined : current), 2800);
    }
  }

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.slug.toLowerCase().includes(q),
    );
  }, [destinations, query]);

  const filteredPackages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return packages;
    return packages.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.destinationName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q),
    );
  }, [packages, query]);

  function openCreateDest() {
    setSaveError("");
    setDestForm(emptyDest);
    setDestOpen(true);
  }

  function openEditDest(d: DestinationRow) {
    setSaveError("");
    setDestForm({
      id: d.id,
      slug: d.slug,
      name: d.name,
      shortDescription: d.shortDescription,
      description: d.description,
      image: d.image,
      startingPrice: String(d.startingPrice),
      region: d.region,
      bestTime: d.bestTime,
      highlights: d.highlights.join("\n"),
      published: d.published,
    });
    setDestOpen(true);
  }

  function openCreatePkg() {
    if (loadingDraft) return;
    setSaveError("");
    setDraft(undefined);
    setPkgSection(packageSections[0]);
    setPackageUpdatedAt(null);
    setPkgForm(emptyPkg);
    setPkgOpen(true);
  }

  function openEditPkg(p: PackageRow) {
    if (loadingDraft) return;
    setSaveError("");
    setDraft(undefined);
    setPkgSection(packageSections[0]);
    setPackageUpdatedAt(p.updatedAt);
    setPkgForm({
      id: p.id,
      slug: p.slug,
      name: p.name,
      destinationName: p.destinationName,
      destinationSlug: p.destinationSlug,
      duration: p.duration,
      nights: String(p.nights),
      days: String(p.days),
      startingPrice: String(p.startingPrice),
      originalPrice: p.originalPrice ? String(p.originalPrice) : "",
      emiFrom: p.emiFrom ? String(p.emiFrom) : "",
      rating: String(p.rating),
      reviewCount: String(p.reviewCount),
      hotels: p.hotels.join("\n"),
      hotelOptions: p.hotelOptions,
      transportation: p.transportation.join("\n"),
      importantInfo: p.importantInfo.join("\n"),
      detailContent: p.detailContent,
      category: p.category,
      tripType: p.tripType,
      badge: p.badge || "",
      featured: p.featured,
      published: p.published,
      image: p.image,
      gallery: p.gallery.filter((url) => url !== p.image).join(", "),
      overview: p.overview,
      highlights: p.highlights.join("\n"),
      inclusions: p.inclusions.join("\n"),
      exclusions: p.exclusions.join("\n"),
      itinerary: p.itinerary,
      faqs: p.faqs,
    });
    setPkgOpen(true);
  }

  async function resumeDraft(id: string) {
    if (loadingDraft) return;
    setLoadingDraft(id);
    try {
      const result = await adminRequest<{ draft: PackageDraftData }>(
        `/api/admin/package-drafts?id=${encodeURIComponent(id)}`,
        { cache: "no-store" },
        "Could not open the package draft.",
      );
      const saved = result.draft;
      setDraft({ id: saved.id, revision: saved.revision, savedForm: saved.form });
      setPackageUpdatedAt(saved.packageUpdatedAt);
      setPkgForm(saved.form);
      setPkgSection(saved.section);
      setSaveError("");
      setPkgOpen(true);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not open the package draft.", true);
    } finally {
      setLoadingDraft(undefined);
    }
  }

  async function savePackageDraft() {
    if (editorLocked) return;
    setSavingDraft(true);
    setSaveError("");
    try {
      const id = draft?.id ?? crypto.randomUUID();
      if (!draft) setDraft({ id });
      const result = await adminRequest<{ draft: PackageDraftData }>("/api/admin/package-drafts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, revision: draft?.revision, form: pkgForm, section: pkgSection, packageUpdatedAt }),
      }, "Could not save the package draft.");
      setDraft({ id, revision: result.draft.revision, savedForm: pkgForm });
      router.refresh();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save the package draft.");
    } finally {
      setSavingDraft(false);
    }
  }

  async function saveDestination(e: FormEvent) {
    e.preventDefault();
    if (editorLocked) return;
    setSaveError("");
    setSaving(true);
    try {
      await adminRequest("/api/admin/destinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: destForm.id || undefined,
        slug: destForm.slug || slugify(destForm.name),
        name: destForm.name,
        shortDescription: destForm.shortDescription,
        description: destForm.description,
        image: destForm.image,
        startingPrice: Number(destForm.startingPrice),
        region: destForm.region,
        bestTime: destForm.bestTime,
        highlights: splitLines(destForm.highlights),
        published: destForm.published,
      }),
      }, "Destination save failed. Please try again.");
      notify(destForm.id ? "Destination updated." : "Destination added.");
      setDestOpen(false);
      router.refresh();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Destination save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function savePackage(e: FormEvent) {
    e.preventDefault();
    if (editorLocked) return;
    if (!pkgForm.destinationSlug) {
      setSaveError("Choose a destination for this package.");
      return;
    }
    setSaveError("");
    setSaving(true);
    try {
      const result = await adminRequest<{ emailsQueued: number }>("/api/admin/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: pkgForm.id || undefined,
        draft: draft?.revision ? { id: draft.id, revision: draft.revision } : undefined,
        slug: pkgForm.slug || slugify(pkgForm.name),
        name: pkgForm.name,
        destinationName: pkgForm.destinationName,
        destinationSlug:
          pkgForm.destinationSlug || slugify(pkgForm.destinationName),
        duration: pkgForm.duration,
        nights: Number(pkgForm.nights),
        days: Number(pkgForm.days),
        startingPrice: Number(pkgForm.startingPrice),
        originalPrice: pkgForm.originalPrice
          ? Number(pkgForm.originalPrice)
          : null,
        emiFrom: pkgForm.emiFrom ? Number(pkgForm.emiFrom) : null,
        rating: Number(pkgForm.rating),
        reviewCount: Number(pkgForm.reviewCount),
        hotels: splitLines(pkgForm.hotels),
        hotelOptions: pkgForm.hotelOptions,
        transportation: splitLines(pkgForm.transportation),
        importantInfo: splitLines(pkgForm.importantInfo),
        detailContent: pkgForm.detailContent,
        category: pkgForm.category,
        tripType: pkgForm.tripType,
        badge: pkgForm.badge || null,
        featured: pkgForm.featured,
        published: pkgForm.published,
        image: pkgForm.image,
        overview: pkgForm.overview,
        highlights: splitLines(pkgForm.highlights),
        gallery: [
          pkgForm.image,
          ...splitCsv(pkgForm.gallery).filter((url) => url !== pkgForm.image),
        ],
        inclusions: splitLines(pkgForm.inclusions),
        exclusions: splitLines(pkgForm.exclusions),
        itinerary: pkgForm.itinerary,
        faqs: pkgForm.faqs,
      }),
      }, "Package save failed. Please try again.");
      notify(catalogNotice(pkgForm.id ? "Package updated." : "Package added.", result.emailsQueued));
      setPkgOpen(false);
      router.refresh();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Package save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function updateCatalog(url: string, options: RequestInit, message: string) {
    try {
      const result = await adminRequest<{ emailsQueued?: number }>(url, options, "Could not save the catalog change. Please try again.");
      notify(catalogNotice(message, result.emailsQueued));
      router.refresh();
    } catch (error) {
      notify(error instanceof Error && !(error instanceof TypeError) ? error.message : "Connection lost. Please try again.", true);
    }
  }

  function deleteDestination(id: string) {
    if (!confirm("Delete this destination?")) return;
    void updateCatalog(`/api/admin/destinations?id=${encodeURIComponent(id)}`, { method: "DELETE" }, "Destination deleted.");
  }

  function deletePackage(id: string) {
    if (!confirm("Delete this package?")) return;
    void updateCatalog(`/api/admin/packages?id=${encodeURIComponent(id)}`, { method: "DELETE" }, "Package deleted.");
  }

  function patchPackage(id: string, patch: Record<string, string | number | boolean | null>) {
    void updateCatalog("/api/admin/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    }, "Package updated.");
  }

  function patchDestination(id: string, patch: Record<string, string | number | boolean>) {
    void updateCatalog("/api/admin/destinations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    }, "Destination updated.");
  }

  function packageSectionWording(group: keyof typeof packageDetailFields) {
    const fields = Object.entries(packageDetailFields[group]) as [PackageDetailField, string][];
    return (
      <details className="admin-testimonial">
        <summary className="font-semibold">Section wording</summary>
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <p className="text-sm text-slate-600 sm:col-span-2">Leave a field blank to use the shared site wording.</p>
          {fields.map(([key, label]) => (
            <Field
              key={key}
              label={label}
              value={pkgForm.detailContent.copy?.[key] ?? ""}
              placeholder={siteSettings.home.editorial.packageDetail[key]}
              textarea={key.startsWith("text")}
              maxLength={1000}
              onChange={(value) => setPkgForm((f) => ({
                ...f, detailContent: { ...f.detailContent, copy: { ...f.detailContent.copy, [key]: value } },
              }))}
            />
          ))}
        </div>
      </details>
    );
  }

  const nav = [
    { id: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
    { id: "site" as const, label: "Home & Contact", icon: Home },
    { id: "destinations" as const, label: "Destinations", icon: MapPin },
    { id: "packages" as const, label: "Packages", icon: Package },
    { id: "pricing" as const, label: "Pricing", icon: IndianRupee },
    { id: "users" as const, label: "Users", icon: Users },
  ];


  const catalogTab = nav.find((item) => item.id === tab);
  const catalogName = tab === "destinations" ? "destinations" : "packages";
  const catalogCount = tab === "destinations" ? filteredDestinations.length : filteredPackages.length;
  const catalogTools = (
    <div className="admin-catalog-tools">
      <label className="admin-catalog-search">
        <span className="sr-only">Search {catalogName}</span>
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`Search ${catalogName}…`}
          className="admin-field"
        />
      </label>
      <span className="admin-catalog-count" aria-live="polite">
        {catalogCount.toLocaleString("en-IN")} {catalogCount === 1 ? catalogName.slice(0, -1) : catalogName}
      </span>
    </div>
  );

  return (
    <div className="admin-workspace-grid">
      <aside className="admin-sidebar">
        <nav aria-label="Admin sections">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => selectTab(id)}
              aria-current={tab === id ? "page" : undefined}
            >
              <span className="admin-sidebar-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{label}</span>
              {tab === id && <ChevronRight className="admin-sidebar-mark" size={15} aria-hidden="true" />}
            </button>
          ))}
        </nav>
      </aside>

      <div className="admin-workspace-main">
        {toast ? (
          <div role={toast.error ? "alert" : "status"} className={cn(
            "rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm",
            toast.error ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800",
          )}>
            {toast.text}
          </div>
        ) : null}

        {tab === "dashboard" && (
          <>
            <AdminSectionHeader title="Dashboard" icon={LayoutDashboard} photo={siteSettings.home.hero.image}>
              <Button variant="accent" onClick={openCreatePkg}>
                <Plus size={17} aria-hidden="true" /> Add package
              </Button>
            </AdminSectionHeader>
            <dl className="admin-stat-grid" aria-label="Dashboard statistics">
              {[
                { label: "Destinations", value: stats.destinations, icon: MapPin },
                { label: "Packages", value: stats.packages, icon: Package },
                { label: "Live packages", value: stats.livePackages, icon: CheckCircle2, tone: "green" },
                { label: "Featured", value: stats.featuredPackages, icon: Star, tone: "gold" },
                { label: "Users", value: stats.users, icon: Users },
                { label: "Favourites saved", value: stats.favorites, icon: Heart, tone: "gold" },
                { label: "Travel plans", value: stats.plans, icon: Bookmark },
                { label: "Total visitors", value: stats.visitors, icon: Eye, tone: "green" },
              ].map(({ label, value, icon: Icon, tone }) => (
                <div key={label} className="admin-stat" data-tone={tone}>
                  <dt>
                    <span className="admin-stat-icon"><Icon size={17} aria-hidden="true" /></span>
                    <span>{label}</span>
                  </dt>
                  <dd>{value.toLocaleString("en-IN")}</dd>
                </div>
              ))}
            </dl>
            <div className="admin-dashboard-detail">
              <section className="admin-workspace-card" aria-labelledby="dashboard-actions">
                <h3 id="dashboard-actions">Quick actions</h3>
                <div className="admin-shortcut-list">
                  {[
                    { label: "Add destination", icon: MapPin, action: openCreateDest },
                    { label: "Manage pricing", icon: IndianRupee, action: () => selectTab("pricing") },
                    { label: "Edit home & contact", icon: Home, action: () => selectTab("site") },
                    { label: "Manage users", icon: Users, action: () => selectTab("users") },
                  ].map(({ label, icon: Icon, action }) => (
                    <button key={label} type="button" className="admin-shortcut" onClick={action}>
                      <span className="admin-action-icon"><Icon size={17} aria-hidden="true" /></span>
                      <span>{label}</span>
                      <ArrowRight className="ml-auto shrink-0 text-brand" size={15} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </section>
              <section className="admin-workspace-card" aria-labelledby="recent-packages">
                <h3 id="recent-packages"><Package size={18} aria-hidden="true" /> Recent packages</h3>
                {packages.length > 0 ? (
                  <ul className="mt-2">
                    {packages.slice(0, 5).map((pkg) => (
                      <li key={pkg.id}>
                        <button type="button" className="admin-recent" aria-label={`Edit ${pkg.name}`} onClick={() => openEditPkg(pkg)}>
                          <CatalogIdentity name={pkg.name} detail={pkg.destinationName} image={pkg.image} />
                          <span className="admin-recent-price ml-auto">{formatPrice(pkg.startingPrice)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-2 text-sm text-muted">No packages yet.</p>}
              </section>
            </div>
          </>
        )}

        {siteOpened && <div hidden={tab !== "site"}><SiteSettingsEditor initial={siteSettings} /></div>}

        {catalogTab && (tab === "destinations" || tab === "packages" || tab === "pricing") && (
          <AdminSectionHeader
            title={catalogTab.label}
            icon={catalogTab.icon}
            description={tab === "pricing" ? "Price, MRP and badge changes save when you leave a field." : undefined}
          >
            {tab !== "pricing" && (
              <Button variant="accent" onClick={tab === "destinations" ? openCreateDest : openCreatePkg}>
                <Plus size={17} aria-hidden="true" /> {tab === "destinations" ? "Add destination" : "Add package"}
              </Button>
            )}
          </AdminSectionHeader>
        )}

        {tab === "destinations" && (
          <section className="admin-catalog" aria-label="Destination list">
            {catalogTools}
            {filteredDestinations.length > 0 ? (
              <table role="table">
                <thead role="rowgroup">
                  <tr role="row">
                    {["Destination", "Region", "Starting price", "Packages", "Status", "Actions"].map((label) => (
                      <th key={label} scope="col" role="columnheader">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {filteredDestinations.map((destination) => (
                    <tr key={destination.id} role="row">
                      <td role="cell"><CatalogIdentity name={destination.name} detail={destination.slug} image={destination.image} /></td>
                      <td role="cell" data-label="Region">{destination.region}</td>
                      <td role="cell" data-label="Starting price"><span className="admin-catalog-price">{formatPrice(destination.startingPrice)}</span></td>
                      <td role="cell" data-label="Packages">{destination.packageCount}</td>
                      <td role="cell" data-label="Status">
                        <CatalogVisibility published={destination.published} onToggle={() => patchDestination(destination.id, { published: !destination.published })} />
                      </td>
                      <td role="cell" className="admin-catalog-row-actions">
                        <CatalogActions name={destination.name} onEdit={() => openEditDest(destination)} onDelete={() => deleteDestination(destination.id)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="admin-catalog-empty">No destinations found.</p>}
          </section>
        )}

        {tab === "packages" && drafts.length > 0 && (
          <section className="admin-workspace-card" aria-labelledby="package-drafts-title">
            <h3 id="package-drafts-title"><FileText size={19} aria-hidden="true" /> Package drafts</h3>
            <ul className="admin-catalog-drafts">
              {drafts.map(({ id, name, updatedAt }) => (
                <li key={id}>
                  <div className="min-w-0">
                    <p className="admin-catalog-name text-sm">{name}</p>
                    <time dateTime={updatedAt} className="admin-catalog-meta">{draftDate.format(new Date(updatedAt))}</time>
                  </div>
                  <Button variant="outline" size="sm" disabled={Boolean(loadingDraft)} onClick={() => resumeDraft(id)}>
                    <Pencil size={16} aria-hidden="true" />{loadingDraft === id ? "Opening…" : "Resume draft"}
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === "packages" && (
          <section className="admin-catalog" aria-label="Package list">
            {catalogTools}
            {filteredPackages.length > 0 ? (
              <table role="table">
                <thead role="rowgroup">
                  <tr role="row">
                    {["Package", "Destination", "Category", "Price", "Visibility", "Actions"].map((label) => (
                      <th key={label} scope="col" role="columnheader">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {filteredPackages.map((pkg) => (
                    <tr key={pkg.id} role="row">
                      <td role="cell"><CatalogIdentity name={pkg.name} detail={`${pkg.duration} · ${pkg.tripType}`} image={pkg.image} /></td>
                      <td role="cell" data-label="Destination">{pkg.destinationName}</td>
                      <td role="cell" data-label="Category" className="capitalize">{pkg.category}</td>
                      <td role="cell" data-label="Price">
                        <p className="admin-catalog-price">{formatPrice(pkg.startingPrice)}</p>
                        {pkg.originalPrice ? <small className="line-through">{formatPrice(pkg.originalPrice)}</small> : null}
                      </td>
                      <td role="cell" data-label="Visibility">
                        <div className="admin-catalog-flags">
                          <CatalogVisibility published={pkg.published} onToggle={() => patchPackage(pkg.id, { published: !pkg.published })} />
                          <button
                            type="button"
                            className="admin-catalog-flag"
                            data-tone={pkg.featured ? "featured" : undefined}
                            aria-label="Featured"
                            aria-pressed={pkg.featured}
                            title={pkg.featured ? "Remove from featured packages" : "Feature this package"}
                            onClick={() => patchPackage(pkg.id, { featured: !pkg.featured })}
                          >
                            <Star size={13} aria-hidden="true" /> {pkg.featured ? "Featured" : "Normal"}
                          </button>
                        </div>
                      </td>
                      <td role="cell" className="admin-catalog-row-actions">
                        <CatalogActions name={pkg.name} onEdit={() => openEditPkg(pkg)} onDelete={() => deletePackage(pkg.id)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="admin-catalog-empty">No packages found.</p>}
          </section>
        )}

        {tab === "pricing" && (
          <section className="admin-catalog" aria-label="Package pricing">
            {catalogTools}
            {filteredPackages.length > 0 ? (
              <table role="table">
                <thead role="rowgroup">
                  <tr role="row">
                    {["Package", "Starting price", "MRP", "Badge", "Actions"].map((label) => (
                      <th key={label} scope="col" role="columnheader">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {filteredPackages.map((pkg) => (
                    <tr key={pkg.id} role="row">
                      <td role="cell"><CatalogIdentity name={pkg.name} detail={pkg.destinationName} image={pkg.image} /></td>
                      <td role="cell" data-label="Starting price">
                        <div className="admin-pricing-input">
                          <span aria-hidden="true">₹</span>
                          <input
                            type="number"
                            aria-label={`Starting price for ${pkg.name}`}
                            defaultValue={pkg.startingPrice}
                            className="admin-field"
                            onBlur={(event) => {
                              const startingPrice = Number(event.target.value);
                              if (startingPrice !== pkg.startingPrice) patchPackage(pkg.id, { startingPrice });
                            }}
                          />
                        </div>
                      </td>
                      <td role="cell" data-label="MRP">
                        <div className="admin-pricing-input">
                          <span aria-hidden="true">₹</span>
                          <input
                            type="number"
                            aria-label={`MRP for ${pkg.name}`}
                            defaultValue={pkg.originalPrice ?? ""}
                            className="admin-field"
                            onBlur={(event) => {
                              const originalPrice = event.target.value ? Number(event.target.value) : null;
                              if (originalPrice !== pkg.originalPrice) patchPackage(pkg.id, { originalPrice });
                            }}
                          />
                        </div>
                      </td>
                      <td role="cell" data-label="Badge">
                        <input
                          aria-label={`Badge for ${pkg.name}`}
                          defaultValue={pkg.badge ?? ""}
                          placeholder="Badge"
                          className="admin-field admin-pricing-badge"
                          onBlur={(event) => {
                            const badge = event.target.value || null;
                            if (badge !== (pkg.badge ?? null)) patchPackage(pkg.id, { badge });
                          }}
                        />
                      </td>
                      <td role="cell" className="admin-catalog-row-actions">
                        <CatalogActions name={pkg.name} onEdit={() => openEditPkg(pkg)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="admin-catalog-empty">No packages found.</p>}
          </section>
        )}

        {tab === "users" && <AdminUsers users={users} currentUserId={currentUserId} onChange={notify} />}
      </div>

      <UploadActivity.Provider value={{ locked: editorLocked, onChange: setUploading }}>
      {destOpen ? (
        <Modal
          title={destForm.id ? "Edit destination" : "Add destination"}
          description={destForm.id ? destForm.name : "Create a destination for your trips."}
          onClose={() => setDestOpen(false)}
          busy={editorLocked}
          error={saveError}
          sections={["Basic details", "Cover image", "Descriptions"]}
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDestOpen(false)}
                disabled={editorLocked}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="destination-form"
                disabled={editorLocked}
              >
                <Save className="size-4" aria-hidden="true" />
                {uploading ? "Uploading…" : saving ? "Saving…" : destForm.id ? "Save destination" : "Add destination"}
              </Button>
            </>
          }
        >
          <form
            id="destination-form"
            onSubmit={saveDestination}
            className="admin-modal-form"
          >
            <fieldset disabled={editorLocked} className="admin-editor-fields">
            <Section title="Basic details">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Name"
                  value={destForm.name}
                  onChange={(v) =>
                    setDestForm((f) => ({
                      ...f,
                      name: v,
                      slug: f.id ? f.slug : slugify(v),
                    }))
                  }
                  required
                />
                <Field
                  label="Slug"
                  value={destForm.slug}
                  onChange={(v) => setDestForm((f) => ({ ...f, slug: v }))}
                  required
                />
                <Field
                  label="Region (use International for overseas)"
                  value={destForm.region}
                  onChange={(v) => setDestForm((f) => ({ ...f, region: v }))}
                  required
                />
                <Field
                  label="Best time"
                  value={destForm.bestTime}
                  onChange={(v) => setDestForm((f) => ({ ...f, bestTime: v }))}
                  required
                />
                <Field
                  label="Starting price"
                  value={destForm.startingPrice}
                  onChange={(v) =>
                    setDestForm((f) => ({ ...f, startingPrice: v }))
                  }
                  type="number"
                  required
                />
              </div>
            </Section>

            <Section title="Cover image">
              <ImageUploadField
                label="Destination cover"
                value={destForm.image}
                onChange={(v) => setDestForm((f) => ({ ...f, image: v }))}
                required
              />
            </Section>

            <Section title="Descriptions">
              <Field
                label="Short description"
                value={destForm.shortDescription}
                onChange={(v) =>
                  setDestForm((f) => ({ ...f, shortDescription: v }))
                }
                textarea
                required
              />
              <Field
                label="Full description"
                value={destForm.description}
                onChange={(v) => setDestForm((f) => ({ ...f, description: v }))}
                textarea
                required
              />
              <Field
                label="Highlights (one item per line)"
                value={destForm.highlights}
                onChange={(v) => setDestForm((f) => ({ ...f, highlights: v }))}
                textarea
              />
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={destForm.published}
                  onChange={(e) =>
                    setDestForm((f) => ({ ...f, published: e.target.checked }))
                  }
                />
                Published / Live on website
              </label>
            </Section>
            </fieldset>
          </form>
        </Modal>
      ) : null}

      {pkgOpen ? (
        <Modal
          title={pkgForm.id ? "Edit package" : "Add package"}
          description={pkgForm.id ? pkgForm.name : "Create a package with pricing, images and an itinerary."}
          onClose={() => setPkgOpen(false)}
          busy={editorLocked}
          error={saveError}
          sections={packageSections}
          initialSection={pkgSection}
          onSectionChange={setPkgSection}
          notice={draft?.savedForm === pkgForm ? "Draft saved" : undefined}
          wide
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPkgOpen(false)}
                disabled={editorLocked}
              >
                Cancel
              </Button>
              <Button type="button" variant="outline" onClick={savePackageDraft} disabled={editorLocked}>
                <FileText className="size-4" aria-hidden="true" />{savingDraft ? "Saving draft…" : "Save draft"}
              </Button>
              <Button type="submit" form="package-form" disabled={editorLocked}>
                <Save className="size-4" aria-hidden="true" />
                {uploading ? "Uploading…" : saving
                  ? "Saving…"
                  : pkgForm.id
                    ? "Save package"
                    : "Add package"}
              </Button>
            </>
          }
        >
          <form id="package-form" onSubmit={savePackage} className="admin-modal-form">
            <fieldset disabled={editorLocked} className="admin-editor-fields">
            <Section title="Basic details">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Package name"
                  value={pkgForm.name}
                  onChange={(v) =>
                    setPkgForm((f) => ({
                      ...f,
                      name: v,
                      slug: f.id ? f.slug : slugify(v),
                    }))
                  }
                  required
                />
                <Field
                  label="Slug"
                  value={pkgForm.slug}
                  onChange={(v) => setPkgForm((f) => ({ ...f, slug: v }))}
                  required
                />
                <AdminSelect
                  label="Destination"
                  value={pkgForm.destinationSlug}
                  options={[
                    { value: "", label: "Select destination", icon: MapPin },
                    ...destinations.map(({ slug, name }) => ({ value: slug, label: name, icon: MapPin })),
                  ]}
                  placeholder={pkgForm.destinationName || "Select destination"}
                  onChange={(destinationSlug) => {
                    const destination = destinations.find(({ slug }) => slug === destinationSlug);
                    setPkgForm((f) => ({
                      ...f,
                      destinationSlug,
                      destinationName: destination?.name || f.destinationName,
                    }));
                  }}
                  required
                />
                <Field
                  label="Destination name"
                  value={pkgForm.destinationName}
                  onChange={(v) =>
                    setPkgForm((f) => ({
                      ...f,
                      destinationName: v,
                      destinationSlug: f.destinationSlug || slugify(v),
                    }))
                  }
                  required
                />
              </div>
            </Section>

            <Section title="Duration & pricing">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field
                  label="Duration"
                  value={pkgForm.duration}
                  onChange={(v) => setPkgForm((f) => ({ ...f, duration: v }))}
                  required
                />
                <Field
                  label="Nights"
                  value={pkgForm.nights}
                  onChange={(v) => setPkgForm((f) => ({ ...f, nights: v }))}
                  type="number"
                  required
                />
                <Field
                  label="Days"
                  value={pkgForm.days}
                  onChange={(v) => setPkgForm((f) => ({ ...f, days: v }))}
                  type="number"
                  required
                />
                <Field
                  label="Starting price"
                  value={pkgForm.startingPrice}
                  onChange={(v) =>
                    setPkgForm((f) => ({ ...f, startingPrice: v }))
                  }
                  type="number"
                  required
                />
                <Field
                  label="MRP / original"
                  value={pkgForm.originalPrice}
                  onChange={(v) =>
                    setPkgForm((f) => ({ ...f, originalPrice: v }))
                  }
                  type="number"
                />
              </div>
            </Section>

            <Section title="Reviews & payment">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="EMI from (per month)" type="number" value={pkgForm.emiFrom} onChange={(emiFrom) => setPkgForm((f) => ({ ...f, emiFrom }))} />
                <Field label="Rating (0–5)" type="number" step="0.1" value={pkgForm.rating} onChange={(rating) => setPkgForm((f) => ({ ...f, rating }))} required />
                <Field label="Review count" type="number" value={pkgForm.reviewCount} onChange={(reviewCount) => setPkgForm((f) => ({ ...f, reviewCount }))} required />
              </div>
            </Section>

            <Section title="Category & visibility">
              <div className="grid gap-3 sm:grid-cols-3">
                <AdminSelect label="Category" value={pkgForm.category} options={categoryOptions} onChange={(category) => setPkgForm((f) => ({ ...f, category }))} />
                <AdminSelect label="Trip type" value={pkgForm.tripType} options={tripTypeOptions} onChange={(tripType) => setPkgForm((f) => ({ ...f, tripType }))} />
                <Field
                  label="Badge"
                  value={pkgForm.badge}
                  onChange={(v) => setPkgForm((f) => ({ ...f, badge: v }))}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pkgForm.featured}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, featured: e.target.checked }))
                    }
                  />
                  Featured on homepage
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pkgForm.published}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, published: e.target.checked }))
                    }
                  />
                  Published / Live
                </label>
              </div>
            </Section>

            <Section title="Images">
              <ImageUploadField
                label="Package cover"
                value={pkgForm.image}
                onChange={(v) => setPkgForm((f) => ({ ...f, image: v }))}
                required
              />
              <ImageUploadField
                label="Gallery images"
                value={pkgForm.gallery}
                onChange={(v) => setPkgForm((f) => ({ ...f, gallery: v }))}
                multiple
              />
            </Section>

            <Section title="Content">
              <Field
                label="Overview"
                value={pkgForm.overview}
                onChange={(v) => setPkgForm((f) => ({ ...f, overview: v }))}
                textarea
                required
              />
              <Field
                label="Highlights (one item per line)"
                value={pkgForm.highlights}
                onChange={(v) => setPkgForm((f) => ({ ...f, highlights: v }))}
                textarea
              />
            </Section>

            <Section title="Inclusions & exclusions">
              <Field
                label="Included in your package (one item per line)"
                value={pkgForm.inclusions}
                onChange={(v) => setPkgForm((f) => ({ ...f, inclusions: v }))}
                textarea
              />
              <Field
                label="Outside the package price (one item per line)"
                value={pkgForm.exclusions}
                onChange={(v) => setPkgForm((f) => ({ ...f, exclusions: v }))}
                textarea
              />
              {packageSectionWording("coverage")}
            </Section>

            <Section title="Hotels & transportation">
              <Field label="Hotel notes (one per line)" value={pkgForm.hotels} onChange={(hotels) => setPkgForm((f) => ({ ...f, hotels }))} textarea />
              <Field label="Transportation (one per line)" value={pkgForm.transportation} onChange={(transportation) => setPkgForm((f) => ({ ...f, transportation }))} textarea />
              {pkgForm.hotelOptions.map((hotel, index) => {
                const change = (patch: Partial<HotelOption>) => setPkgForm((f) => ({
                  ...f, hotelOptions: f.hotelOptions.map((item, i) => i === index ? { ...item, ...patch } : item),
                }));
                return (
                  <details key={index} className="admin-testimonial">
                    <summary className="font-semibold">{hotel.name || "New hotel option"}</summary>
                    <div className="space-y-3 p-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Hotel name" value={hotel.name} onChange={(name) => change({ name })} />
                        <Field label="Category" value={hotel.category} onChange={(category) => change({ category })} />
                      </div>
                      <Field label="Hotel description" value={hotel.description} onChange={(description) => change({ description })} textarea />
                      <ImageUploadField label="Hotel photo" value={hotel.image} onChange={(image) => change({ image })} />
                      <Button type="button" variant="ghost" size="sm" className="text-red-700" onClick={() =>
                        setPkgForm((f) => ({ ...f, hotelOptions: f.hotelOptions.filter((_, i) => i !== index) }))
                      }>Remove hotel</Button>
                    </div>
                  </details>
                );
              })}
              <Button type="button" variant="outline" size="sm" onClick={() => setPkgForm((f) => ({
                ...f, hotelOptions: [...f.hotelOptions, { name: "", category: "", description: "", image: "" }],
              }))}>Add hotel option</Button>
              {packageSectionWording("stays")}
            </Section>

            <Section title="Before you travel">
              <Field label="Package-specific travel notes (one per line)" value={pkgForm.importantInfo} onChange={(importantInfo) => setPkgForm((f) => ({ ...f, importantInfo }))} textarea />
              <label className="flex items-center gap-2 text-sm font-semibold text-navy">
                <input
                  type="checkbox"
                  checked={pkgForm.detailContent.checklist !== undefined}
                  onChange={({ target: { checked } }) => setPkgForm((f) => ({
                    ...f,
                    detailContent: {
                      ...f.detailContent,
                      checklist: checked ? defaultTravelChecklist(siteSettings.home.lists.tripChecklist, f.category) : undefined,
                    },
                  }))}
                />
                Customize the checklist for this package
              </label>
              {pkgForm.detailContent.checklist?.map((item, index) => (
                <div key={index} className="space-y-3 rounded-xl border border-slate-200 p-3">
                  <Field label={`Checklist item ${index + 1} title`} value={item.title} required maxLength={160} onChange={(title) => setPkgForm((f) => ({
                    ...f, detailContent: { ...f.detailContent, checklist: f.detailContent.checklist?.map((row, i) => i === index ? { ...row, title } : row) },
                  }))} />
                  <Field label={`Checklist item ${index + 1} description`} value={item.description} textarea maxLength={2000} onChange={(description) => setPkgForm((f) => ({
                    ...f, detailContent: { ...f.detailContent, checklist: f.detailContent.checklist?.map((row, i) => i === index ? { ...row, description } : row) },
                  }))} />
                  <Button type="button" variant="ghost" size="sm" className="text-red-700" onClick={() => setPkgForm((f) => ({
                    ...f, detailContent: { ...f.detailContent, checklist: f.detailContent.checklist?.filter((_, i) => i !== index) },
                  }))}>Remove checklist item</Button>
                </div>
              ))}
              {pkgForm.detailContent.checklist && (
                <Button type="button" variant="outline" size="sm" disabled={pkgForm.detailContent.checklist.length >= 30} onClick={() => setPkgForm((f) => ({
                  ...f, detailContent: { ...f.detailContent, checklist: [...(f.detailContent.checklist ?? []), { title: "", description: "" }] },
                }))}>Add checklist item</Button>
              )}
              {packageSectionWording("travel")}
            </Section>

            <Section title="Day-by-day itinerary">
              <div className="space-y-3">
                {pkgForm.itinerary.map((day, index) => (
                  <div
                    key={`day-${index}`}
                    className="rounded-xl border border-border bg-white p-3"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-brand">
                        Day {day.day}
                      </p>
                      <button
                        type="button"
                        className="text-xs font-medium text-red-600 hover:underline"
                        onClick={() =>
                          setPkgForm((f) => ({
                            ...f,
                            itinerary: f.itinerary
                              .filter((_, i) => i !== index)
                              .map((item, i) => ({ ...item, day: i + 1 })),
                          }))
                        }
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-2">
                      <input
                        className="form-control"
                        value={day.title}
                        placeholder="Day title"
                        onChange={(e) =>
                          setPkgForm((f) => ({
                            ...f,
                            itinerary: f.itinerary.map((item, i) =>
                              i === index
                                ? { ...item, title: e.target.value }
                                : item,
                            ),
                          }))
                        }
                      />
                      <textarea
                        className="form-control"
                        rows={2}
                        value={day.description}
                        placeholder="Day description"
                        onChange={(e) =>
                          setPkgForm((f) => ({
                            ...f,
                            itinerary: f.itinerary.map((item, i) =>
                              i === index
                                ? { ...item, description: e.target.value }
                                : item,
                            ),
                          }))
                        }
                      />
                      <ImageUploadField
                        label={`Day ${day.day} photo`}
                        value={day.image || ""}
                        onChange={(image) => setPkgForm((f) => ({
                          ...f, itinerary: f.itinerary.map((item, i) => i === index ? { ...item, image } : item),
                        }))}
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="rounded-xl border border-dashed border-brand/40 px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-soft"
                  onClick={() =>
                    setPkgForm((f) => ({
                      ...f,
                      itinerary: [
                        ...f.itinerary,
                        {
                          day: f.itinerary.length + 1,
                          title: "",
                          description: "",
                        },
                      ],
                    }))
                  }
                >
                  + Add day
                </button>
              </div>
            </Section>

            <Section title="FAQs">
              <div className="space-y-3">
                {pkgForm.faqs.map((faq, index) => (
                  <div
                    key={`faq-${index}`}
                    className="rounded-xl border border-border bg-white p-3"
                  >
                    <div className="mb-2 flex justify-end">
                      <button
                        type="button"
                        className="text-xs font-medium text-red-600 hover:underline"
                        onClick={() =>
                          setPkgForm((f) => ({
                            ...f,
                            faqs: f.faqs.filter((_, i) => i !== index),
                          }))
                        }
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-2">
                      <input
                        className="form-control"
                        value={faq.question}
                        placeholder="Question"
                        onChange={(e) =>
                          setPkgForm((f) => ({
                            ...f,
                            faqs: f.faqs.map((item, i) =>
                              i === index
                                ? { ...item, question: e.target.value }
                                : item,
                            ),
                          }))
                        }
                      />
                      <textarea
                        className="form-control"
                        rows={2}
                        value={faq.answer}
                        placeholder="Answer"
                        onChange={(e) =>
                          setPkgForm((f) => ({
                            ...f,
                            faqs: f.faqs.map((item, i) =>
                              i === index
                                ? { ...item, answer: e.target.value }
                                : item,
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="rounded-xl border border-dashed border-brand/40 px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-soft"
                  onClick={() =>
                    setPkgForm((f) => ({
                      ...f,
                      faqs: [...f.faqs, { question: "", answer: "" }],
                    }))
                  }
                >
                  + Add FAQ
                </button>
              </div>
            </Section>
            </fieldset>
          </form>
        </Modal>
      ) : null}
      </UploadActivity.Provider>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section data-section={slugify(title)} className="admin-modal-section">
      <h3 className="mb-3 text-sm font-bold text-navy">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Modal<T extends string>({
  title,
  description,
  busy,
  error,
  sections,
  initialSection,
  onSectionChange,
  notice,
  onClose,
  children,
  footer,
  wide = false,
}: {
  title: string;
  description: string;
  busy: boolean;
  error: string;
  sections: readonly T[];
  initialSection?: T;
  onSectionChange?: (section: T) => void;
  notice?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
  wide?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const [initial] = useState(initialSection ?? sections[0]);
  const [activeSection, setActiveSection] = useState(initial);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    contentRef.current?.querySelector(`[data-section="${slugify(initial)}"]`)?.scrollIntoView({ block: "start", behavior: "instant" });
    sectionsRef.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    return () => dialog?.close();
  }, [initial]);

  return (
    <dialog
      ref={dialogRef}
      className={cn("admin-dialog", wide && "admin-dialog-wide")}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="admin-dialog-header">
        <div className="min-w-0">
          <h2 id={titleId}>{title}</h2>
          <p>{description}</p>
        </div>
        <button type="button" className="admin-dialog-close" onClick={onClose} disabled={busy} aria-label="Close editor">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <nav ref={sectionsRef} className="admin-editor-nav" aria-label="Editor sections">
        {sections.map((title) => (
          <button key={title} type="button" className="admin-editor-jump" aria-pressed={activeSection === title} onClick={() => {
            setActiveSection(title);
            onSectionChange?.(title);
            contentRef.current?.querySelector(`[data-section="${slugify(title)}"]`)?.scrollIntoView({ block: "start" });
          }}>
            {title}
          </button>
        ))}
      </nav>
      <div ref={contentRef} className="admin-dialog-body">{children}</div>
      <div className="admin-dialog-footer">
        {error && <p role="alert" className="mr-auto text-sm text-red-700">{error}</p>}
        {!error && notice && <p role="status" className="mr-auto text-sm font-semibold text-emerald-700">{notice}</p>}
        {footer}
      </div>
    </dialog>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  required,
  textarea,
  type = "text",
  step,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
  required?: boolean;
  textarea?: boolean;
  type?: string;
  step?: string;
}) {
  const id = useId();
  return (
    <div className={cn("form-field", textarea && "form-field-tall")}>
      <label htmlFor={id}>{label}</label>
      {textarea ? (
        <textarea
          id={id}
          className="form-control"
          rows={3}
          placeholder={placeholder}
          maxLength={maxLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
      ) : (
        <input
          id={id}
          type={type}
          step={step}
          placeholder={placeholder}
          maxLength={maxLength}
          className="form-control"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
      )}
    </div>
  );
}
