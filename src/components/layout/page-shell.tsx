import type { ReactNode } from "react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { localePath, type Locale } from "@/i18n/config";

type PageShellProps = {
  locale: Locale;
  title: string;
  description?: string;
  path?: string;
  homeLabel: string;
  crumbsLabel: string;
  children?: ReactNode;
};

export function PageShell({
  locale,
  title,
  description,
  path,
  homeLabel,
  crumbsLabel,
  children,
}: PageShellProps) {
  const showCrumbs = Boolean(path && path !== "/");

  return (
    <main className="page-main">
      <Container>
        {showCrumbs ? (
          <nav aria-label={crumbsLabel} className="crumbs">
            <Link href={localePath(locale)}>{homeLabel}</Link>
            {" / "}
            <span aria-current="page">{title}</span>
          </nav>
        ) : null}
        <h1>{title}</h1>
        {description ? <p className="lead">{description}</p> : null}
        {children}
      </Container>
    </main>
  );
}
