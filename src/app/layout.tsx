import type { Metadata } from "next";
import { Great_Vibes, Jost, Playfair_Display } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AccessGateProvider } from "@/components/AccessGate";
import CallbackButton from "@/components/CallbackButton";
import MainShell from "@/components/MainShell";
import WhatsAppButton from "@/components/WhatsAppButton";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { getSiteSettings } from "@/lib/site-settings.server";
import { getPublishedDestinations, getPublishedPackages } from "@/lib/content";
import { getCurrentUser } from "@/lib/auth";
import SessionSync from "@/components/SessionSync";
import { FavoritesProvider } from "@/components/FavoritesProvider";
import { prisma } from "@/lib/db";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  variable: "--font-script",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { company, home } = await getSiteSettings();
  const seo = home.editorial.layout;
  return {
    metadataBase: new URL("https://yogovoyage.com"),
    title: { default: `${company.name} | ${seo.seoTitle}`, template: `%s | ${company.name}` },
    description: seo.seoDescription || company.description,
    keywords: seo.seoKeywords.split(",").map((keyword) => keyword.trim()).filter(Boolean),
    openGraph: {
      title: seo.socialTitle || company.name,
      description: seo.socialDescription || company.tagline,
      type: "website",
      locale: "en_IN",
      images: [{ url: seo.socialImage || company.logo }],
    },
    icons: {
      icon: [{ url: company.favicon }],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
      shortcut: company.favicon,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [siteSettings, destinations, packages, user] = await Promise.all([
    getSiteSettings(), getPublishedDestinations(), getPublishedPackages(), getCurrentUser(),
  ]);
  const signedIn = Boolean(user);
  const favorites = user ? await prisma.favorite.findMany({
    where: { userId: user.id },
    select: { package: { select: { slug: true } } },
  }) : [];

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${jost.variable} ${playfair.variable} ${greatVibes.variable} flex min-h-screen flex-col antialiased`}
      >
        <SiteSettingsProvider value={siteSettings} catalog={{ destinations, packages }}>
          <SessionSync signedIn={signedIn} />
          <FavoritesProvider signedIn={signedIn} slugs={favorites.map((item) => item.package.slug)}>
            <AccessGateProvider signedIn={signedIn}>
              <Header signedIn={signedIn} />
              <MainShell>{children}</MainShell>
              <Footer />
              <CallbackButton />
              <WhatsAppButton />
            </AccessGateProvider>
          </FavoritesProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
