import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { routes } from "@/config/routes";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import {
  formatNewsDate,
  getFacebookNews,
  getFacebookNewsItem,
  newsExcerpt,
  newsParagraphs,
  newsTitle,
} from "@/lib/facebook-news";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export const instant = false;

export async function generateStaticParams() {
  const posts = await getFacebookNews();
  return posts.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/news/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const item = await getFacebookNewsItem(slug);
  if (!item) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: newsTitle(item.message),
    description: newsExcerpt(item.message),
    path: routes.newsItem(item.slug),
  });
}

export default async function NewsStoryPage({
  params,
}: PageProps<"/[locale]/news/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const item = await getFacebookNewsItem(slug);
  if (!item) notFound();
  const dict = getDictionary(locale);
  const title = newsTitle(item.message);

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title,
            description: newsExcerpt(item.message),
            path: routes.newsItem(item.slug),
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: dict.news.crumb, path: routes.news },
            { name: title, path: routes.newsItem(item.slug) },
          ]),
        ]}
      />
      <main>
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <Link href={localePath(locale, routes.news)}>{dict.nav.news}</Link>
            {" / "}
            <span aria-current="page">{title}</span>
          </nav>
        </Container>

        <article>
          <Container className="news-article">
            <p className="kicker">{formatNewsDate(item.createdAt, locale)}</p>
            <h1>{title}</h1>
            {item.image ? (
              <Image
                src={item.image}
                alt={title}
                width={item.width}
                height={item.height}
                priority
              />
            ) : null}
            {newsParagraphs(item.message).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <div className="page-end">
              <ButtonLink href={item.facebook}>{dict.news.source}</ButtonLink>
              <ButtonLink
                href={localePath(locale, routes.news)}
                variant="ghost"
              >
                {dict.news.back}
              </ButtonLink>
            </div>
          </Container>
        </article>
      </main>
    </>
  );
}
