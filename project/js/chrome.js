const i18n = window.INUN_I18N;
const page = document.body.dataset.page || "";
const BASE = document.body.dataset.base || "";
const href = (path) => BASE + path;
const font = `<link href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&display=swap" rel="stylesheet">`;
if (!document.querySelector('link[href*="Commissioner"]')) {
  document.head.insertAdjacentHTML("beforeend", font);
}

const t = (key) => (i18n ? i18n.t(key) : key);
const currentLang = () => (i18n ? i18n.lang() : "uk");

const links = [
  ["about.html", "nav.about"],
  ["members.html", "nav.members"],
  ["projects.html", "nav.projects"],
  ["news.html", "nav.news"],
  ["wartime.html", "nav.wartime"],
];

const nav = links
  .map(([path, key]) => {
    const current = path === page ? ' aria-current="page"' : "";
    return `<a href="${href(path)}"${current} data-i18n="${key}">${t(key)}</a>`;
  })
  .join("");

const header = document.querySelector("[data-site-header]");
if (header) {
  header.innerHTML = `
    <header class="site-header">
      <div class="wrap header-bar">
        <a class="brand" href="${href("index.html")}">
          <img src="${href("assets/inun-logo.png?v=2")}" alt="${t("brand.name")}" data-i18n-aria="brand.name">
          <span class="sr-only" data-i18n="brand.name">${t("brand.name")}</span>
        </a>
        <nav class="nav" id="nav">${nav}</nav>
        <div class="header-end">
          <div class="lang-switch" role="group" aria-label="Language">
            <button type="button" data-lang="uk"${currentLang() === "uk" ? ' class="is-active"' : ""}>UA</button>
            <button type="button" data-lang="en"${currentLang() === "en" ? ' class="is-active"' : ""}>EN</button>
          </div>
          <a class="header-cta"${page === "contacts.html" ? ' aria-current="page"' : ""} href="${href("contacts.html")}" data-i18n="nav.write">${t("nav.write")}</a>
          <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav">
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>`;
}

const footer = document.querySelector("[data-site-footer]");
if (footer) {
  footer.innerHTML = `
    <footer class="footer">
      <div class="wrap footer-grid">
        <div>
          <strong data-i18n="footer.org">${t("footer.org")}</strong>
          <p class="muted" data-i18n="footer.addr" data-i18n-html>${t("footer.addr").replaceAll("\n", "<br>")}</p>
        </div>
        <div>
          <a href="${href("about.html")}" data-i18n="nav.about">${t("nav.about")}</a>
          <a href="${href("projects.html")}" data-i18n="nav.projects">${t("nav.projects")}</a>
        </div>
        <div>
          <a href="${href("news.html")}" data-i18n="nav.news">${t("nav.news")}</a>
          <a href="${href("members.html")}" data-i18n="nav.members">${t("nav.members")}</a>
        </div>
        <div>
          <a href="${href("contacts.html")}" data-i18n="nav.contacts">${t("nav.contacts")}</a>
          <a href="https://www.facebook.com/innovateuni/">Facebook</a>
        </div>
      </div>
    </footer>`;
}

const siteHeader = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector(".nav");

const setMenu = (open) => {
  if (!toggle || !menu) return;
  menu.classList.toggle("open", open);
  toggle.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? t("menu.close") : t("menu.open"));
  document.body.classList.toggle("menu-open", open);
};

if (toggle && menu) {
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
}

document.querySelectorAll(".lang-switch [data-lang]").forEach((btn) => {
  btn.addEventListener("click", () => i18n.setLang(btn.dataset.lang));
});

document.addEventListener("inun:lang", () => {
  const current = currentLang();
  document.querySelectorAll(".lang-switch [data-lang]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === current);
  });
  if (toggle) toggle.setAttribute("aria-label", t("menu.open"));
});

if (siteHeader) {
  const onScroll = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  siteHeader.addEventListener("pointerenter", () => siteHeader.classList.add("is-solid"));
  siteHeader.addEventListener("pointerleave", () => siteHeader.classList.remove("is-solid"));
}

i18n?.apply();
