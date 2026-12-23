import type { MetadataRoute } from "next";

import { publishedRoutes, routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { getFacebookNews } from "@/lib/facebook-news";
import { getPeople } from "@/data/people";
import { getProjects } from "@/data/projects";
import { localePath, locales } from "@/i18n/config";

function sitemapEntry(path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]) {
  return locales.map((locale) => ({
    url: `${siteConfig.url}${localePath(locale, path)}`,
    lastModified: "2026-12-23",
    changeFrequency,
    priority,
    alternates: {
      languages: {
        uk: `${siteConfig.url}${localePath("uk", path)}`,
        en: `${siteConfig.url}${localePath("en", path)}`,
      },
    },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = publishedRoutes.flatMap((page) =>
    sitemapEntry(page.path, page.priority, page.changeFrequency),
  );
  const projectPages = getProjects().flatMap((project) =>
    sitemapEntry(routes.project(project.id), 0.7, "monthly"),
  );
  const newsPages = (await getFacebookNews()).flatMap((item) =>
    sitemapEntry(routes.newsItem(item.slug), 0.6, "weekly"),
  );
  const memberPages = getPeople().flatMap((person) =>
    sitemapEntry(routes.member(person.slug), 0.5, "monthly"),
  );

  return [...pages, ...projectPages, ...newsPages, ...memberPages];
}
