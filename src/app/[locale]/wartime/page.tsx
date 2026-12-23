import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { routes } from "@/config/routes";
import { images } from "@/data/images";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

const genocideConvention =
  "https://zakon.rada.gov.ua/laws/show/995_155#Text";
const genocidePetition =
  "https://www.openpetition.eu/petition/online/viznanna-genocidu-rosii-proti-ukraini";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/wartime">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: dict.wartime.crumb,
    description: dict.wartime.lead,
    path: routes.wartime,
  });
}

export default async function WartimePage({
  params,
}: PageProps<"/[locale]/wartime">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const wartime = dict.wartime;
  const tasks = [wartime.t1, wartime.t2];
  const steps = [wartime.s1, wartime.s2, wartime.s3];

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title: wartime.crumb,
            description: wartime.lead,
            path: routes.wartime,
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: wartime.crumb, path: routes.wartime },
          ]),
        ]}
      />
      <main>
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <span aria-current="page">{wartime.crumb}</span>
          </nav>
        </Container>

        <Container className="wartime-open">
          <div className="wartime-open-meta">
            <p className="kicker">{wartime.kicker}</p>
            <p className="wartime-open-date">{wartime.date}</p>
          </div>
          <h1>{wartime.h1}</h1>
          <div className="wartime-open-foot">
            <p className="lead">{wartime.lead}</p>
            <div className="actions">
              <ButtonLink href={genocidePetition}>{wartime.cta.petition}</ButtonLink>
              <ButtonLink
                href={localePath(locale, routes.contacts)}
                variant="ghost"
              >
                {wartime.cta.join}
              </ButtonLink>
            </div>
          </div>
          <div className="wartime-pair">
            <figure>
              <div className="wartime-shot">
                <Image
                  src={images.wartime}
                  alt={wartime.photoAlt}
                  width={1536}
                  height={1024}
                  priority
                />
              </div>
              <figcaption>{wartime.photoCaption}</figcaption>
            </figure>
            <figure>
              <Image
                className="wartime-poster"
                src={images.wartimePoster}
                alt={wartime.posterAlt}
                width={940}
                height={788}
              />
              <figcaption>{wartime.posterCaption}</figcaption>
            </figure>
          </div>
        </Container>

        <section className="wartime-statement-section">
          <Container className="wartime-statement">
            <h2>{wartime.statement.h}</h2>
            <p className="wartime-statement-lead">{wartime.statement.p1}</p>
            <p className="muted">{wartime.statement.p2}</p>
          </Container>
        </section>

        <section>
          <Container>
            <p className="kicker">{wartime.tasks}</p>
            <ol className="wartime-aims">
              {tasks.map((item) => (
                <li key={item.h}>
                  <h3>{item.h}</h3>
                  <p className="muted">{item.p}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <section>
          <Container>
            <h2>{wartime.h2}</h2>
            <p className="muted wartime-intro">{wartime.p}</p>
            <ol className="wartime-steps">
              {steps.map((item) => (
                <li key={item.b}>
                  <h3>{item.b}</h3>
                  <p className="muted">{item.p}</p>
                </li>
              ))}
            </ol>
            <p className="wartime-petition">
              <a
                className="link"
                href={genocidePetition}
                rel="noreferrer"
                target="_blank"
              >
                {wartime.petition}
              </a>
            </p>
            <p className="muted wartime-law">
              {wartime.law.label}{" "}
              <a
                className="link"
                href={genocideConvention}
                rel="noreferrer"
                target="_blank"
              >
                {wartime.law.link}
              </a>
              .
            </p>
          </Container>
        </section>

        <section>
          <Container className="wartime-join">
            <p className="wartime-together">{wartime.join.together}</p>
            <h2>{wartime.join.h}</h2>
            <p className="muted">{wartime.join.p}</p>
            <div className="page-end">
              <ButtonLink href={genocidePetition}>{wartime.cta.petition}</ButtonLink>
              <ButtonLink
                href={localePath(locale, routes.contacts)}
                variant="ghost"
              >
                {wartime.cta.join}
              </ButtonLink>
              <ButtonLink href={localePath(locale)} variant="ghost">
                {wartime.cta.home}
              </ButtonLink>
            </div>
          </Container>
        </section>
      </main>
    </>
  );
}
