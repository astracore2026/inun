import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import Loading from "../../loading";

import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { GallerySlider } from "@/components/ui/gallery-slider";
import { Hero } from "@/components/ui/hero";
import { MediaRow } from "@/components/ui/media-row";
import { Timeline } from "@/components/ui/timeline";
import { routes } from "@/config/routes";
import { getProject, getProjects } from "@/data/projects";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";
import { createPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = getProject(slug);
  if (!project) notFound();
  const dict = getDictionary(locale);
  const copy = dict.projects[project.key];

  return createPageMetadata({
    locale,
    dict,
    title: copy.h,
    description: copy.lead,
    path: routes.project(project.id),
  });
}

export default function ProjectPage({
  params,
}: PageProps<"/[locale]/projects/[slug]">) {
  return (
    <Suspense fallback={<Loading />}>
      <ProjectDetails params={params} />
    </Suspense>
  );
}

async function ProjectDetails({
  params,
}: {
  params: PageProps<"/[locale]/projects/[slug]">["params"];
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = getProject(slug);
  if (!project) notFound();
  const dict = getDictionary(locale);
  const projects = dict.projects;
  const copy = projects[project.key];
  const slides = project.gallery.map((slide, index) => ({
    src: slide.src,
    fit: slide.fit,
    alt: copy.gallery[index] ?? copy.h,
    caption: copy.gallery[index] ?? copy.h,
  }));
  const related = getProjects().filter((item) => item.id !== project.id);

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            locale,
            dict,
            title: copy.h,
            description: copy.lead,
            path: routes.project(project.id),
          }),
          breadcrumbJsonLd(locale, [
            { name: dict.nav.home, path: routes.home },
            { name: projects.crumb, path: routes.projects },
            { name: copy.h, path: routes.project(project.id) },
          ]),
        ]}
      />
      <main>
        <Container>
          <nav aria-label={dict.crumbs} className="crumbs">
            <Link href={localePath(locale)}>{dict.nav.home}</Link>
            {" / "}
            <Link href={localePath(locale, routes.projects)}>{projects.crumb}</Link>
            {" / "}
            <span aria-current="page">{copy.h}</span>
          </nav>
        </Container>

        <Hero
          kicker={copy.d}
          title={copy.h}
          lead={copy.lead}
          image={project.image}
          imageAlt={copy.photoAlt}
          imageFit={project.imageFit}
          priority
        />

        <Container>
          <div className="rule">
            {copy.facts.map((fact) => (
              <div key={fact.s}>
                <b>{fact.b}</b>
                <span>{fact.s}</span>
              </div>
            ))}
          </div>
        </Container>

        <section>
          <Container>
            <p className="kicker">{projects.gallery}</p>
            <GallerySlider slides={slides} labels={projects.slider} />
          </Container>
        </section>

        <section>
          <Container className="split">
            <div>
              <h2>{projects.about}</h2>
              {copy.about.map((paragraph) => (
                <p key={paragraph} className="muted">
                  {paragraph}
                </p>
              ))}
              {copy.links.length > 0 ? (
                <div className="project-links">
                  <p className="kicker">{projects.materials}</p>
                  {copy.links.map((link) => (
                    <a
                      key={link.href}
                      className="link"
                      href={link.href}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
            <div>
              <h2>{projects.moments}</h2>
              <div className="project-moments">
                {copy.moments.map((moment) => (
                  <article key={moment.h}>
                    <p className="muted">{moment.d}</p>
                    <div>
                      <h3>{moment.h}</h3>
                      <p className="muted">{moment.p}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </Container>
        </section>

        {copy.phases.length > 0 ? (
          <section>
            <Container>
              <p className="kicker">{projects.phases}</p>
              <Timeline
                items={copy.phases.map((phase) => ({
                  title: phase.b,
                  text: phase.p,
                }))}
              />
            </Container>
          </section>
        ) : null}

        <section>
          <Container>
            <p className="kicker">{projects.related}</p>
            <div className="rows">
              {related.map((item) => {
                const relatedCopy = projects[item.key];
                return (
                  <MediaRow
                    key={item.id}
                    image={item.image}
                    imageAlt={relatedCopy.h}
                    imageFit={item.imageFit}
                    meta={relatedCopy.d}
                    title={relatedCopy.h}
                    titleAs="h3"
                    text={relatedCopy.p}
                    href={localePath(locale, routes.project(item.id))}
                    more={projects.more}
                  />
                );
              })}
            </div>
            <div className="page-end">
              <ButtonLink href={localePath(locale, routes.projects)}>
                {projects.back}
              </ButtonLink>
              <ButtonLink
                href={localePath(locale, routes.contacts)}
                variant="ghost"
              >
                {projects.cta.join}
              </ButtonLink>
            </div>
          </Container>
        </section>
      </main>
    </>
  );
}
