import "server-only";
import { z } from "zod";
import { isEditorialLink } from "./site-editorial";
import { packageDetailFields, type PackageDetailField } from "./package-details";

const fields = Object.values(packageDetailFields).flatMap((group) => Object.keys(group)) as PackageDetailField[];

export const packageDetailsSchema = z.object({
  copy: z.partialRecord(z.enum(fields), z.string().trim().max(1000))
    .refine((copy) => isEditorialLink(copy.linkCancellationTerms ?? ""), "Enter a valid link for cancellation terms.")
    .optional(),
  checklist: z.array(z.object({
    title: z.string().trim().min(1, "Enter a title for each travel checklist item.").max(160),
    description: z.string().trim().max(2000),
  })).max(30).optional(),
});

export function readPackageDetails(value: string | null) {
  try {
    return value ? packageDetailsSchema.parse(JSON.parse(value)) : {};
  } catch {
    return {};
  }
}
