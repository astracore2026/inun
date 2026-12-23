import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { MembersDirectory } from "@/components/members/members-directory";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { routes } from "@/config/routes";
import { getCity, getCityName } from "@/data/cities";
import { getMemberCities, getPeople } from "@/data/people";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/members">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: dict.members.crumb,
    description: dict.members.lead,
    path: routes.members,
  });
}

export default async function MembersPage({
  params,
}: PageProps<"/[locale]/members">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const people = getPeople().map((person) => {
    const city = person.cityId ? getCity(person.cityId) : undefined;
    const cityLabel =
      city && city.name === person.city ? getCityName(city, locale) : person.city;
    return {
      slug: person.slug,
      href: localePath(locale, routes.member(person.slug)),
      name: person.name,
      role: person.role,
      workplace: person.workplace,
      city: cityLabel,
      cityKey: person.city,
      photo: person.photo,
      presidium: person.presidium,
      board: person.board,
    };
  });
  const cities = getMemberCities().map((cityName) => {
    const person = getPeople().find((item) => item.city === cityName);
    const city = person?.cityId ? getCity(person.cityId) : undefined;
    return {
      value: cityName,
      label: city && city.name === cityName ? getCityName(city, locale) : cityName,
    };
  });

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title: dict.members.crumb,
            description: dict.members.lead,
            path: routes.members,
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: dict.members.crumb, path: routes.members },
          ]),
        ]}
      />
      <main className="page-main">
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <span aria-current="page">{dict.members.crumb}</span>
          </nav>
          <p className="kicker">{dict.members.kicker}</p>
          <h1>{dict.members.h1}</h1>
          <p className="lead">{dict.members.lead}</p>
        </Container>
        <Container>
          <MembersDirectory
            people={people}
            cities={cities}
            labels={{
              presidium: dict.members.presidium,
              board: dict.members.board,
              directory: dict.members.directory,
              search: dict.members.search,
              searchLabel: dict.members.searchLabel,
              city: dict.members.city,
              cityAll: dict.members.cityAll,
              empty: dict.members.empty,
              countOne: dict.members.countOne,
              countFew: dict.members.countFew,
              countMany: dict.members.countMany,
              letters: dict.members.letters,
            }}
          />
          <div className="page-end">
            <ButtonLink href={localePath(locale, routes.about)}>
              {dict.members.cta.join}
            </ButtonLink>
            <ButtonLink
              href={localePath(locale, routes.contacts)}
              variant="ghost"
            >
              {dict.members.cta.write}
            </ButtonLink>
          </div>
        </Container>
      </main>
    </>
  );
}
