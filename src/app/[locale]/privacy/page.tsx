import { notFound } from "next/navigation";

import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: dict.privacy.title,
    description: dict.privacy.description,
    path: "/privacy",
  });
}

export default async function PrivacyPage({
  params,
}: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title: dict.privacy.title,
            description: dict.privacy.description,
            path: "/privacy",
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: "/" },
            { name: dict.privacy.title, path: "/privacy" },
          ]),
        ]}
      />
      <PageShell
        locale={locale}
        title={dict.privacy.title}
        description={dict.privacy.lead}
        path="/privacy"
        homeLabel={dict.nav.home}
        crumbsLabel={dict.crumbs}
      />
    </>
  );
}
