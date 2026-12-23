import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import {
  localePath,
  locales,
  ogLocale,
  type Locale,
} from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type PageSeo = {
  locale: Locale;
  dict: Dictionary;
  title?: string;
  description: string;
  path: string;
  index?: boolean;
};

export function absoluteUrl(path: string) {
  return new URL(path, siteConfig.url).toString();
}

export function createPageMetadata({
  locale,
  dict,
  title,
  description,
  path,
  index = true,
}: PageSeo): Metadata {
  const localized = localePath(locale, path);
  const socialTitle = title ? `${title} · ${dict.brand.short}` : dict.meta.title;

  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: localized,
      languages: {
        ...Object.fromEntries(
          locales.map((item) => [item, localePath(item, path)]),
        ),
        "x-default": localePath("uk", path),
      },
    },
    openGraph: {
      title: socialTitle,
      description,
      url: localized,
      siteName: dict.brand.name,
      locale: ogLocale(locale),
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: socialTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: ["/opengraph-image"],
    },
    robots: index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
  };
}
