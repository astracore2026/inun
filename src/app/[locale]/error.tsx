"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";

import { PageShell } from "@/components/layout/page-shell";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

function localeFromPath(pathname: string): Locale {
  const value = pathname.split("/")[1] ?? "";
  return isLocale(value) ? value : defaultLocale;
}

export default function ErrorPage(props: ErrorPageProps) {
  return (
    <Suspense fallback={<ErrorView locale={defaultLocale} reset={props.reset} />}>
      <ErrorWithPath reset={props.reset} />
    </Suspense>
  );
}

function ErrorWithPath({ reset }: { reset: () => void }) {
  const pathname = usePathname();
  return <ErrorView locale={localeFromPath(pathname)} reset={reset} />;
}

function ErrorView({
  locale,
  reset,
}: {
  locale: Locale;
  reset: () => void;
}) {
  const dict = dictionaries[locale];

  return (
    <PageShell
      locale={locale}
      title={dict.error.title}
      description={dict.error.description}
      homeLabel={dict.nav.home}
      crumbsLabel={dict.crumbs}
    >
      <button type="button" onClick={reset} className="btn">
        {dict.error.retry}
      </button>
    </PageShell>
  );
}
