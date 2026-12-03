"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileText,
  Home,
  ImageIcon,
  MessageSquareQuote,
  Newspaper,
  PanelBottom,
  Plus,
  Save,
  Share2,
  Shield,
  Sparkles,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import Button from "@/components/Button";
import { cn } from "@/lib/utils";
import ImageField, { UploadActivity } from "./ImageUploadField";
import { adminRequest } from "./admin-request";
import EditorialEditor from "./EditorialEditor";
import AdminSelect from "./AdminSelect";
import AdminIconPicker from "./AdminIconPicker";
import AdminSectionHeader from "./AdminSectionHeader";
import type { Testimonial } from "@/types";
import type {
  HomeContent,
  HomeEvent,
  HomeExperience,
  HomeStory,
  SiteCompany,
  SiteSettingsData,
} from "@/lib/site-settings";

function Field({
  label,
  value,
  onChange,
  textarea,
  type = "text",
  required,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
  type?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          {label}
          {required ? <span className="text-brand"> *</span> : null}
        </span>
        {hint ? <span className="text-[11px] font-medium text-slate-400">{hint}</span> : null}
      </span>
      {textarea ? (
        <textarea
          className="admin-field min-h-[96px]"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
      ) : (
        <input
          type={type}
          className="admin-field"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
      )}
    </label>
  );
}

function Section({
  id,
  title,
  description,
  icon: Icon,
  children,
  actions,
  grid = true,
}: {
  id?: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  actions?: React.ReactNode;
  grid?: boolean;
}) {
  return (
    <section
      id={id}
      className="admin-cms-card overflow-hidden"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-brand-soft/40 px-5 py-4">
        <div className="flex min-w-0 items-start gap-3">
          {Icon ? (
            <span className="admin-action-icon">
              <Icon size={16} aria-hidden="true" />
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-slate-900">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-sm text-slate-500">{description}</p>
            ) : null}
          </div>
        </div>
        {actions}
      </div>
      <div className={cn("p-5", grid ? "grid gap-4 md:grid-cols-2" : "space-y-4")}>
        {children}
      </div>
    </section>
  );
}

const PANELS = [
  { id: "brand", label: "Brand & contact", icon: Building2 },
  { id: "homepage", label: "Homepage", icon: Home },
  { id: "experiences", label: "Experiences", icon: Sparkles },
  { id: "enquiries", label: "Enquiries", icon: Share2 },
  { id: "trust", label: "Trust & services", icon: Shield },
  { id: "reviews", label: "Reviews", icon: MessageSquareQuote },
  { id: "footer", label: "Footer", icon: PanelBottom },
  { id: "pages", label: "Pages & menus", icon: FileText },
] as const;

const ratingOptions = [5, 4, 3, 2, 1].map((rating) => ({
  value: String(rating), label: `${rating} / 5`, icon: Star,
}));

type EditorPanel = (typeof PANELS)[number]["id"];

