import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { Hero } from "@/components/ui/hero";
import { Roster, type RosterItem } from "@/components/ui/roster";
import { Timeline } from "@/components/ui/timeline";
import { routes } from "@/config/routes";
import { images } from "@/data/images";
import { aboutBoard, aboutPresidium, type LeadershipEntry } from "@/data/leadership";
import { getPerson, shortPersonName } from "@/data/people";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

function leadershipRoster(
  entries: LeadershipEntry[],
  locale: "uk" | "en",
  orgs: Dictionary["about"]["org"],
): RosterItem[] {
  return entries.flatMap((entry) => {
    const person = getPerson(entry.slug);
    if (!person) return [];
    return [
      {
        href: localePath(locale, routes.member(person.slug)),
        name: shortPersonName(person.name),
        note: orgs[entry.org],
      },
    ];
  });
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: dict.about.title,
    description: dict.about.description,
    path: routes.about,
  });
}

export default async function AboutPage({
  params,
}: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const about = dict.about;
  const values = [about.v1, about.v2, about.v3, about.v4];
  const directions = [about.d1, about.d2, about.d3, about.d4, about.d5, about.d6];

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title: about.title,
            description: about.description,
            path: routes.about,
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: about.crumb, path: routes.about },
          ]),
        ]}
      />
      <main>
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <span aria-current="page">{about.crumb}</span>
          </nav>
        </Container>

        <Hero
          kicker={about.kicker}
          title={about.h1}
          lead={about.lead}
          image={images.hero}
          imageAlt={about.photoAlt}
          priority
        />

        <section>
          <Container>
            <p className="kicker">{about.values}</p>
            <div className="values">
              {values.map((item) => (
                <div key={item.h}>
                  <h3>{item.h}</h3>
                  <p className="muted">{item.p}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        <section>
          <Container>
            <p className="kicker">{about.dir}</p>
            <Timeline
              items={directions.map((item) => ({
                title: item.b,
                text: item.p,
              }))}
            />
          </Container>
        </section>

        <section>
          <Container className="split">
            <div>
              <h2>{about.history.h}</h2>
              <p className="muted">{about.history.p1}</p>
              <p className="muted">{about.history.p2}</p>
            </div>
            <div>
              <h2>{about.join.h}</h2>
              <p className="muted">{about.join.p1}</p>
              <p className="muted">{about.join.p2}</p>
              <p className="muted">{about.join.p3}</p>
              <p>
                <Link
                  className="link"
                  href={localePath(locale, routes.contacts)}
                >
                  {about.join.link}
                </Link>
              </p>
            </div>
          </Container>
        </section>

        <section>
          <Container>
            <p className="kicker">{about.presidium}</p>
            <h2>{about.leaders}</h2>
            <Roster
              items={leadershipRoster(aboutPresidium, locale, about.org)}
            />
            <p className="kicker board-kicker">{about.board}</p>
            <Roster items={leadershipRoster(aboutBoard, locale, about.org)} />
            <div className="page-end">
              <ButtonLink href={localePath(locale, routes.members)}>
                {about.cta.members}
              </ButtonLink>
              <ButtonLink
                href={localePath(locale, routes.projects)}
                variant="ghost"
              >
                {about.cta.projects}
              </ButtonLink>
            </div>
          </Container>
        </section>
      </main>
    </>
  );
}
