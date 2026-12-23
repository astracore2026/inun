import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { Hero } from "@/components/ui/hero";
import { MediaRow } from "@/components/ui/media-row";
import { routes } from "@/config/routes";
import { images } from "@/data/images";
import { getProjects } from "@/data/projects";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/projects">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return createPageMetadata({
    locale,
    dict,
    title: dict.projects.crumb,
    description: dict.projects.lead,
    path: routes.projects,
  });
}

export default async function ProjectsPage({
  params,
}: PageProps<"/[locale]/projects">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const projects = dict.projects;

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title: projects.crumb,
            description: projects.lead,
            path: routes.projects,
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: projects.crumb, path: routes.projects },
          ]),
        ]}
      />
      <main>
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <span aria-current="page">{projects.crumb}</span>
          </nav>
        </Container>

        <Hero
          kicker={projects.kicker}
          title={projects.h1}
          lead={projects.lead}
          image={images.projectLeadership}
          imageAlt=""
          priority
        />

        <Container>
          <div className="rows">
            {getProjects().map((project) => {
              const copy = projects[project.key];
              return (
                <MediaRow
                  key={project.id}
                  id={project.id}
                  image={project.image}
                  imageAlt={copy.h}
                  imageFit={project.imageFit}
                  meta={copy.d}
                  title={copy.h}
                  titleAs="h2"
                  text={copy.p}
                  href={localePath(locale, routes.project(project.id))}
                  more={projects.more}
                />
              );
            })}
          </div>
          <div className="page-end">
            <ButtonLink href={localePath(locale, routes.news)}>
              {projects.cta.news}
            </ButtonLink>
            <ButtonLink
              href={localePath(locale, routes.contacts)}
              variant="ghost"
            >
              {projects.cta.join}
            </ButtonLink>
          </div>
        </Container>
      </main>
    </>
  );
}
