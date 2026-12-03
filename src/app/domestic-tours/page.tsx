import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/site-settings.server";
import CategoryDestinations from "@/components/CategoryDestinations";
import PackagesClient from "@/app/packages/PackagesClient";

export async function generateMetadata(): Promise<Metadata> {
  const copy = (await getSiteSettings()).home.editorial.domestic;
  return { title: copy.seoTitle, description: copy.seoDescription };
}

export default function DomesticToursPage() {
  return (
    <>
      <CategoryDestinations category="domestic" />
      <PackagesClient forcedCategory="domestic" />
    </>
  );
}
