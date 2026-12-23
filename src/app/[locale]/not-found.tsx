import type { Metadata } from "next";
import Link from "next/link";

import { PageShell } from "@/components/layout/page-shell";
import { defaultLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getLocale } from "@/i18n/get-dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale().catch(() => defaultLocale);
  const dict = getDictionary(locale);

  return {
    title: dict.notFound.title,
    description: dict.notFound.description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function NotFound() {
  const locale = await getLocale().catch(() => defaultLocale);
  const dict = getDictionary(locale);

  return (
    <PageShell
      locale={locale}
      title={dict.notFound.title}
      description={dict.notFound.lead}
      homeLabel={dict.nav.home}
      crumbsLabel={dict.crumbs}
    >
      <Link href={localePath(locale)} className="btn">
        {dict.notFound.home}
      </Link>
    </PageShell>
  );
}
