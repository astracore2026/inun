import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { Commissioner } from "next/font/google";

import { Footer } from "@/components/layout/footer";
import { Header, HeaderFallback } from "@/components/layout/header";
import { defaultLocale, isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getHeaderLabels } from "@/i18n/header-labels";
import "@/app/globals.css";

export const instant = false;

const commissioner = Commissioner({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
  variable: "--font-commissioner",
});

async function getNotFoundLocale() {
  const value = (await headers()).get("x-inun-locale") ?? defaultLocale;
  return isLocale(value) ? value : defaultLocale;
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getNotFoundLocale();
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

export default async function GlobalNotFound() {
  const locale = await getNotFoundLocale();
  const dict = getDictionary(locale);
  const headerLabels = getHeaderLabels(dict);

  return (
    <html
      lang={locale}
      className={commissioner.variable}
      data-scroll-behavior="smooth"
    >
      <body>
        <a href="#content" className="skip">
          {dict.skip}
        </a>
        <Suspense fallback={<HeaderFallback locale={locale} labels={headerLabels} />}>
          <Header locale={locale} labels={headerLabels} />
        </Suspense>
        <div id="content" className="flex flex-1 flex-col">
          <main className="page-main">
            <div className="wrap">
              <h1>{dict.notFound.title}</h1>
              <p className="lead">{dict.notFound.lead}</p>
              <Link href={localePath(locale)} className="btn">
                {dict.notFound.home}
              </Link>
            </div>
          </main>
        </div>
        <Footer locale={locale} dict={dict} />
      </body>
    </html>
  );
}
