"use client";

import { useState } from "react";
import {
  ArrowDown, ArrowUp, CalendarDays, CloudRain, Compass, ExternalLink, Eye, EyeOff,
  FileText, Globe, Home, Info, List, Mail, MapPin, Menu, MessageSquare, Package,
  PanelBottom, Plane, Plus, ScrollText, Search, Shield, Snowflake, Star,
  Sun, Ticket, Trash2, type LucideIcon,
} from "lucide-react";
import { editorialFieldKind, editorialGroups, type EditorialGroup } from "@/lib/site-editorial";
import type { HomeContent } from "@/lib/site-settings";
import { siteListEntries, type SiteListRow } from "@/lib/site-lists";
import { useCatalog } from "@/components/SiteSettingsProvider";
import Button from "@/components/Button";
import IconBadge, { siteIcons } from "@/components/IconBadge";
import AdminSelect, { type AdminOption } from "./AdminSelect";
import AdminIconPicker from "./AdminIconPicker";
import ImageUploadField from "./ImageUploadField";

function humanize(key: string) {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^seo/i, "SEO")
    .replace(/^[a-z]/, (letter) => letter.toUpperCase());
}

const previewPaths: Partial<Record<EditorialGroup, string>> = {
  about: "/about", services: "/services", visa: "/visa", contact: "/contact", destinations: "/destinations",
  packages: "/packages", privacy: "/privacy-policy", terms: "/terms", domestic: "/domestic-tours",
  international: "/international-tours", layout: "/", home: "/", homeHero: "/", header: "/", footer: "/",
};

const pageIcons: Record<EditorialGroup, LucideIcon> = {
  about: Info,
  services: Compass,
  visa: FileText,
  contact: Mail,
  destinations: MapPin,
  packages: Search,
  privacy: Shield,
  terms: ScrollText,
  packageDetail: Package,
  homeHero: Home,
  curated: Compass,
  trending: Star,
  seasons: Sun,
  events: CalendarDays,
  homeEnquiry: MessageSquare,
  contactForm: Mail,
  header: Menu,
  footer: PanelBottom,
  visitor: Eye,
  newsletter: Mail,
  home: Home,
  layout: Search,
  domestic: MapPin,
  international: Plane,
};

const pageOptions = Object.entries(editorialGroups).map(([value, label]) => ({
  value, label, icon: pageIcons[value as EditorialGroup],
}));

const visibilityOptions = [
  { value: "yes", label: "Show", icon: Eye },
  { value: "no", label: "Hide", icon: EyeOff },
];

const listOptions: Partial<Record<string, AdminOption[]>> = {
  submenu: [
    { value: "", label: "No dropdown", icon: List },
    { value: "domestic", label: "Domestic destinations", icon: MapPin },
    { value: "international", label: "International destinations", icon: Globe },
    { value: "packageStyles", label: "Package links", icon: Package },
  ],
  season: [
    { value: "winter", label: "Winter", icon: Snowflake },
    { value: "summer", label: "Summer", icon: Sun },
    { value: "monsoon", label: "Monsoon", icon: CloudRain },
  ],
};

export default function EditorialEditor({
  home,
  onChange,
}: {
  home: HomeContent;
  onChange: (patch: Partial<HomeContent>) => void;
}) {
  const [group, setGroup] = useState<EditorialGroup>("about");
  const [query, setQuery] = useState("");
  const fields = home.editorial[group];
  const terms = query.toLowerCase().trim();
  const { destinations, packages } = useCatalog();

  function change(key: string, value: string) {
    onChange({ editorial: { ...home.editorial, [group]: { ...fields, [key]: value } } });
  }

  return (
    <section className="admin-cms-card p-4 sm:p-5">
      <header className="mb-5 flex items-start gap-3">
        <span className="admin-testimonial-icon"><FileText className="size-4" aria-hidden="true" /></span>
        <div>
          <h2 className="text-lg text-navy">Pages & menus</h2>
          <p className="text-sm text-slate-600">Choose a page or section to update its text, images and links.</p>
        </div>
      </header>
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div className="w-full max-w-sm space-y-1">
          <AdminSelect label="Page or section" options={pageOptions} value={group} onChange={(value) => {
            setGroup(value as EditorialGroup);
            setQuery("");
          }} />
        </div>
        {previewPaths[group] && (
          <Button href={previewPaths[group]} target="_blank" rel="noopener noreferrer" variant="outline" size="sm">
            View published page <ExternalLink className="size-3.5" aria-hidden="true" />
          </Button>
        )}
      </div>
      <input type="search" aria-label="Filter fields" placeholder="Find a field" className="admin-field mb-4 max-w-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      <div key={group} className="grid min-w-0 gap-4 sm:grid-cols-2">
        {Object.entries(fields).map(([key, value]) => {
          const field = editorialFieldKind(key);
          const label = humanize(key);
          if (terms && !`${label} ${value}`.toLowerCase().includes(terms)) return null;
          if (field === "image") {
            return <ImageUploadField key={key} label={label} value={value} onChange={(next) => change(key, next)} />;
          }
          if (/^show[A-Z]/.test(key)) {
            return <AdminSelect key={key} label={label} value={value.toLowerCase()} options={visibilityOptions} onChange={(next) => change(key, next)} />;
          }
          const multiline = /^(text|story|introduction|contactText|choicesText)|Description$/.test(key);
          return (
            <label key={key} className="block min-w-0 space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">{label}</span>
              {multiline ? (
                <textarea className="admin-field" rows={3} maxLength={4000} value={value} onChange={(event) => change(key, event.target.value)} />
              ) : (
                <input className="admin-field" maxLength={600} value={value} onChange={(event) => change(key, event.target.value)} />
              )}
              {field === "link" && <span className="text-xs text-slate-500">A page path or full web address</span>}
              {value.includes("{") && <span className="text-xs text-slate-500">Keep the placeholders in braces to include the live values.</span>}
            </label>
          );
        })}
      </div>
      {siteListEntries.filter(([, definition]) => definition.group === group).map(([key, definition]) => (
        <EditableList
          key={key}
          label={definition.label}
          fields={definition.fields}
          items={home.lists[key]}
          packages={packages.map(({ name, slug }) => ({ name, slug }))}
          services={home.services.items}
          onChange={(items) => onChange({ lists: { ...home.lists, [key]: items } })}
        />
      ))}
      {group === "curated" && (
        <p className="mt-3 text-xs text-slate-600">
          Available destination slugs: {destinations.map(({ slug }) => slug).join(", ")}
        </p>
      )}
    </section>
  );
}

