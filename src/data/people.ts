import peopleJson from "@/data/generated/people.json";
import type { Person } from "@/data/types";

export const people = peopleJson as Person[];

export function getPeople() {
  return people;
}

export function getPerson(slug: string) {
  return people.find((person) => person.slug === slug);
}

export function getPresidium() {
  return people.filter((person) => person.presidium);
}

export function getBoard() {
  return people.filter((person) => person.board);
}

export function getPeopleByCity(cityId: string) {
  return people.filter((person) => person.cityId === cityId);
}

export function shortPersonName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 3) return `${parts[0]} ${parts[parts.length - 1]}`;
  return name;
}

export function personInitials(name: string) {
  const parts = name
    .replace(/[()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 1);
  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`;
}

export function personSurname(name: string) {
  const parts = name
    .replace(/\([^)]*\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return parts.at(-1) ?? name;
}

export function getMemberCities() {
  const cities = new Map<string, string>();
  for (const person of people) {
    if (person.city) cities.set(person.city, person.city);
  }
  return [...cities.keys()].sort((a, b) => a.localeCompare(b, "uk"));
}
