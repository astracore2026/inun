import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import Loading from "../../loading";

import { Container } from "@/components/layout/container";
import { PersonPhoto } from "@/components/members/person-photo";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { routes } from "@/config/routes";
import { getPeople, getPerson } from "@/data/people";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getPeople().map((person) => ({ slug: person.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/members/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const person = getPerson(slug);
  if (!person) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: person.name,
    description: person.role || person.workplace || dict.person.record,
    path: routes.member(person.slug),
  });
}

export default function MemberPage({
  params,
}: PageProps<"/[locale]/members/[slug]">) {
  return (
    <Suspense fallback={<Loading />}>
      <MemberDetails params={params} />
    </Suspense>
  );
}

async function MemberDetails({
  params,
}: {
  params: PageProps<"/[locale]/members/[slug]">["params"];
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const person = getPerson(slug);
  if (!person) notFound();
  const dict = getDictionary(locale);
  const basis =
    person.basis === "Заява" ? dict.person.basisApplication : person.basis;
  const hasMembership = Boolean(person.joined || person.birth || basis);
  const hasContacts = Boolean(
    person.phone.length || person.email || person.emailAlt,
  );

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title: person.name,
            description: person.role || person.workplace || dict.person.record,
            path: routes.member(person.slug),
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: dict.nav.members, path: routes.members },
            { name: person.name, path: routes.member(person.slug) },
          ]),
        ]}
      />
      <main className="page-main">
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <Link href={localePath(locale, routes.members)}>{dict.nav.members}</Link>
            {" / "}
            <span aria-current="page">{person.name}</span>
          </nav>

          <article className="member-sheet">
            <span className="member-sheet-photo">
              <PersonPhoto
                name={person.name}
                photo={person.photo}
                className="person-photo"
                sizes="180px"
                priority
              />
            </span>
            <header className="member-sheet-head">
              <p className="kicker">{dict.person.record}</p>
              {person.presidium || person.board ? (
                <p className="person-badges">
                  {person.presidium ? <span>{dict.person.presidium}</span> : null}
                  {person.board ? <span>{dict.person.board}</span> : null}
                </p>
              ) : null}
              <h1>{person.name}</h1>
              {person.role ? <p className="member-sheet-role">{person.role}</p> : null}
            </header>

            {person.workplace ? (
              <section className="member-place">
                <p className="kicker">{dict.person.workplace}</p>
                <p>{person.workplace}</p>
              </section>
            ) : null}

            {hasMembership || hasContacts ? (
              <div className="member-record">
                {hasMembership ? (
                  <section>
                    <h2>{dict.person.membership}</h2>
                    {person.joined ? (
                      <p className="member-year">
                        <span>{dict.person.joined}</span>
                        {person.joined}
                      </p>
                    ) : null}
                    <dl>
                      {basis ? (
                        <div>
                          <dt>{dict.person.basis}</dt>
                          <dd>{basis}</dd>
                        </div>
                      ) : null}
                      {person.birth ? (
                        <div>
                          <dt>{dict.person.birth}</dt>
                          <dd>{person.birth}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </section>
                ) : null}
                {hasContacts ? (
                  <section>
                    <h2>{dict.person.contacts}</h2>
                    <dl>
                      {person.phone.length ? (
                        <div>
                          <dt>{dict.person.phone}</dt>
                          <dd>
                            {person.phone.map((item) => (
                              <a key={item.tel} className="link" href={`tel:${item.tel}`}>
                                {item.display}
                              </a>
                            ))}
                          </dd>
                        </div>
                      ) : null}
                      {person.email ? (
                        <div>
                          <dt>{dict.person.email}</dt>
                          <dd>
                            <a className="link" href={`mailto:${person.email}`}>
                              {person.email}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                      {person.emailAlt ? (
                        <div>
                          <dt>{dict.person.emailAlt}</dt>
                          <dd>
                            <a className="link" href={`mailto:${person.emailAlt}`}>
                              {person.emailAlt}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  </section>
                ) : null}
              </div>
            ) : null}
          </article>

          <div className="page-end">
            <ButtonLink href={localePath(locale, routes.members)}>
              {dict.person.back}
            </ButtonLink>
            <ButtonLink
              href={localePath(locale, routes.contacts)}
              variant="ghost"
            >
              {dict.nav.write}
            </ButtonLink>
          </div>
        </Container>
      </main>
    </>
  );
}
