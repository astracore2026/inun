import { locale as localeParam } from "next/root-params";
import { notFound } from "next/navigation";

import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export type { Dictionary } from "@/i18n/dictionaries";
export { dictionaries, getDictionary } from "@/i18n/dictionaries";

export async function getLocale(): Promise<Locale> {
  const value = await localeParam();
  if (!isLocale(value)) notFound();
  return value;
}

export async function getRequestDictionary() {
  const locale = await getLocale();
  return { locale, dict: getDictionary(locale) };
}
