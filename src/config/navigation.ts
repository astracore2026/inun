import { routes } from "@/config/routes";

export const navigation = {
  header: [
    { href: routes.about, key: "about" },
    { href: routes.members, key: "members" },
    { href: routes.projects, key: "projects" },
    { href: routes.news, key: "news" },
    { href: routes.wartime, key: "wartime" },
  ],
  footer: [
    [
      { href: routes.about, key: "about" },
      { href: routes.projects, key: "projects" },
    ],
    [
      { href: routes.news, key: "news" },
      { href: routes.members, key: "members" },
    ],
    [{ href: routes.contacts, key: "contacts" }],
  ],
  legal: [
    { href: routes.privacy, key: "privacy" },
    { href: routes.terms, key: "terms" },
  ],
  catalog: [
    { href: routes.home, key: "home" },
    { href: routes.about, key: "about" },
    { href: routes.members, key: "members" },
    { href: routes.projects, key: "projects" },
    { href: routes.news, key: "news" },
    { href: routes.wartime, key: "wartime" },
    { href: routes.contacts, key: "contacts" },
  ],
} as const;
