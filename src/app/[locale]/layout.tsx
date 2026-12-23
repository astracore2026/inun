import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Commissioner } from "next/font/google";

import { Footer } from "@/components/layout/footer";
import { Header, HeaderFallback } from "@/components/layout/header";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { isLocale, localePath, locales, ogLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getHeaderLabels } from "@/i18n/header-labels";
import { organizationJsonLd, websiteJsonLd } from "@/lib/json-ld";
import "@/app/globals.css";

const commissioner = Commissioner({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
  variable: "--font-commissioner",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: dict.meta.title,
      template: `%s · ${dict.brand.short}`,
    },
    description: dict.meta.description,
    applicationName: dict.brand.name,
    authors: [{ name: dict.brand.name, url: siteConfig.url }],
    creator: dict.brand.name,
    publisher: dict.brand.name,
    category: "website",
    formatDetection: {
      telephone: false,
      email: false,
      address: false,
    },
    alternates: {
      canonical: localePath(locale),
      languages: {
        uk: localePath("uk"),
        en: localePath("en"),
        "x-default": localePath("uk"),
      },
    },
    openGraph: {
      type: "website",
      locale: ogLocale(locale),
      siteName: dict.brand.name,
      title: dict.meta.title,
      description: dict.meta.description,
      url: localePath(locale),
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: dict.meta.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: ["/opengraph-image"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#fafafa",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const headerLabels = getHeaderLabels(dict);

  return (
    <html
      lang={locale}
      className={commissioner.variable}
      data-scroll-behavior="smooth"
    >
      <body>
        <JsonLd data={[organizationJsonLd(dict), websiteJsonLd(locale, dict)]} />
        <a href="#content" className="skip">
          {dict.skip}
        </a>
        <Suspense fallback={<HeaderFallback locale={locale} labels={headerLabels} />}>
          <Header locale={locale} labels={headerLabels} />
        </Suspense>
        <div id="content" className="flex flex-1 flex-col">
          {children}
        </div>
        <Footer locale={locale} dict={dict} />
      </body>
    </html>
  );
}
