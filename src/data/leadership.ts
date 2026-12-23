export const leadershipOrgs = [
  "sumy",
  "nauqa",
  "fpr",
  "presidium",
  "vgo",
  "dnipro",
  "board",
] as const;

export type LeadershipOrg = (typeof leadershipOrgs)[number];

export type LeadershipEntry = {
  slug: string;
  org: LeadershipOrg;
};

export const aboutPresidium: LeadershipEntry[] = [
  { slug: "iurij-ivanovych-danko", org: "sumy" },
  { slug: "oleksandr-anatolijovych-khymenko", org: "nauqa" },
  { slug: "ihor-oleksandrovych-kabanov", org: "nauqa" },
  { slug: "artem-ievhenovych-artiukhov", org: "nauqa" },
  { slug: "iryna-oleksandrivna-dehtiarova", org: "fpr" },
  { slug: "nataliia-vadymivna-stukalo", org: "presidium" },
];

export const aboutBoard: LeadershipEntry[] = [
  { slug: "taras-volodymyrovych-finikov", org: "vgo" },
  { slug: "olesia-petrivna-vashchuk", org: "vgo" },
  { slug: "serhij-iakovych-kasian", org: "dnipro" },
  { slug: "1343-2", org: "board" },
  { slug: "polishchuk-olena-tymofiivna", org: "board" },
  { slug: "anastasiia-oleksiivna-simakhova", org: "board" },
];