export default function SiteSettingsEditor({
  initial,
}: {
  initial: SiteSettingsData;
}) {
  const router = useRouter();
  const [company, setCompany] = useState<SiteCompany>(initial.company);
  const [home, setHome] = useState<HomeContent>(initial.home);
  const [saved, setSaved] = useState(initial);
  const [activePanel, setActivePanel] = useState<EditorPanel>("brand");
  const [newTestimonial, setNewTestimonial] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saveError, setSaveError] = useState("");
  const locked = uploading || saving;
  const dirty = company !== saved.company || home !== saved.home;

  useEffect(() => {
    if (!dirty && !locked) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, locked]);

  function setCompanyField<K extends keyof SiteCompany>(key: K, value: SiteCompany[K]) {
    setCompany((prev) => ({ ...prev, [key]: value }));
  }

  function setSocial(key: keyof SiteCompany["social"], value: string) {
    setCompany((prev) => ({
      ...prev,
      social: { ...prev.social, [key]: value },
    }));
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (locked || !dirty) return;
    setSaving(true);
    setSaveError("");
    try {
      const { settings } = await adminRequest<{ settings: SiteSettingsData }>("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, home, updatedAt: saved.updatedAt }),
      }, "Changes could not be saved. Please try again.");
      setSaved({ company, home, updatedAt: settings.updatedAt });
      router.refresh();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Changes could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  function updateTestimonial(id: string, patch: Partial<Testimonial>) {
    setHome((current) => ({
      ...current,
      testimonials: {
        ...current.testimonials,
        items: current.testimonials.items.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      },
    }));
  }

  function addTestimonial() {
    const id = `t-${Date.now()}`;
    setNewTestimonial(id);
    setHome((current) => ({
      ...current,
      testimonials: {
        ...current.testimonials,
        items: [
          ...current.testimonials.items,
          { id, name: "Traveller", location: "India", rating: 5, trip: "Holiday package", review: "", image: "" },
        ],
      },
    }));
  }

  function updateExperience(index: number, patch: Partial<HomeExperience>) {
    setHome((prev) => {
      const items = [...prev.thingsToDo.items];
      items[index] = { ...items[index], ...patch };
      return { ...prev, thingsToDo: { ...prev.thingsToDo, items } };
    });
  }

  function updateStory(index: number, patch: Partial<HomeStory>) {
    setHome((prev) => {
      const stories = [...prev.getInspired.stories];
      stories[index] = { ...stories[index], ...patch };
      return { ...prev, getInspired: { ...prev.getInspired, stories } };
    });
  }

  return (
    <UploadActivity.Provider value={{ locked, onChange: setUploading }}>
    <form
      onSubmit={onSave}
      className="admin-cms-form"
      onInvalidCapture={(event) => {
        const field = event.target;
        if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
        const panel = field.closest<HTMLElement>("[data-editor-panel]")?.dataset.editorPanel;
        if (panel && panel !== activePanel) {
          setActivePanel(panel as EditorPanel);
          requestAnimationFrame(() => field.reportValidity());
        }
      }}
    >
      <AdminSectionHeader
        title="Home & Contact"
        icon={Home}
        description="Edit the homepage, contact details and site menus."
      />
      <div className="admin-cms-toolbar">
        <div className="admin-cms-save">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-700" role="status">
            {!dirty && !locked && <CheckCircle2 className="size-4 text-emerald-700" aria-hidden="true" />}
            {uploading ? "Uploading image…" : saving ? "Saving changes…" : dirty ? "Unsaved changes" : "All changes saved"}
          </p>
          <Button type="submit" size="sm" disabled={locked || !dirty}>
            <Save className="size-4" aria-hidden="true" /> Save changes
          </Button>
        </div>
        <nav className="admin-editor-nav" aria-label="Site content sections">
          {PANELS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={activePanel === id}
              className="admin-editor-jump"
              onClick={(event) => {
                if (activePanel === id) return;
                setActivePanel(id);
                const form = event.currentTarget.form;
                if (form && form.getBoundingClientRect().top < 0) {
                  form.scrollIntoView({ block: "start" });
                }
              }}
            >
              <Icon size={15} aria-hidden="true" /> {label}
            </button>
          ))}
        </nav>
        {saveError && <p className="admin-cms-error" role="alert">{saveError}</p>}
      </div>
      <fieldset disabled={locked} className="admin-editor-fields">
      <div data-editor-panel="brand" hidden={activePanel !== "brand"}>

      <Section
        id="brand"
        title="Brand & contact"
        description="Phone, email, WhatsApp and office details shown across the site."
        icon={Building2}
      >
        <Field
          label="Brand name"
          value={company.name}
          onChange={(v) => setCompanyField("name", v)}
          required
        />
        <Field
          label="Tagline"
          value={company.tagline}
          onChange={(v) => setCompanyField("tagline", v)}
          required
        />
        <div className="md:col-span-2">
          <Field
            label="Company description"
            value={company.description}
            onChange={(v) => setCompanyField("description", v)}
            textarea
            required
          />
        </div>
        <Field
          label="Phone (display)"
          value={company.phone}
          onChange={(v) => setCompanyField("phone", v)}
          required
          hint="Shown in header"
        />
        <Field
          label="Phone (tel link digits)"
          value={company.phoneRaw}
          onChange={(v) => setCompanyField("phoneRaw", v)}
          required
          hint="Digits only"
        />
        <Field
          label="Email"
          value={company.email}
          onChange={(v) => setCompanyField("email", v)}
          type="email"
          required
        />
        <Field
          label="WhatsApp number"
          value={company.whatsapp}
          onChange={(v) => setCompanyField("whatsapp", v)}
          required
          hint="Country code, no +"
        />
        <div className="md:col-span-2">
          <Field
            label="Address"
            value={company.address}
            onChange={(v) => setCompanyField("address", v)}
            textarea
            required
          />
        </div>
        <Field
          label="Working hours"
          value={company.workingHours}
          onChange={(v) => setCompanyField("workingHours", v)}
          required
        />
      </Section>

      <Section
        id="logos"
        title="Logos & brand images"
        description="Upload from your computer or paste an image URL."
        icon={ImageIcon}
      >
        <ImageField
          label="Logo URL"
          value={company.logo}
          onChange={(v) => setCompanyField("logo", v)}
        />
        <ImageField
          label="Logo mark / square"
          value={company.logoMark}
          onChange={(v) => setCompanyField("logoMark", v)}
        />
        <ImageField
          label="Favicon"
          value={company.favicon}
          onChange={(v) => setCompanyField("favicon", v)}
        />
      </Section>

      <Section
        id="social"
        title="Social media"
        description="Footer and share destination links."
        icon={Share2}
      >
        <Field
          label="Facebook URL"
          value={company.social.facebook}
          onChange={(v) => setSocial("facebook", v)}
        />
        <Field
          label="Instagram URL"
          value={company.social.instagram}
          onChange={(v) => setSocial("instagram", v)}
        />
        <Field
          label="Twitter / X URL"
          value={company.social.twitter}
          onChange={(v) => setSocial("twitter", v)}
        />
        <Field
          label="YouTube URL"
          value={company.social.youtube}
          onChange={(v) => setSocial("youtube", v)}
        />
      </Section>

      </div>
      <div data-editor-panel="homepage" hidden={activePanel !== "homepage"}>
      <Section
        id="hero"
        title="Home hero"
        description="Fallback image alt text (slideshow images are managed below)."
        icon={ImageIcon}
      >
        <ImageField
          label="Fallback hero image"
          value={home.hero.image}
          onChange={(v) =>
            setHome((prev) => ({ ...prev, hero: { ...prev.hero, image: v } }))
          }
        />
        <Field
          label="Hero image alt text"
          value={home.hero.alt}
          onChange={(v) =>
            setHome((prev) => ({ ...prev, hero: { ...prev.hero, alt: v } }))
          }
        />
      </Section>

      <Section
        id="promo"
        title="Promo slideshow"
        description="Automatic homepage slideshow — add/edit seasonal package promos anytime."
        icon={ImageIcon}
      >
        <div className="flex justify-end">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand/30 bg-brand-soft px-3 py-2 text-sm font-semibold text-brand"
            onClick={() =>
              setHome((p) => ({
                ...p,
                promoSlides: [
                  ...(p.promoSlides || []),
                  {
                    id: `promo-${Date.now()}`,
                    title: "New promo",
                    description: "Short seasonal offer description",
                    tag: "This season",
                    href: "/packages?category=international",
                    image:
                      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=2000&q=85",
                  },
                ],
              }))
            }
          >
            <Plus className="h-4 w-4" />
            Add promo slide
          </button>
        </div>
        <div className="space-y-4">
          {(home.promoSlides || []).map((slide, index) => (
            <div
              key={slide.id}
              className="rounded-2xl border border-stone-200 bg-white p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-brand">
                  Slide {index + 1}
                </p>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  onClick={() =>
                    setHome((p) => ({
                      ...p,
                      promoSlides: p.promoSlides.filter((_, i) => i !== index),
                    }))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Field
                  label="Title"
                  value={slide.title}
                  onChange={(v) =>
                    setHome((p) => {
                      const promoSlides = [...p.promoSlides];
                      promoSlides[index] = { ...promoSlides[index], title: v };
                      return { ...p, promoSlides };
                    })
                  }
                />
                <Field
                  label="Tag"
                  value={slide.tag}
                  onChange={(v) =>
                    setHome((p) => {
                      const promoSlides = [...p.promoSlides];
                      promoSlides[index] = { ...promoSlides[index], tag: v };
                      return { ...p, promoSlides };
                    })
                  }
                />
                <Field
                  label="Link URL"
                  value={slide.href}
                  onChange={(v) =>
                    setHome((p) => {
                      const promoSlides = [...p.promoSlides];
                      promoSlides[index] = { ...promoSlides[index], href: v };
                      return { ...p, promoSlides };
                    })
                  }
                />
                <ImageField
                  label="Slide image"
                  value={slide.image}
                  onChange={(v) =>
                    setHome((p) => {
                      const promoSlides = [...p.promoSlides];
                      promoSlides[index] = { ...promoSlides[index], image: v };
                      return { ...p, promoSlides };
                    })
                  }
                />
              </div>
              <div className="mt-3">
                <Field
                  label="Description"
                  value={slide.description}
                  textarea
                  onChange={(v) =>
                    setHome((p) => {
                      const promoSlides = [...p.promoSlides];
                      promoSlides[index] = {
                        ...promoSlides[index],
                        description: v,
                      };
                      return { ...p, promoSlides };
                    })
                  }
                />
              </div>
            </div>
          ))}
          {(home.promoSlides || []).length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-300 px-4 py-6 text-center text-sm text-muted">
              No promo slides yet. Add one to start the homepage slideshow.
            </p>
          ) : null}
        </div>
      </Section>

      <Section
        id="events"
        title="Home events"
        description="Upcoming and previous events shown on the homepage."
        icon={CalendarDays}
      >
        <EventEditorBlock
          title="Upcoming events"
          events={home.upcomingEvents || []}
          onChange={(upcomingEvents) =>
            setHome((p) => ({ ...p, upcomingEvents }))
          }
        />
        <EventEditorBlock
          title="Previous events"
          events={home.previousEvents || []}
          onChange={(previousEvents) =>
            setHome((p) => ({ ...p, previousEvents }))
          }
        />
      </Section>

      <Section
        id="sections"
        title="Destination section copy"
        description="Headlines for International and India blocks."
        icon={Newspaper}
      >
        <Field
          label="International eyebrow"
          value={home.international.eyebrow}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              international: { ...p.international, eyebrow: v },
            }))
          }
        />
        <Field
          label="International title"
          value={home.international.title}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              international: { ...p.international, title: v },
            }))
          }
        />
        <div className="md:col-span-2">
          <Field
            label="International description"
            value={home.international.description}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                international: { ...p.international, description: v },
              }))
            }
            textarea
          />
        </div>
        <Field
          label="India eyebrow"
          value={home.india.eyebrow}
          onChange={(v) =>
            setHome((p) => ({ ...p, india: { ...p.india, eyebrow: v } }))
          }
        />
        <Field
          label="India title"
          value={home.india.title}
          onChange={(v) =>
            setHome((p) => ({ ...p, india: { ...p.india, title: v } }))
          }
        />
        <div className="md:col-span-2">
          <Field
            label="India description"
            value={home.india.description}
            onChange={(v) =>
              setHome((p) => ({ ...p, india: { ...p.india, description: v } }))
            }
            textarea
          />
        </div>
      </Section>

      </div>
      <div data-editor-panel="experiences" hidden={activePanel !== "experiences"}>
      <Section
        id="stories"
        title="Things to do cards"
        description="Experience tiles with image, tag and link."
        icon={Sparkles}
        grid={false}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-slate-200 bg-white"
            onClick={() =>
              setHome((p) => ({
                ...p,
                thingsToDo: {
                  ...p.thingsToDo,
                  items: [
                    ...p.thingsToDo.items,
                    {
                      id: `exp-${Date.now()}`,
                      tag: "New",
                      title: "New experience",
                      href: "/packages",
                      image:
                        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="h-4 w-4" /> Add card
          </Button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Section eyebrow"
            value={home.thingsToDo.eyebrow}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                thingsToDo: { ...p.thingsToDo, eyebrow: v },
              }))
            }
          />
          <Field
            label="Section title"
            value={home.thingsToDo.title}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                thingsToDo: { ...p.thingsToDo, title: v },
              }))
            }
          />
        </div>
        <div className="space-y-3">
          {home.thingsToDo.items.map((item, index) => (
            <div
              key={item.id}
              className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-2"
            >
              <Field
                label="Tag"
                value={item.tag}
                onChange={(v) => updateExperience(index, { tag: v })}
              />
              <Field
                label="Title"
                value={item.title}
                onChange={(v) => updateExperience(index, { title: v })}
              />
              <Field
                label="Link href"
                value={item.href}
                onChange={(v) => updateExperience(index, { href: v })}
              />
              <ImageField
                label="Image"
                value={item.image}
                onChange={(v) => updateExperience(index, { image: v })}
              />
              <div className="md:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-red-200 text-red-600 hover:border-red-300 hover:text-red-700"
                  onClick={() =>
                    setHome((p) => ({
                      ...p,
                      thingsToDo: {
                        ...p.thingsToDo,
                        items: p.thingsToDo.items.filter((_, i) => i !== index),
                      },
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4" /> Remove card
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Get inspired stories"
        description="Featured inspiration grid on the homepage."
        icon={MessageSquareQuote}
        grid={false}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-slate-200 bg-white"
            onClick={() =>
              setHome((p) => ({
                ...p,
                getInspired: {
                  ...p.getInspired,
                  stories: [
                    ...p.getInspired.stories,
                    {
                      id: `story-${Date.now()}`,
                      tag: "Story",
                      title: "New inspiration story",
                      href: "/destinations",
                      image:
                        "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=80",
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="h-4 w-4" /> Add story
          </Button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Section eyebrow"
            value={home.getInspired.eyebrow}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                getInspired: { ...p.getInspired, eyebrow: v },
              }))
            }
          />
          <Field
            label="Section title"
            value={home.getInspired.title}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                getInspired: { ...p.getInspired, title: v },
              }))
            }
          />
        </div>
        <div className="space-y-3">
          {home.getInspired.stories.map((story, index) => (
            <div
              key={story.id}
              className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-2"
            >
              <Field
                label="Tag"
                value={story.tag}
                onChange={(v) => updateStory(index, { tag: v })}
              />
              <Field
                label="Title"
                value={story.title}
                onChange={(v) => updateStory(index, { title: v })}
              />
              <Field
                label="Link href"
                value={story.href}
                onChange={(v) => updateStory(index, { href: v })}
              />
              <label className="flex items-center gap-2 self-end rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[var(--brand)]"
                  checked={Boolean(story.featured)}
                  onChange={(e) =>
                    updateStory(index, { featured: e.target.checked })
                  }
                />
                Featured large card
              </label>
              <div className="md:col-span-2">
                <ImageField
                  label="Image"
                  value={story.image}
                  onChange={(v) => updateStory(index, { image: v })}
                />
              </div>
              <div className="md:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-red-200 text-red-600 hover:border-red-300 hover:text-red-700"
                  onClick={() =>
                    setHome((p) => ({
                      ...p,
                      getInspired: {
                        ...p.getInspired,
                        stories: p.getInspired.stories.filter(
                          (_, i) => i !== index,
                        ),
                      },
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4" /> Remove story
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      </div>
      <div data-editor-panel="enquiries" hidden={activePanel !== "enquiries"}>
      <Section
        title="Enquiry / quote section"
        description="Copy next to the free quote form."
        icon={Newspaper}
      >
        <Field
          label="Eyebrow"
          value={home.enquiry.eyebrow}
          onChange={(v) =>
            setHome((p) => ({ ...p, enquiry: { ...p.enquiry, eyebrow: v } }))
          }
        />
        <Field
          label="Title"
          value={home.enquiry.title}
          onChange={(v) =>
            setHome((p) => ({ ...p, enquiry: { ...p.enquiry, title: v } }))
          }
        />
        <div className="md:col-span-2">
          <Field
            label="Body"
            value={home.enquiry.body}
            onChange={(v) =>
              setHome((p) => ({ ...p, enquiry: { ...p.enquiry, body: v } }))
            }
            textarea
          />
        </div>
        <div className="md:col-span-2">
          <Field
            label="Bullets (one per line)"
            value={home.enquiry.bullets.join("\n")}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                enquiry: {
                  ...p.enquiry,
                  bullets: v
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                },
              }))
            }
            textarea
          />
        </div>
      </Section>

      <Section
        title="Customize trip CTA"
        description="DIY holiday banner above Why Choose Us."
        icon={Sparkles}
      >
        <Field
          label="Eyebrow"
          value={home.customizeCta.eyebrow}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              customizeCta: { ...p.customizeCta, eyebrow: v },
            }))
          }
        />
        <Field
          label="Title"
          value={home.customizeCta.title}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              customizeCta: { ...p.customizeCta, title: v },
            }))
          }
        />
        <div className="md:col-span-2">
          <Field
            label="Body"
            value={home.customizeCta.body}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                customizeCta: { ...p.customizeCta, body: v },
              }))
            }
            textarea
          />
        </div>
      </Section>

      </div>
      <div data-editor-panel="trust" hidden={activePanel !== "trust"}>
      <section className="admin-cms-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Why choose us</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setHome((p) => ({
                ...p,
                whyChooseUs: {
                  ...p.whyChooseUs,
                  items: [
                    ...p.whyChooseUs.items,
                    {
                      title: "New highlight",
                      description: "Describe this benefit.",
                      icon: "Sparkles",
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="h-4 w-4" /> Add item
          </Button>
        </div>
        <div className="mb-4 grid gap-4 md:grid-cols-2">
          <Field
            label="Eyebrow"
            value={home.whyChooseUs.eyebrow}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                whyChooseUs: { ...p.whyChooseUs, eyebrow: v },
              }))
            }
          />
          <Field
            label="Title"
            value={home.whyChooseUs.title}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                whyChooseUs: { ...p.whyChooseUs, title: v },
              }))
            }
          />
          <div className="md:col-span-2">
            <Field
              label="Description"
              value={home.whyChooseUs.description}
              onChange={(v) =>
                setHome((p) => ({
                  ...p,
                  whyChooseUs: { ...p.whyChooseUs, description: v },
                }))
              }
              textarea
            />
          </div>
        </div>
        <div className="space-y-3">
          {home.whyChooseUs.items.map((item, index) => (
            <div
              key={`${item.title}-${index}`}
              className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-3"
            >
              <Field
                label="Title"
                value={item.title}
                onChange={(v) =>
                  setHome((p) => {
                    const items = [...p.whyChooseUs.items];
                    items[index] = { ...items[index], title: v };
                    return {
                      ...p,
                      whyChooseUs: { ...p.whyChooseUs, items },
                    };
                  })
                }
              />
              <AdminIconPicker
                value={item.icon}
                onChange={(v) =>
                  setHome((p) => {
                    const items = [...p.whyChooseUs.items];
                    items[index] = { ...items[index], icon: v };
                    return {
                      ...p,
                      whyChooseUs: { ...p.whyChooseUs, items },
                    };
                  })
                }
              />
              <div className="md:col-span-3">
                <Field
                  label="Description"
                  value={item.description}
                  onChange={(v) =>
                    setHome((p) => {
                      const items = [...p.whyChooseUs.items];
                      items[index] = { ...items[index], description: v };
                      return {
                        ...p,
                        whyChooseUs: { ...p.whyChooseUs, items },
                      };
                    })
                  }
                  textarea
                />
              </div>
              <div className="md:col-span-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setHome((p) => ({
                      ...p,
                      whyChooseUs: {
                        ...p.whyChooseUs,
                        items: p.whyChooseUs.items.filter((_, i) => i !== index),
                      },
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_0_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.18)]">
        <h2 className="mb-4 text-lg font-bold">Trust stats</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {home.trustStats.map((stat, index) => (
            <div
              key={`${stat.label}-${index}`}
              className="grid gap-2 rounded-xl border border-border bg-surface p-3"
            >
              <Field
                label="Value"
                value={stat.value}
                onChange={(v) =>
                  setHome((p) => {
                    const trustStats = [...p.trustStats];
                    trustStats[index] = { ...trustStats[index], value: v };
                    return { ...p, trustStats };
                  })
                }
              />
              <Field
                label="Label"
                value={stat.label}
                onChange={(v) =>
                  setHome((p) => {
                    const trustStats = [...p.trustStats];
                    trustStats[index] = { ...trustStats[index], label: v };
                    return { ...p, trustStats };
                  })
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section className="scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_0_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.18)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Home services cards</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setHome((p) => ({
                ...p,
                services: {
                  ...p.services,
                  items: [
                    ...p.services.items,
                    {
                      id: `svc-${Date.now()}`,
                      title: "New service",
                      description: "Describe this service.",
                      icon: "Map",
                    },
                  ],
                },
              }))
            }
          >
            <Plus className="h-4 w-4" /> Add service
          </Button>
        </div>
        <div className="mb-4 grid gap-4 md:grid-cols-2">
          <Field
            label="Eyebrow"
            value={home.services.eyebrow}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                services: { ...p.services, eyebrow: v },
              }))
            }
          />
          <Field
            label="Title"
            value={home.services.title}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                services: { ...p.services, title: v },
              }))
            }
          />
          <div className="md:col-span-2">
            <Field
              label="Description"
              value={home.services.description}
              onChange={(v) =>
                setHome((p) => ({
                  ...p,
                  services: { ...p.services, description: v },
                }))
              }
              textarea
            />
          </div>
        </div>
        <div className="space-y-3">
          {home.services.items.map((item, index) => (
            <div
              key={item.id}
              className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-2"
            >
              <Field
                label="Title"
                value={item.title}
                onChange={(v) =>
                  setHome((p) => {
                    const items = [...p.services.items];
                    items[index] = { ...items[index], title: v };
                    return { ...p, services: { ...p.services, items } };
                  })
                }
              />
              <AdminIconPicker
                value={item.icon}
                onChange={(v) =>
                  setHome((p) => {
                    const items = [...p.services.items];
                    items[index] = { ...items[index], icon: v };
                    return { ...p, services: { ...p.services, items } };
                  })
                }
              />
              <div className="md:col-span-2">
                <Field
                  label="Description"
                  value={item.description}
                  onChange={(v) =>
                    setHome((p) => {
                      const items = [...p.services.items];
                      items[index] = { ...items[index], description: v };
                      return { ...p, services: { ...p.services, items } };
                    })
                  }
                  textarea
                />
              </div>
              <div className="md:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setHome((p) => ({
                      ...p,
                      services: {
                        ...p.services,
                        items: p.services.items.filter((_, i) => i !== index),
                      },
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      </div>
      <div data-editor-panel="reviews" hidden={activePanel !== "reviews"}>
      <Section title="Testimonials section copy" icon={MessageSquareQuote}>
        <Field
          label="Eyebrow"
          value={home.testimonials.eyebrow}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              testimonials: { ...p.testimonials, eyebrow: v },
            }))
          }
        />
        <Field
          label="Title"
          value={home.testimonials.title}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              testimonials: { ...p.testimonials, title: v },
            }))
          }
        />
        <div className="md:col-span-2">
          <Field
            label="Description"
            value={home.testimonials.description}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                testimonials: { ...p.testimonials, description: v },
              }))
            }
            textarea
          />
        </div>
      </Section>

      <Section
        id="testimonials"
        title="Testimonials"
        description="Open a review to change the traveller photo, rating or review."
        icon={MessageSquareQuote}
        grid={false}
        actions={
          <Button type="button" variant="outline" size="sm" onClick={addTestimonial}>
            <Plus className="size-4" aria-hidden="true" /> Add testimonial
          </Button>
        }
      >
        {home.testimonials.items.length === 0 && (
          <p className="text-sm text-slate-600">No testimonials yet.</p>
        )}
        {home.testimonials.items.map((testimonial) => (
          <details
            key={testimonial.id}
            name="testimonial-editor"
            className="admin-testimonial"
            open={newTestimonial === testimonial.id || undefined}
          >
            <summary>
              <span className="admin-testimonial-icon"><MessageSquareQuote className="size-4" aria-hidden="true" /></span>
              <span className="min-w-0">
                <strong className="block truncate">{testimonial.name || "Traveller"}</strong>
                <span className="block truncate text-xs text-slate-600">{testimonial.trip || "Trip details"}</span>
              </span>
              <span className="ml-auto shrink-0 text-xs font-semibold text-slate-600">{testimonial.rating} / 5</span>
              <ChevronDown className="admin-testimonial-chevron size-4 shrink-0" aria-hidden="true" />
            </summary>
            <div className="admin-testimonial-fields">
              <div className="admin-testimonial-photo">
                <ImageField
                  label="Traveller photo"
                  value={testimonial.image}
                  preview="avatar"
                  onChange={(image) => updateTestimonial(testimonial.id, { image })}
                />
              </div>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                <Field label="Name" value={testimonial.name} onChange={(name) => updateTestimonial(testimonial.id, { name })} />
                <Field label="Location" value={testimonial.location} onChange={(location) => updateTestimonial(testimonial.id, { location })} />
                <Field label="Trip" value={testimonial.trip} onChange={(trip) => updateTestimonial(testimonial.id, { trip })} />
                <AdminSelect label="Rating" value={String(testimonial.rating)} options={ratingOptions} onChange={(rating) => updateTestimonial(testimonial.id, { rating: Number(rating) })} />
                <div className="sm:col-span-2">
                  <Field label="Review" value={testimonial.review} onChange={(review) => updateTestimonial(testimonial.id, { review })} textarea />
                </div>
                <div className="sm:col-span-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-700"
                    onClick={() =>
                      setHome((current) => ({
                        ...current,
                        testimonials: {
                          ...current.testimonials,
                          items: current.testimonials.items.filter((item) => item.id !== testimonial.id),
                        },
                      }))
                    }
                  >
                    <Trash2 className="size-4" aria-hidden="true" /> Remove testimonial
                  </Button>
                </div>
              </div>
            </div>
          </details>
        ))}
      </Section>

      </div>
      <div data-editor-panel="footer" hidden={activePanel !== "footer"}>
      <Section
        title="Bottom CTA"
        description="Final conversion band near the footer."
        icon={Sparkles}
      >
        <ImageField
          label="Background image"
          value={home.bottomCta.image}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              bottomCta: { ...p.bottomCta, image: v },
            }))
          }
        />
        <Field
          label="Title"
          value={home.bottomCta.title}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              bottomCta: { ...p.bottomCta, title: v },
            }))
          }
        />
        <div className="md:col-span-2">
          <Field
            label="Body"
            value={home.bottomCta.body}
            onChange={(v) =>
              setHome((p) => ({
                ...p,
                bottomCta: { ...p.bottomCta, body: v },
              }))
            }
            textarea
          />
        </div>
      </Section>

      <Section
        id="newsletter"
        title="Newsletter"
        description="Subscribe strip at the bottom of the homepage."
        icon={Newspaper}
      >
        <Field
          label="Title"
          value={home.newsletter.title}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              newsletter: { ...p.newsletter, title: v },
            }))
          }
        />
        <Field
          label="Body"
          value={home.newsletter.body}
          onChange={(v) =>
            setHome((p) => ({
              ...p,
              newsletter: { ...p.newsletter, body: v },
            }))
          }
          textarea
        />
      </Section>

      </div>
      <div data-editor-panel="pages" hidden={activePanel !== "pages"}>
        {activePanel === "pages" && (
          <EditorialEditor home={home} onChange={(patch) => setHome((current) => ({ ...current, ...patch }))} />
        )}
      </div>
      </fieldset>
    </form>
    </UploadActivity.Provider>
  );
}

