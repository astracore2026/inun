import citiesJson from "@/data/generated/cities.json";
import type { Locale } from "@/i18n/config";
import type { City } from "@/data/types";

export const cities = citiesJson as unknown as City[];

export function getCities() {
  return cities;
}

export function getCity(id: string) {
  return cities.find((city) => city.id === id);
}

export function getCityName(city: City, locale: Locale) {
  return locale === "en" ? city.nameEn : city.name;
}
