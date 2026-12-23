import { contactsConfig } from "@/config/contacts";
import { siteConfig } from "@/config/site";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { absoluteUrl } from "@/lib/seo";

export function organizationJsonLd(dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: dict.brand.name,
    url: siteConfig.url,
    email: contactsConfig.email,
    telephone: contactsConfig.phone,
    sameAs: [contactsConfig.facebook],
    address: {
      "@type": "PostalAddress",
      streetAddress: contactsConfig.street.uk,
      addressLocality: contactsConfig.city.uk,
      postalCode: contactsConfig.postalCode,
      addressCountry: contactsConfig.countryCode,
    },
  };
}

export function websiteJsonLd(locale: Locale, dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: dict.brand.name,
    url: absoluteUrl(localePath(locale)),
    inLanguage: locale,
    description: dict.meta.description,
  };
}

export function webPageJsonLd({
  locale,
  title,
  description,
  path,
  dict,
}: {
  locale: Locale;
  title: string;
  description: string;
  path: string;
  dict: Dictionary;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url: absoluteUrl(localePath(locale, path)),
    inLanguage: locale,
    isPartOf: {
      "@type": "WebSite",
      name: dict.brand.name,
      url: absoluteUrl(localePath(locale)),
    },
  };
}

export function breadcrumbJsonLd(
  locale: Locale,
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(localePath(locale, item.path)),
    })),
  };
}

export function contactPageJsonLd(locale: Locale, dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: dict.contacts.title,
    url: absoluteUrl(localePath(locale, "/contacts")),
    inLanguage: locale,
  };
}
