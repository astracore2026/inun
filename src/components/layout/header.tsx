"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Container } from "@/components/layout/container";
import { contactsConfig } from "@/config/contacts";
import { navigation } from "@/config/navigation";
import { routes } from "@/config/routes";
import { localePath, locales, switchLocalePath, type Locale } from "@/i18n/config";

export type HeaderLabels = {
  brand: string;
  navMain: string;
  links: {
    about: string;
    members: string;
    projects: string;
    news: string;
    wartime: string;
  };
  write: string;
  contacts: string;
  contactKicker: string;
  lang: string;
  menuOpen: string;
  menuClose: string;
  emailLabel: string;
  phoneLabel: string;
  addressLabel: string;
  address: string;
  socialLabel: string;
};

type HeaderProps = {
  locale: Locale;
  labels: HeaderLabels;
  pathname?: string;
};

export function Header(props: HeaderProps) {
  const pathname = usePathname();
  return <HeaderView {...props} pathname={pathname} />;
}

export function HeaderFallback(props: HeaderProps) {
  return <HeaderView {...props} pathname={props.pathname ?? ""} />;
}

function HeaderView({ locale, labels, pathname = "" }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    document.body.classList.toggle("menu-open", open);
    return () => {
      document.documentElement.classList.remove("menu-open");
      document.body.classList.remove("menu-open");
    };
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const headerClass = [
    "site-header",
    scrolled ? "is-scrolled" : "",
    solid || open ? "is-solid" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const contactsHref = localePath(locale, routes.contacts);

  return (
    <div className="site-header-wrap">
      <header
        className={headerClass}
        onPointerEnter={() => setSolid(true)}
        onPointerLeave={() => setSolid(false)}
      >
        <Container className="header-bar">
          <Link
            href={localePath(locale)}
            className="brand"
            aria-label={labels.brand}
          >
            <Image
              src="/inun-logo.png"
              alt=""
              width={220}
              height={52}
              priority
            />
            <span className="sr-only">{labels.brand}</span>
          </Link>
          <nav
            id="nav"
            className={`nav ${open ? "open" : ""}`}
            aria-label={labels.navMain}
          >
            {navigation.header.map((item) => {
              const href = localePath(locale, item.href);
              const current =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={item.href}
                  href={href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {labels.links[item.key]}
                </Link>
              );
            })}
            <Link
              className="nav-contacts"
              href={contactsHref}
              aria-current={pathname === contactsHref ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {labels.contacts}
            </Link>
            <div className="nav-extra">
              <div className="nav-contacts-block">
                <p className="kicker">{labels.contactKicker}</p>
                <a href={`mailto:${contactsConfig.email}`}>
                  <span>{labels.emailLabel}</span>
                  {contactsConfig.email}
                </a>
                <a href={`tel:${contactsConfig.phoneHref}`}>
                  <span>{labels.phoneLabel}</span>
                  {contactsConfig.phone}
                </a>
                <p>
                  <span>{labels.addressLabel}</span>
                  {labels.address}
                </p>
              </div>
              <div className="nav-social">
                <p className="kicker">{labels.socialLabel}</p>
                <a
                  href={contactsConfig.facebook}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Facebook
                </a>
              </div>
            </div>
          </nav>
          <div className="header-end">
            <div className="lang-switch" role="group" aria-label={labels.lang}>
              {locales.map((item) => {
                const href = switchLocalePath(pathname, item);
                const active = item === locale;
                return (
                  <Link
                    key={item}
                    href={href}
                    hrefLang={item}
                    lang={item}
                    className={active ? "is-active" : undefined}
                    aria-current={active ? "true" : undefined}
                    onClick={() => {
                      document.cookie = `inun-lang=${item};path=/;max-age=31536000;samesite=lax`;
                      setOpen(false);
                    }}
                  >
                    {item === "uk" ? "UA" : "EN"}
                  </Link>
                );
              })}
            </div>
            <Link
              href={contactsHref}
              className="header-cta"
              aria-current={pathname === contactsHref ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {labels.write}
            </Link>
            <button
              className={`nav-toggle ${open ? "is-open" : ""}`}
              type="button"
              aria-expanded={open}
              aria-controls="nav"
              aria-label={open ? labels.menuClose : labels.menuOpen}
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
            </button>
          </div>
        </Container>
      </header>
    </div>
  );
}
