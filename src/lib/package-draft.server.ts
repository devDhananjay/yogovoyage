import "server-only";
import type { PackageDraft } from "@prisma/client";
import { z } from "zod";
import { packageSections, type PackageDraftSummary } from "./package-draft";

// Drafts keep the editor's raw values, including empty fields and unfinished rows.
const formText = z.string();
const packageFormSchema = z.object({
  id: formText,
  slug: formText,
  name: formText,
  destinationName: formText,
  destinationSlug: formText,
  duration: formText,
  nights: formText,
  days: formText,
  startingPrice: formText,
  originalPrice: formText,
  emiFrom: formText,
  rating: formText,
  reviewCount: formText,
  hotels: formText,
  hotelOptions: z.array(z.object({ name: formText, category: formText, description: formText, image: formText })),
  transportation: formText,
  importantInfo: formText,
  detailContent: z.object({
    copy: z.record(formText, formText).optional(),
    checklist: z.array(z.object({ title: formText, description: formText })).optional(),
  }),
  category: formText,
  tripType: formText,
  badge: formText,
  featured: z.boolean(),
  published: z.boolean(),
  image: formText,
  gallery: formText,
  overview: formText,
  highlights: formText,
  inclusions: formText,
  exclusions: formText,
  itinerary: z.array(z.object({ day: z.number(), title: formText, description: formText, image: formText.optional() })),
  faqs: z.array(z.object({ question: formText, answer: formText })),
});

export const packageDraftSchema = z.object({
  id: z.uuidv4(),
  section: z.enum(packageSections),
  form: packageFormSchema,
  packageUpdatedAt: z.iso.datetime().nullable(),
  revision: z.number().int().positive().optional(),
});

export type PackageForm = z.infer<typeof packageFormSchema>;

export function readPackageDraft(draft: PackageDraft) {
  const snapshot = packageDraftSchema.parse({
    id: draft.id,
    section: draft.section,
    form: JSON.parse(draft.content),
    packageUpdatedAt: draft.packageUpdatedAt?.toISOString() ?? null,
    revision: draft.revision,
  });
  const summary: PackageDraftSummary = {
    id: draft.id,
    name: snapshot.form.name.trim() || "Untitled package",
    updatedAt: draft.updatedAt.toISOString(),
    revision: draft.revision,
  };
  return { ...summary, section: snapshot.section, form: snapshot.form, packageUpdatedAt: snapshot.packageUpdatedAt };
}

export type PackageDraftData = ReturnType<typeof readPackageDraft>;
