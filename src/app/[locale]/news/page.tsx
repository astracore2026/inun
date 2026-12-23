import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { NewsMore } from "@/components/news/news-more";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { contactsConfig } from "@/config/contacts";
import { routes } from "@/config/routes";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import {
  formatNewsDate,
  getFacebookNews,
  newsExcerpt,
  newsTitle,
} from "@/lib/facebook-news";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/news">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: dict.news.crumb,
    description: dict.news.lead,
    path: routes.news,
  });
}

export default async function NewsPage({
  params,
}: PageProps<"/[locale]/news">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const stories = await getFacebookNews();
  const [lead, ...afterLead] = stories;
  const side = afterLead.slice(0, 3);
  const rest = afterLead.slice(3);

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title: dict.news.crumb,
            description: dict.news.lead,
            path: routes.news,
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: dict.news.crumb, path: routes.news },
          ]),
        ]}
      />
      <main>
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <span aria-current="page">{dict.news.crumb}</span>
          </nav>
        </Container>

        <Container className="news-intro">
          <p className="kicker">{dict.news.kicker}</p>
          <h1>{dict.news.h1}</h1>
          <p className="lead">{dict.news.lead}</p>
        </Container>

        {lead ? (
          <Container className="news-top">
            <Link
              className="news-lead"
              href={localePath(locale, routes.newsItem(lead.slug))}
            >
              <span className="news-lead-media">
                {lead.image ? (
                  <Image
                    src={lead.image}
                    alt={newsTitle(lead.message)}
                    width={lead.width}
                    height={lead.height}
                    priority
                  />
                ) : null}
              </span>
              <div className="news-lead-copy">
                <p className="kicker">{dict.news.featured}</p>
                <p className="muted">{formatNewsDate(lead.createdAt, locale)}</p>
                <h2>{newsTitle(lead.message)}</h2>
                <p className="muted">{newsExcerpt(lead.message)}</p>
                <span className="row-more">{dict.news.read}</span>
              </div>
            </Link>
            <div className="news-side">
              {side.map((item) => (
                <Link
                  key={item.slug}
                  className="news-side-item"
                  href={localePath(locale, routes.newsItem(item.slug))}
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt=""
                      width={item.width}
                      height={item.height}
                    />
                  ) : null}
                  <div>
                    <p className="muted">{formatNewsDate(item.createdAt, locale)}</p>
                    <h2>{newsTitle(item.message)}</h2>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        ) : (
          <Container>
            <p className="muted">{dict.news.empty}</p>
          </Container>
        )}

        <section>
          <Container>
            {rest.length > 0 ? (
              <>
                <p className="kicker">{dict.news.later}</p>
                <NewsMore
                  moreLabel={dict.news.loadMore}
                  stories={rest.map((item) => ({
                    slug: item.slug,
                    href: localePath(locale, routes.newsItem(item.slug)),
                    image: item.image,
                    width: item.width,
                    height: item.height,
                    alt: newsTitle(item.message),
                    date: formatNewsDate(item.createdAt, locale),
                    title: newsTitle(item.message),
                    excerpt: newsExcerpt(item.message),
                  }))}
                />
              </>
            ) : null}
            <p className="news-facebook">
              <ButtonLink href={contactsConfig.facebook} variant="ghost">
                {dict.news.facebook}
              </ButtonLink>
            </p>
          </Container>
        </section>
      </main>
    </>
  );
}
