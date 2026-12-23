import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { UkraineMap } from "@/components/map/ukraine-map";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { Hero } from "@/components/ui/hero";
import { MediaRow } from "@/components/ui/media-row";
import { SectionHead } from "@/components/ui/section-head";
import { Timeline } from "@/components/ui/timeline";
import { routes } from "@/config/routes";
import { getCities } from "@/data/cities";
import { images } from "@/data/images";
import {
  formatNewsDate,
  getFacebookNews,
  newsExcerpt,
  newsTitle,
} from "@/lib/facebook-news";
import { getPeople } from "@/data/people";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";
import { buildUkraineMap } from "@/lib/ukraine-map";

export async function generateMetadata({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    description: dict.home.lead,
    path: routes.home,
  });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const home = dict.home;
  const mapModel = buildUkraineMap();
  const homeNews = (await getFacebookNews()).slice(0, 3);
  const phases = [home.t1, home.t2, home.t3, home.t4, home.t5, home.t6];
  const mosaic = [
    { src: images.hero, alt: locale === "en" ? "Academic space" : "Академічний простір" },
    { src: images.summerSchool, alt: locale === "en" ? "Summer school" : "Літня школа" },
    { src: images.board, alt: locale === "en" ? "Board meeting" : "Засідання правління" },
    { src: images.handbook, alt: locale === "en" ? "Working materials" : "Робочі матеріали" },
    { src: images.networkMap, alt: locale === "en" ? "Expert network" : "Мережа експертів" },
  ];

  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          locale,
          dict,
          title: dict.meta.title,
          description: home.lead,
          path: routes.home,
        })}
      />
      <main>
        <Hero
          kicker={home.kicker}
          title={home.h1}
          lead={home.lead}
          image={images.projectLeadership}
          imageAlt={
            locale === "en"
              ? "Academic leadership seminar"
              : "Семінар академічного лідерства"
          }
          priority
        >
          <div className="actions">
            <ButtonLink href="#map">{home.cta.map}</ButtonLink>
            <ButtonLink href={localePath(locale, routes.about)} variant="ghost">
              {home.cta.about}
            </ButtonLink>
          </div>
        </Hero>

        <Container className="rule">
          <div>
            <b>2014</b>
            <span className="muted">{home.stat["2014"]}</span>
          </div>
          <div>
            <b>6</b>
            <span className="muted">{home.stat["6"]}</span>
          </div>
          <div>
            <b>169</b>
            <span className="muted">{home.stat["169"]}</span>
          </div>
        </Container>

        <section>
          <Container className="split">
            <p className="quote">{home.quote}</p>
            <div>
              <h2>{home.who.h2}</h2>
              <p className="muted">{home.who.p1}</p>
              <p className="muted">{home.who.p2}</p>
              <p>
                <Link className="link" href={localePath(locale, routes.about)}>
                  {home.who.link}
                </Link>
              </p>
            </div>
          </Container>
        </section>

        <Container className="mosaic">
          {mosaic.map((image) => (
            <Image
              key={image.src}
              src={image.src}
              alt={image.alt}
              width={800}
              height={440}
            />
          ))}
        </Container>

        <section>
          <Container>
            <SectionHead
              kicker={home.flag.kicker}
              title={home.flag.h2}
              href={localePath(locale, routes.projects)}
              linkLabel={home.flag.all}
            />
            <Timeline
              items={phases.map((phase) => ({
                title: phase.b,
                text: phase.p,
              }))}
            />
            <p className="muted flag-note">{home.flag.note}</p>
          </Container>
        </section>

        <section className="map-block" id="map">
          <Container>
            <UkraineMap
              locale={locale}
              model={mapModel}
              cities={getCities()}
              people={getPeople()}
              kicker={home.map.kicker}
              title={home.map.h2}
              lead={home.map.lead}
              labels={{
                aria: dict.map.aria,
                svg: dict.map.svg,
                city: dict.map.city.label,
                oblast: dict.map.oblast.label,
                oblastEmpty: dict.map.oblast.empty,
                experts: dict.map.experts,
                legend: dict.map.legend,
                legendLow: dict.map.legendLow,
                legendHigh: dict.map.legendHigh,
                choose: dict.map.choose.label,
                chooseOption: dict.map.choose.opt,
              }}
            />
          </Container>
        </section>

        <section className="news-home">
          <Container>
            <SectionHead
              kicker={home.now.kicker}
              title={home.now.h2}
              href={localePath(locale, routes.news)}
              linkLabel={home.now.all}
            />
            <div className="rows">
              {homeNews.map((item) => (
                <MediaRow
                  key={item.slug}
                  image={item.image}
                  imageAlt={newsTitle(item.message)}
                  meta={formatNewsDate(item.createdAt, locale)}
                  title={newsTitle(item.message)}
                  text={newsExcerpt(item.message)}
                  href={localePath(locale, routes.newsItem(item.slug))}
                  more={dict.news.read}
                />
              ))}
            </div>
          </Container>
        </section>

        <section className="map-block">
          <Container className="strip">
            <div>
              <p className="kicker">{home.war.kicker}</p>
              <h2>{home.war.h2}</h2>
              <p className="muted">{home.war.p}</p>
              <p>
                <ButtonLink
                  href={localePath(locale, routes.wartime)}
                  className="strip-cta"
                >
                  {home.war.cta}
                </ButtonLink>
              </p>
            </div>
            <Image
              src={images.wartime}
              alt=""
              width={720}
              height={280}
            />
          </Container>
        </section>

        <section>
          <Container>
            <p className="kicker">{home.partners.kicker}</p>
            <h2>{home.partners.h2}</h2>
            <p className="muted">{home.partners.p}</p>
            <p className="partners-cta">
              <ButtonLink href={localePath(locale, routes.contacts)}>
                {home.partners.cta}
              </ButtonLink>
            </p>
          </Container>
        </section>
      </main>
    </>
  );
}