function EventEditorBlock({
  title,
  events,
  onChange,
}: {
  title: string;
  events: HomeEvent[];
  onChange: (events: HomeEvent[]) => void;
}) {
  function update(index: number, patch: Partial<HomeEvent>) {
    const next = [...events];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-bold uppercase tracking-wide text-brand">
          {title}
        </h4>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-brand/30 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand"
          onClick={() =>
            onChange([
              ...events,
              {
                id: `event-${Date.now()}`,
                title: "New event",
                date: new Date().toISOString().slice(0, 10),
                location: "India",
                description: "Short event description",
                image:
                  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
                href: "/contact",
              },
            ])
          }
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
      {events.map((event, index) => (
        <div
          key={event.id}
          className="space-y-2 rounded-xl border border-stone-100 bg-stone-50/70 p-3"
        >
          <div className="flex justify-end">
            <button
              type="button"
              className="text-xs font-semibold text-red-600 hover:underline"
              onClick={() => onChange(events.filter((_, i) => i !== index))}
            >
              Remove
            </button>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <Field
              label="Title"
              value={event.title}
              onChange={(v) => update(index, { title: v })}
            />
            <Field
              label="Date"
              type="date"
              value={event.date}
              onChange={(v) => update(index, { date: v })}
            />
            <Field
              label="Location"
              value={event.location}
              onChange={(v) => update(index, { location: v })}
            />
            <Field
              label="Link URL"
              value={event.href}
              onChange={(v) => update(index, { href: v })}
            />
          </div>
          <ImageField
            label="Image"
            value={event.image}
            onChange={(v) => update(index, { image: v })}
          />
          <Field
            label="Description"
            value={event.description}
            textarea
            onChange={(v) => update(index, { description: v })}
          />
        </div>
      ))}
      {events.length === 0 ? (
        <p className="text-center text-sm text-muted">No events yet.</p>
      ) : null}
    </div>
  );
}
