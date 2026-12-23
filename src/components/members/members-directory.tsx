"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { PersonPhoto } from "@/components/members/person-photo";
import { Select } from "@/components/ui/select";

export type MemberCard = {
  slug: string;
  href: string;
  name: string;
  role: string;
  workplace: string;
  city: string;
  cityKey: string;
  photo: string;
  presidium: boolean;
  board: boolean;
};

type MembersDirectoryProps = {
  people: MemberCard[];
  cities: { value: string; label: string }[];
  labels: {
    presidium: string;
    board: string;
    directory: string;
    search: string;
    searchLabel: string;
    city: string;
    cityAll: string;
    empty: string;
    countOne: string;
    countFew: string;
    countMany: string;
    letters: string;
  };
};

function memberCountLabel(
  count: number,
  labels: { countOne: string; countFew: string; countMany: string },
) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return labels.countOne;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return labels.countFew;
  return labels.countMany;
}

function memberSurname(name: string) {
  const parts = name
    .replace(/\([^)]*\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return parts.at(-1) ?? name;
}

function MemberRows({ people }: { people: MemberCard[] }) {
  return (
    <div className="member-list">
      {people.map((person) => (
        <Link key={person.slug} className="member-row" href={person.href}>
          <span className="member-row-photo">
            <PersonPhoto name={person.name} photo={person.photo} sizes="80px" />
          </span>
          <span className="member-row-text">
            <strong>{person.name}</strong>
            {person.role || person.workplace ? (
              <span>{person.role || person.workplace}</span>
            ) : null}
          </span>
          {person.city ? <span className="member-row-city">{person.city}</span> : null}
        </Link>
      ))}
    </div>
  );
}

export function MembersDirectory({
  people,
  cities,
  labels,
}: MembersDirectoryProps) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");

  const sorted = useMemo(
    () =>
      [...people].sort((a, b) =>
        memberSurname(a.name).localeCompare(memberSurname(b.name), "uk"),
      ),
    [people],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sorted.filter((person) => {
      if (city && person.cityKey !== city) return false;
      if (!needle) return true;
      const haystack =
        `${person.name} ${person.city} ${person.role} ${person.workplace}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [sorted, query, city]);

  const browsing = !query.trim() && !city;
  const presidium = sorted.filter((person) => person.presidium);
  const board = sorted.filter((person) => person.board);

  const groups = useMemo(() => {
    const map = new Map<string, MemberCard[]>();
    for (const person of filtered) {
      const letter = memberSurname(person.name).slice(0, 1).toUpperCase();
      const bucket = map.get(letter) ?? [];
      bucket.push(person);
      map.set(letter, bucket);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="members-directory">
      <div className="members-find">
        <label className="people-search">
          <span>{labels.searchLabel}</span>
          <input
            type="search"
            value={query}
            placeholder={labels.search}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <Select
          label={labels.city}
          variant="box"
          value={city}
          placeholder={labels.cityAll}
          options={[{ value: "", label: labels.cityAll }, ...cities]}
          onChange={setCity}
        />
        <p className="members-count">
          {filtered.length} {memberCountLabel(filtered.length, labels)}
        </p>
      </div>

      {browsing && presidium.length > 0 ? (
        <section className="members-lead">
          <h2>{labels.presidium}</h2>
          <MemberRows people={presidium} />
        </section>
      ) : null}

      {browsing && board.length > 0 ? (
        <section className="members-lead">
          <h2>{labels.board}</h2>
          <MemberRows people={board} />
        </section>
      ) : null}

      <section className="members-all">
        <h2>{labels.directory}</h2>
        {browsing && groups.length > 1 ? (
          <nav className="member-letters" aria-label={labels.letters}>
            {groups.map(([letter]) => (
              <a key={letter} href={`#members-${letter}`}>
                {letter}
              </a>
            ))}
          </nav>
        ) : null}
        {filtered.length === 0 ? (
          <p className="muted">{labels.empty}</p>
        ) : browsing ? (
          groups.map(([letter, group]) => (
            <div key={letter} className="member-group" id={`members-${letter}`}>
              <h3>{letter}</h3>
              <MemberRows people={group} />
            </div>
          ))
        ) : (
          <MemberRows people={filtered} />
        )}
      </section>
    </div>
  );
}
