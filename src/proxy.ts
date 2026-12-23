import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { defaultLocale, isLocale, locales } from "@/i18n/config";

function negotiateLocale(request: NextRequest) {
  const cookie = request.cookies.get("inun-lang")?.value;
  if (cookie && isLocale(cookie)) return cookie;

  const header = request.headers.get("accept-language") ?? "";
  const preferred = header
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase())
    .filter(Boolean);

  for (const language of preferred) {
    const short = language.slice(0, 2);
    if (isLocale(short)) return short;
  }

  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (hasLocale) {
    const locale = pathname.split("/")[1];
    const requestHeaders = new Headers(request.headers);
    if (isLocale(locale)) requestHeaders.set("x-inun-locale", locale);
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    if (isLocale(locale)) {
      response.cookies.set("inun-lang", locale, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return response;
  }

  const locale = negotiateLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!_next/|api/|icon|apple-icon|opengraph-image|manifest.webmanifest|robots.txt|sitemap.xml|.*\\..*).*)",
  ],
};
