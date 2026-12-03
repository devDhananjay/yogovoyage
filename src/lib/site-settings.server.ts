import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { defaultSiteSettings, rowToSiteSettings, type SiteSettingsData } from "@/lib/site-settings";

export async function ensureSiteSettingsRow() {
  const defaults = defaultSiteSettings();
  const existing = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });
  if (existing) return existing;

  return prisma.siteSettings.create({
    data: {
      id: "default",
      name: defaults.company.name,
      tagline: defaults.company.tagline,
      description: defaults.company.description,
      phone: defaults.company.phone,
      phoneRaw: defaults.company.phoneRaw,
      email: defaults.company.email,
      whatsapp: defaults.company.whatsapp,
      address: defaults.company.address,
      workingHours: defaults.company.workingHours,
      logo: defaults.company.logo,
      logoMark: defaults.company.logoMark,
      favicon: defaults.company.favicon,
      socialJson: JSON.stringify(defaults.company.social),
      homeJson: JSON.stringify(defaults.home),
    },
  });
}

export const getSiteSettings = cache(async (): Promise<SiteSettingsData> => {
  try {
    const row = await ensureSiteSettingsRow();
    return rowToSiteSettings(row);
  } catch {
    return defaultSiteSettings();
  }
});
