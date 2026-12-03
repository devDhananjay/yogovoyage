import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  rowToSiteSettings,
  settingsToDbPayload,
  type SiteSettingsData,
} from "@/lib/site-settings";
import { editorialDefaults, editorialFieldKind, isEditorialImage, isEditorialLink } from "@/lib/site-editorial";
import { siteListEntries } from "@/lib/site-lists";
import { ensureSiteSettingsRow } from "@/lib/site-settings.server";

async function assertAdmin() {
  const session = await getSession();
  if (!session || session.role !== "SUPERADMIN") return null;
  return session;
}

const socialSchema = z.object({
  facebook: z.string(),
  instagram: z.string(),
  twitter: z.string(),
  youtube: z.string(),
});

const companySchema = z.object({
  name: z.string().min(2),
  tagline: z.string().min(2),
  description: z.string().min(10),
  phone: z.string().min(5),
  phoneRaw: z.string().min(5),
  email: z.string().email(),
  whatsapp: z.string().min(8),
  address: z.string().min(5),
  workingHours: z.string().min(3),
  logo: z.string().min(1),
  logoMark: z.string().min(1),
  favicon: z.string().min(1),
  social: socialSchema,
});

const schema = z.object({
  company: companySchema,
  home: z.record(z.string(), z.unknown()),
  updatedAt: z.string().datetime().optional(),
});

export async function GET() {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const row = await ensureSiteSettingsRow();
  return NextResponse.json({ settings: rowToSiteSettings(row) });
}

const groupsSchema = z.record(z.string(), z.record(z.string(), z.string().max(4000)));
const listsSchema = z.record(z.string(), z.array(z.record(z.string(), z.string().max(4000))).max(60));

function validateManagedFields(home: Record<string, unknown>) {
  if (home.editorial !== undefined) {
    const groups = groupsSchema.parse(home.editorial);
    for (const [group, fields] of Object.entries(editorialDefaults)) {
      for (const key of Object.keys(fields)) {
        const value = groups[group]?.[key];
        if (value === undefined) continue;
        const kind = editorialFieldKind(key);
        if (kind === "link" && !isEditorialLink(value)) return `Check the link in ${group}: enter a page path or a web address.`;
        if (kind === "image" && !isEditorialImage(value)) return `Check the image in ${group}: upload the file or use an Unsplash image URL.`;
      }
    }
  }
  if (home.lists !== undefined) {
    const lists = listsSchema.parse(home.lists);
    for (const [key, definition] of siteListEntries) {
      for (const row of lists[key] ?? []) {
        if (row.href && !isEditorialLink(row.href)) return `Check the link in ${definition.label}.`;
        if (row.image && !isEditorialImage(row.image)) return `Check the image in ${definition.label}.`;
      }
    }
  }
}

export async function PUT(req: Request) {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = schema.parse(await req.json());
    const error = validateManagedFields(body.home);
    if (error) return NextResponse.json({ error }, { status: 400 });

    await ensureSiteSettingsRow();
    const row = await prisma.$transaction(async (tx) => {
      const existing = await tx.siteSettings.findUniqueOrThrow({ where: { id: "default" } });
      if (body.updatedAt && existing.updatedAt.toISOString() !== body.updatedAt) return null;
      const previous = rowToSiteSettings(existing);
      return tx.siteSettings.update({
        where: { id: "default" },
        data: settingsToDbPayload({
          company: body.company,
          home: { ...previous.home, ...body.home } as SiteSettingsData["home"],
        }),
      });
    });
    if (!row) {
      return NextResponse.json(
        { error: "Another editor saved changes first. Reload the admin panel before editing the latest version." },
        { status: 409 },
      );
    }

    return NextResponse.json({ ok: true, settings: rowToSiteSettings(row) });
  } catch {
    return NextResponse.json(
      { error: "Could not save site settings." },
      { status: 400 },
    );
  }
}