function EditableList({ label, fields, items, packages, services, onChange }: {
  label: string;
  fields: Record<string, string>;
  items: SiteListRow[];
  packages: Array<{ name: string; slug: string }>;
  services: HomeContent["services"]["items"];
  onChange: (items: SiteListRow[]) => void;
}) {
  function move(index: number, offset: number) {
    const next = items.slice();
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    onChange(next);
  }

  const serviceOptions = fields.target ? [
    { value: "", label: "Select service", icon: Ticket },
    ...services.map(({ id, title, icon }) => ({
      value: id,
      label: title || id,
      icon: Object.hasOwn(siteIcons, icon) ? siteIcons[icon as keyof typeof siteIcons] : siteIcons.Sparkles,
    })),
  ] : [];

  return (
    <section className="mt-6 border-t border-slate-200 pt-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-lg text-navy">{label}</h3>
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([
          ...items,
          Object.fromEntries(Object.keys(fields).map((key) => [key, key === "season" ? "winter" : key === "icon" ? "Sparkles" : ""])),
        ])}><Plus className="size-4" /> Add item</Button>
      </div>
      <div className="grid gap-2">
        {items.map((item, index) => {
          const update = (key: string, value: string) => onChange(items.map((row, i) => i === index ? { ...row, [key]: value } : row));
          return (
            <details key={index} className="admin-testimonial">
              <summary className="font-semibold">
                {fields.icon && <span className="admin-testimonial-icon"><IconBadge name={item.icon} className="size-4" /></span>}
                {item.title || item.label || `Item ${index + 1}`}
              </summary>
              <div className="grid gap-3 border-t border-slate-200 bg-white p-4 sm:grid-cols-2">
                {Object.entries(fields).map(([key, fieldLabel]) => {
                  const value = item[key] ?? "";
                  if (key === "image") return <ImageUploadField key={key} label={fieldLabel} value={value} onChange={(url) => update(key, url)} />;
                  if (key === "icon") return <AdminIconPicker key={key} value={value} onChange={(icon) => update(key, icon)} />;
                  const choices = key === "target" ? serviceOptions : listOptions[key];
                  if (choices) return <AdminSelect key={key} label={fieldLabel} value={value} options={choices} onChange={(next) => update(key, next)} />;
                  return (
                    <label key={key} className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-600">{fieldLabel}</span>
                      {key === "description" || key === "domesticText" ? (
                        <textarea className="admin-field" value={value} onChange={(event) => update(key, event.target.value)} />
                      ) : (
                        <input className="admin-field" value={value} onChange={(event) => update(key, event.target.value)} />
                      )}
                      {key === "slugs" && <span className="block text-xs text-slate-500">{packages.map(({ slug }) => slug).join(", ")}</span>}
                    </label>
                  );
                })}
                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  <Button type="button" variant="outline" size="sm" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" /> Move up</Button>
                  <Button type="button" variant="outline" size="sm" disabled={index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" /> Move down</Button>
                  <Button type="button" variant="ghost" size="sm" className="text-red-700" onClick={() => onChange(items.filter((_, i) => index !== i))}><Trash2 className="size-4" /> Remove</Button>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
