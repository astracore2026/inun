import type { Metadata } from "next";
import Link from "next/link";

import { defaultLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import "@/app/globals.css";

const dict = getDictionary(defaultLocale);

export const metadata: Metadata = {
  title: dict.notFound.title,
  description: dict.notFound.description,
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <html lang={defaultLocale}>
      <body>
        <main className="page-main">
          <div className="wrap">
            <h1>{dict.notFound.title}</h1>
            <p className="lead">{dict.notFound.lead}</p>
            <Link href={localePath(defaultLocale)} className="btn">
              {dict.notFound.home}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
