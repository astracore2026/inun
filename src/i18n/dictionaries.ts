import type { Locale } from "@/i18n/config";
import * as en from "@/i18n/locales/en";
import * as uk from "@/i18n/locales/uk";

type LocaleModules = typeof uk;

function assemble(parts: LocaleModules) {
  return {
    ...parts.common,
    ...parts.nav,
    ...parts.home,
    ...parts.about,
    ...parts.members,
    ...parts.person,
    ...parts.projects,
    ...parts.news,
    ...parts.newsStories,
    ...parts.newsOsinnia,
    ...parts.newsPravlinnia,
    ...parts.newsPosibnyk,
    ...parts.newsSeminar,
    ...parts.newsSchool,
    ...parts.newsUqaf,
    ...parts.contacts,
    ...parts.wartime,
    ...parts.map,
    ...parts.legal,
  };
}

export const dictionaries = {
  uk: assemble(uk),
  en: assemble(en as unknown as LocaleModules),
} as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
