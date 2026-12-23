import { notFound } from "next/navigation";

import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: dict.terms.title,
    description: dict.terms.description,
    path: "/terms",
  });
}

export default async function TermsPage({
  params,
}: PageProps<"/[locale]/terms">) {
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
            title: dict.terms.title,
            description: dict.terms.description,
            path: "/terms",
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: "/" },
            { name: dict.terms.title, path: "/terms" },
          ]),
        ]}
      />
      <PageShell
        locale={locale}
        title={dict.terms.title}
        description={dict.terms.lead}
        path="/terms"
        homeLabel={dict.nav.home}
        crumbsLabel={dict.crumbs}
      />
    </>
  );
}
