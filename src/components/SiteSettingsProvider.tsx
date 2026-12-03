"use client";

import { createContext, useContext, useMemo } from "react";
import {
  buildWhatsappLink,
  defaultSiteSettings,
  type HomeContent,
  type SiteCompany,
  type SiteSettingsData,
} from "@/lib/site-settings";
import type { Destination, TourPackage } from "@/types";

type SiteContextValue = {
  company: SiteCompany;
  home: HomeContent;
  whatsappLink: (message?: string) => string;
  updatedAt?: string;
};

const SiteSettingsContext = createContext<SiteContextValue | null>(null);
type PublicCatalog = { destinations: Destination[]; packages: TourPackage[] };
const CatalogContext = createContext<PublicCatalog>({ destinations: [], packages: [] });
export const useCatalog = () => useContext(CatalogContext);

export function SiteSettingsProvider({
  value,
  catalog,
  children,
}: {
  value?: SiteSettingsData | null;
  catalog: PublicCatalog;
  children: React.ReactNode;
}) {
  const data = value || defaultSiteSettings();
  const ctx = useMemo<SiteContextValue>(
    () => ({
      company: data.company,
      home: data.home,
      updatedAt: data.updatedAt,
      whatsappLink: (message?: string) =>
        buildWhatsappLink(data.company.whatsapp, message, data.company.name),
    }),
    [data],
  );

  return (
    <SiteSettingsContext.Provider value={ctx}>
      <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): SiteContextValue {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    const fallback = defaultSiteSettings();
    return {
      company: fallback.company,
      home: fallback.home,
      whatsappLink: (message?: string) =>
        buildWhatsappLink(
          fallback.company.whatsapp,
          message,
          fallback.company.name,
        ),
    };
  }
  return ctx;
}
