export const routes = {
  home: "/",
  about: "/about",
  members: "/members",
  member: (slug: string) => `/members/${slug}`,
  projects: "/projects",
  project: (id: string) => `/projects/${id}`,
  news: "/news",
  newsItem: (slug: string) => `/news/${slug}`,
  wartime: "/wartime",
  contacts: "/contacts",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export const publishedRoutes = [
  { path: routes.home, priority: 1, changeFrequency: "weekly" },
  { path: routes.about, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.members, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.projects, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.news, priority: 0.8, changeFrequency: "weekly" },
  { path: routes.wartime, priority: 0.7, changeFrequency: "monthly" },
  { path: routes.contacts, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.privacy, priority: 0.3, changeFrequency: "yearly" },
  { path: routes.terms, priority: 0.3, changeFrequency: "yearly" },
] as const;
