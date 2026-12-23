import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const project = path.join(root, "project");

function runWindowScript(file, key) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox);
  return sandbox.window[key];
}

function nest(flat) {
  const tree = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split(".");
    let cursor = tree;
    parts.forEach((part, index) => {
      if (index === parts.length - 1) {
        if (cursor[part] && typeof cursor[part] === "object") {
          cursor[part].label = value;
        } else {
          cursor[part] = value;
        }
        return;
      }
      if (typeof cursor[part] === "string") {
        cursor[part] = { label: cursor[part] };
      }
      cursor[part] ??= {};
      cursor = cursor[part];
    });
  }
  return tree;
}

function writeTs(file, exportName, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    `const ${exportName} = ${JSON.stringify(value, null, 2)} as const;\n\nexport default ${exportName};\n`,
  );
}

const groups = {
  common: [
    "title",
    "skip",
    "brand",
    "menu",
    "lang",
    "footer",
    "org",
    "crumbs",
    "meta",
    "notFound",
    "error",
    "loading",
  ],
  nav: ["nav"],
  home: ["index"],
  about: ["about"],
  members: ["members", "person"],
  projects: ["projects"],
  news: ["news", "os", "pr", "pb", "sm", "sc", "uq"],
  contacts: ["contacts"],
  wartime: ["wartime"],
  map: ["map"],
  legal: ["privacy", "terms"],
};

const extras = {
  uk: {
    crumbs: "Навігаційний ланцюжок",
    lang: { label: "Мова" },
    meta: {
      title: "Інноваційний університет",
      description:
        "Офіційний сайт ВГО «Інноваційний університет»: інформація про організацію, контакти й основні документи.",
    },
    brand: { short: "ІУ" },
    notFound: {
      title: "Сторінку не знайдено",
      description: "Запитаної сторінки не існує або її переміщено.",
      lead: "Такої адреси на сайті немає.",
      home: "На головну",
    },
    error: {
      title: "Щось пішло не так",
      description: "Сторінка тимчасово недоступна. Можна спробувати ще раз.",
      retry: "Повторити",
    },
    loading: {
      title: "Завантаження…",
      description: "Сторінка ще відкривається.",
    },
    privacy: {
      title: "Конфіденційність",
      description:
        "Політика конфіденційності сайту «Інноваційний університет»: як обробляються персональні дані.",
      lead: "Чернетка політики конфіденційності. Сюди пізніше додається юридичний текст.",
    },
    terms: {
      title: "Умови",
      description:
        "Умови користування сайтом «Інноваційний університет»: правила доступу й відповідальність сторін.",
      lead: "Чернетка користувацької угоди або умов використання.",
    },
  },
  en: {
    crumbs: "Breadcrumb",
    lang: { label: "Language" },
    meta: {
      title: "Innovative University",
      description:
        "Official website of AUA Innovative University: organisation details, contacts and key documents.",
    },
    brand: { short: "IU" },
    notFound: {
      title: "Page not found",
      description: "The requested page does not exist or has been moved.",
      lead: "This address is not on the site.",
      home: "Back home",
    },
    error: {
      title: "Something went wrong",
      description: "This page is temporarily unavailable. You can try again.",
      retry: "Try again",
    },
    loading: {
      title: "Loading…",
      description: "The page is still opening.",
    },
    privacy: {
      title: "Privacy",
      description:
        "Privacy policy of the Innovative University website: how personal data is processed.",
      lead: "Privacy policy draft. Legal text will be added here later.",
    },
    terms: {
      title: "Terms",
      description:
        "Terms of use for the Innovative University website: access rules and responsibilities.",
      lead: "Draft user agreement or terms of use.",
    },
  },
};

const i18n = runWindowScript(path.join(project, "js/i18n.js"), "INUN_I18N");

for (const locale of ["uk", "en"]) {
  const nested = nest(i18n.dict[locale]);
  nested.crumbs = extras[locale].crumbs;
  nested.lang = extras[locale].lang;
  nested.meta = extras[locale].meta;
  nested.brand = { ...nested.brand, ...extras[locale].brand };
  nested.notFound = extras[locale].notFound;
  nested.error = extras[locale].error;
  nested.loading = extras[locale].loading;
  nested.privacy = extras[locale].privacy;
  nested.terms = extras[locale].terms;
  nested.contacts = {
    ...nested.contacts,
    title: nested.contacts.crumb,
    description:
      locale === "uk"
        ? "Контакти «Інноваційного університету»: email, телефон і форма зворотного зв’язку."
        : "Innovative University contacts: email, phone and a feedback form.",
    email: "Email",
    name: nested.contacts.form.name,
    message: nested.contacts.form.msg,
    send: nested.contacts.form.send,
  };
  nested.about = {
    ...nested.about,
    title: nested.about.crumb,
    description:
      locale === "uk"
        ? "Інформація про ВГО «Інноваційний університет»: хто ми, чим займаємося і як з нами зв’язатися."
        : "About AUA Innovative University: who we are, what we do and how to reach us.",
  };
  nested.home = {
    title: nested.brand.name,
    lead: nested.index.lead,
    ...nested.index,
  };
  nested.nav = {
    ...nested.nav,
    main: locale === "uk" ? "Основна навігація" : "Main navigation",
    sections: locale === "uk" ? "Розділи сайту" : "Site sections",
    legal: locale === "uk" ? "Юридична інформація" : "Legal information",
    privacy: extras[locale].privacy.title,
    terms: extras[locale].terms.title,
  };

  const localeDir = path.join(root, "src/i18n/locales", locale);
  const indexLines = [];
  for (const [file, keys] of Object.entries(groups)) {
    const slice = {};
    for (const key of keys) {
      if (nested[key] !== undefined) slice[key] = nested[key];
    }
    if (file === "home") slice.home = nested.home;
    if (file === "nav") slice.nav = nested.nav;
    if (file === "about") slice.about = nested.about;
    if (file === "contacts") slice.contacts = nested.contacts;
    writeTs(path.join(localeDir, `${file}.ts`), file, slice);
    indexLines.push(`export { default as ${file} } from "./${file}";`);
  }
  fs.writeFileSync(path.join(localeDir, "index.ts"), `${indexLines.join("\n")}\n`);
}

const people = runWindowScript(path.join(project, "js/people.js"), "INUN_PEOPLE").map(
  (person) => ({
    ...person,
    photo: `/people/${path.basename(person.photo)}`,
    cityId: person.cityId || null,
  }),
);

const bios = {};
for (const person of people) {
  const htmlPath = path.join(project, "people", `${person.slug}.html`);
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, "utf8");
  const match = html.match(
    /<article class="wrap person-body">([\s\S]*?)<\/article>/,
  );
  if (match) bios[person.slug] = match[1].trim();
}

const cities = runWindowScript(path.join(project, "js/cities.js"), "INUN_CITIES");

const dataDir = path.join(root, "src/data");
fs.mkdirSync(path.join(dataDir, "generated"), { recursive: true });
fs.writeFileSync(
  path.join(dataDir, "generated/people.json"),
  `${JSON.stringify(people, null, 2)}\n`,
);
fs.writeFileSync(
  path.join(dataDir, "generated/people-bios.json"),
  `${JSON.stringify(bios, null, 2)}\n`,
);
fs.writeFileSync(
  path.join(dataDir, "generated/cities.json"),
  `${JSON.stringify(cities, null, 2)}\n`,
);

console.log(
  `locales split, people ${people.length}, bios ${Object.keys(bios).length}, cities ${cities.length}`,
);
