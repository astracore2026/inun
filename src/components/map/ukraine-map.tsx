"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Select } from "@/components/ui/select";
import { routes } from "@/config/routes";
import { getCityName } from "@/data/cities";
import { cityIso, linkedIso, oblastNamesUk } from "@/data/map";
import type { City, Person } from "@/data/types";
import { localePath, type Locale } from "@/i18n/config";
import type { UkraineMapModel } from "@/lib/ukraine-map";

type MapLabels = {
  aria: string;
  svg: string;
  city: string;
  oblast: string;
  oblastEmpty: string;
  experts: string;
  legend: string;
  legendLow: string;
  legendHigh: string;
  choose: string;
  chooseOption: string;
};

type UkraineMapProps = {
  locale: Locale;
  model: UkraineMapModel;
  cities: City[];
  people: Person[];
  labels: MapLabels;
  kicker: string;
  title: string;
  lead: string;
};

type Selection =
  | { type: "city"; id: string }
  | { type: "oblast"; iso: string };

function densityLevel(count: number) {
  if (count <= 0) return 0;
  if (count <= 4) return 1;
  if (count <= 9) return 2;
  if (count <= 15) return 3;
  return 4;
}

function peopleInOblast(iso: string, cities: City[], people: Person[]) {
  const isoSet = new Set(linkedIso(iso));
  const cityIds = new Set(
    cities
      .filter((city) => isoSet.has(cityIso[city.id] ?? ""))
      .map((city) => city.id),
  );
  return people.filter((person) => person.cityId && cityIds.has(person.cityId));
}

function oblastTitle(
  iso: string,
  locale: Locale,
  model: UkraineMapModel,
) {
  const oblast = model.oblasts.find((item) => item.iso === iso);
  if (locale === "en") return oblast?.nameEn ?? iso;
  return oblastNamesUk[oblast?.nameEn ?? ""] ?? oblast?.nameEn ?? iso;
}

export function UkraineMap({
  locale,
  model,
  cities,
  people,
  labels,
  kicker,
  title,
  lead,
}: UkraineMapProps) {
  const [selection, setSelection] = useState<Selection>({
    type: "city",
    id: "kyiv",
  });

  const activeIso =
    selection.type === "city" ? cityIso[selection.id] : selection.iso;
  const activeCityId = selection.type === "city" ? selection.id : "";
  const highlighted = new Set(activeIso ? linkedIso(activeIso) : []);

  const counts = useMemo(() => {
    const next = new Map<string, number>();
    for (const oblast of model.oblasts) {
      next.set(oblast.iso, peopleInOblast(oblast.iso, cities, people).length);
    }
    return next;
  }, [cities, model.oblasts, people]);

  const panel = useMemo(() => {
    if (selection.type === "city") {
      const city = cities.find((item) => item.id === selection.id);
      const members = people.filter((person) => person.cityId === selection.id);
      return {
        kicker: labels.city,
        title: city ? getCityName(city, locale) : selection.id,
        people: members,
      };
    }

    return {
      kicker: labels.oblast,
      title: oblastTitle(selection.iso, locale, model),
      people: peopleInOblast(selection.iso, cities, people),
    };
  }, [cities, labels, locale, model, people, selection]);

  return (
    <>
      <div className="map-head">
        <div>
          <p className="kicker">{kicker}</p>
          <h2>{title}</h2>
          <p className="muted">{lead}</p>
        </div>
        <Select
          variant="box"
          label={labels.choose}
          value={activeCityId}
          placeholder={labels.chooseOption}
          options={[
            { value: "", label: labels.chooseOption },
            ...cities.map((city) => ({
              value: city.id,
              label: getCityName(city, locale),
            })),
          ]}
          onChange={(value) => {
            if (value) setSelection({ type: "city", id: value });
          }}
        />
      </div>
      <div className="map-layout">
        <div>
          <div className="ua-map" role="application" aria-label={labels.aria}>
            <svg
              viewBox={`0 0 ${model.width} ${model.height}`}
              role="img"
              aria-label={labels.svg}
            >
              <g className="oblast-layer">
                {model.oblasts.map((oblast) => {
                  const count = counts.get(oblast.iso) ?? 0;
                  const level = densityLevel(count);
                  const name = oblastTitle(oblast.iso, locale, model);
                  return (
                    <path
                      key={oblast.iso}
                      className={`oblast is-level-${level} ${highlighted.has(oblast.iso) ? "is-active" : ""}`}
                      d={oblast.d}
                      tabIndex={0}
                      role="button"
                      aria-label={`${name}: ${count}`}
                      aria-pressed={highlighted.has(oblast.iso)}
                      onClick={() =>
                        setSelection({ type: "oblast", iso: oblast.iso })
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelection({ type: "oblast", iso: oblast.iso });
                        }
                      }}
                    />
                  );
                })}
              </g>
              <g className="oblast-labels" aria-hidden="true">
                {model.oblasts.map((oblast) => {
                  const count = counts.get(oblast.iso) ?? 0;
                  if (count === 0) return null;
                  if (oblast.iso === "UA-30") return null;
                  const level = densityLevel(count);
                  return (
                    <text
                      key={oblast.iso}
                      className={`oblast-count ${level >= 3 ? "is-on-dark" : ""} ${oblast.compact ? "is-compact" : ""}`}
                      x={oblast.labelX}
                      y={oblast.labelY}
                      dy="0.35em"
                    >
                      {count}
                    </text>
                  );
                })}
              </g>
            </svg>
          </div>
          <p className="map-legend">
            <span>{labels.legend}</span>
            <span className="map-legend-scale">
              <span>{labels.legendLow}</span>
              <i className="is-level-0" />
              <i className="is-level-1" />
              <i className="is-level-2" />
              <i className="is-level-3" />
              <i className="is-level-4" />
              <span>{labels.legendHigh}</span>
            </span>
          </p>
        </div>
        <aside className="panel">
          <p className="kicker">{panel.kicker}</p>
          <h2>{panel.title}</h2>
          <p className="panel-count">
            {panel.people.length} {labels.experts}
          </p>
          <div className="map-people">
            {panel.people.length === 0 ? (
              <p className="muted">{labels.oblastEmpty}</p>
            ) : (
              panel.people.map((person) => (
                <Link
                  key={person.slug}
                  className="map-person"
                  href={localePath(locale, routes.member(person.slug))}
                >
                  {person.photo ? (
                    <Image
                      className="map-person-photo"
                      src={person.photo}
                      alt=""
                      width={72}
                      height={90}
                    />
                  ) : (
                    <span className="map-person-photo person-photo-empty" aria-hidden="true">
                      {person.name.slice(0, 1)}
                    </span>
                  )}
                  <div>
                    <strong>{person.name}</strong>
                    <p className="muted">{person.role || person.city}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
