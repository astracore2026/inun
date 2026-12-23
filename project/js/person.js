(function () {
  const article = document.querySelector(".person-body");
  const hero = document.querySelector(".person-hero");
  if (!article && !hero) return;

  const t = (key, fallback) => (window.INUN_I18N ? window.INUN_I18N.t(key) : fallback || key);

  const MONTH =
    "січень|лютий|березень|квітень|травень|червень|липень|серпень|вересень|жовтень|листопад|грудень";
  const dateBit =
    `(?:з\\s+)?(?:(?:${MONTH})\\s+)?\\d{4}(?:\\s*[–—−-]\\s*\\d{4})?(?:\\s*рр?\\.?)?(?:\\s+по\\s+теперішній\\s+час)?|по\\s+теперішній\\s+час|теперішній\\s+час`;
  const dateLineRe = new RegExp(`^(?:${dateBit})(?:\\s*[–—−-]\\s*(?:${dateBit}))?$`, "i");
  const inlineRe = new RegExp(
    `^((?:${dateBit})(?:\\s*[–—−-]\\s*(?:${dateBit}))?)\\s*[–—−-]\\s+(.+)$`,
    "i"
  );
  const isDateLine = (text) => dateLineRe.test(text.replace(/\s+/g, " ").trim());

  const shortTitle = (title) => {
    if (title.length <= 24) return title;
    if (title.startsWith("Професійна")) return "Робота";
    if (title.startsWith("Участь у проєкті")) return "Проєкт";
    if (title.startsWith("Участь у громадських")) return "Організації";
    if (title.startsWith("Сфера")) return "Інтереси";
    if (title.startsWith("Реалізовані")) return "Гранти";
    if (title.startsWith("Програми")) return "Програми";
    if (title.startsWith("Публікації")) return "Публікації";
    if (title.startsWith("Громадська")) return "Громадська";
    if (title.startsWith("Стажування")) return "Стажування";
    return title.split(/[.(]/)[0].trim();
  };

  const makeItem = (when, whatHtml) => {
    const item = document.createElement("div");
    item.className = "job-item";
    const time = document.createElement("div");
    time.className = "job-when";
    time.textContent = when;
    const what = document.createElement("p");
    what.className = "job-what";
    what.innerHTML = whatHtml;
    item.append(time, what);
    return item;
  };

  const wrapJobs = (root) => {
    const items = [...root.querySelectorAll(":scope > .job-item")];
    if (!items.length) return;
    const list = document.createElement("div");
    list.className = "job-list";
    items[0].before(list);
    items.forEach((item) => list.appendChild(item));
  };

  const formatEntries = (root) => {
    const nodes = [...root.children];
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      const next = nodes[i + 1];
      if (node.tagName !== "P" || !next || next.tagName !== "P") continue;
      const a = node.textContent.replace(/\s+/g, " ").trim();
      const b = next.textContent.replace(/\s+/g, " ").trim();
      if (!isDateLine(a) || isDateLine(b) || !b) continue;
      node.replaceWith(makeItem(a, next.innerHTML));
      next.remove();
    }

    [...root.querySelectorAll(":scope > p")].forEach((p) => {
      const text = p.textContent.replace(/\s+/g, " ").trim();
      if (isDateLine(text)) return;
      const match = text.match(inlineRe);
      if (!match) return;
      const when = match[1].replace(/\s+/g, " ").trim();
      const what = match[2].trim();
      if (!what || isDateLine(what)) return;
      p.replaceWith(makeItem(when, what.charAt(0).toUpperCase() + what.slice(1)));
    });

    wrapJobs(root);
  };

  const mergeLists = (root) => {
    [...root.querySelectorAll("ul")].forEach((ul) => {
      const next = ul.nextElementSibling;
      if (next && next.tagName === "UL") {
        [...next.children].forEach((li) => ul.appendChild(li));
        next.remove();
        mergeLists(root);
      }
    });
  };

  document.body.classList.add("is-person");

  let read = null;
  let jump = null;
  let end = null;

  if (article) {
    end = article.querySelector(".page-end");
    const blocks = [...article.children].filter((el) => el !== end);
    const sections = [];
    let current = null;

    blocks.forEach((el) => {
      if (el.tagName === "H2") {
        current = document.createElement("section");
        current.className = "person-section";
        el.id = `section-${sections.length + 1}`;
        current.appendChild(el);
        sections.push(current);
        return;
      }
      if (!current) {
        current = document.createElement("section");
        current.className = "person-section";
        sections.push(current);
      }
      current.appendChild(el);
    });

    sections.forEach((section) => {
      mergeLists(section);
      formatEntries(section);
      const heading = section.querySelector("h2")?.textContent || "";
      if (heading.startsWith("Сфера") || heading.startsWith("Напрямок")) {
        section.classList.add("is-accent");
      }
    });

    jump = document.createElement("nav");
    jump.className = "person-jump";
    jump.setAttribute("aria-label", "Розділи");
    sections.forEach((section) => {
      const heading = section.querySelector("h2");
      if (!heading) return;
      const link = document.createElement("a");
      link.href = `#${heading.id}`;
      link.textContent = shortTitle(heading.textContent);
      jump.appendChild(link);
    });

    read = document.createElement("div");
    read.className = "person-read";
    sections.forEach((section) => read.appendChild(section));
    if (end) read.appendChild(end);
  }

  if (hero) {
    const photo = hero.querySelector(".person-photo, .person-photo-empty");
    const facts = hero.querySelector(".person-facts");
    const lead = hero.querySelector(".lead");
    const copy = hero.querySelector("div") || hero;
    const factRows = facts ? [...facts.children] : [];

    if (lead && !lead.closest(".person-field")) {
      const field = document.createElement("div");
      field.className = "person-field";
      const label = document.createElement("span");
      label.className = "person-field-label";
      label.dataset.i18n = "person.degree";
      label.textContent = t("person.degree", "Посада / звання");
      lead.className = "person-field-value";
      lead.replaceWith(field);
      field.append(label, lead);
    }

    const pills = document.createElement("div");
    pills.className = "actions person-pills";
    factRows.forEach((row) => {
      const link = row.querySelector("a");
      const label = (row.querySelector("span")?.textContent || "").trim();
      if (!label || !link) return;
      const chip = document.createElement(link ? "a" : "span");
      chip.className = "btn btn-ghost";
      if (link) {
        chip.href = link.getAttribute("href");
        if (link.host && link.host !== location.host) {
          chip.target = "_blank";
          chip.rel = "noopener";
        }
        if ((link.getAttribute("href") || "").startsWith("mailto:")) {
          chip.className = "btn";
        }
      }
      chip.textContent = label;
      pills.appendChild(chip);
    });
    if (pills.childElementCount) copy.appendChild(pills);

    const side = document.createElement("aside");
    side.className = "person-side";
    if (photo) side.appendChild(photo);
    if (factRows.length) {
      const contacts = document.createElement("div");
      contacts.className = "person-side-contacts";
      factRows.forEach((row) => {
        const item = document.createElement("div");
        item.className = "person-side-row";
        const label = document.createElement("span");
        label.textContent = (row.querySelector("span")?.textContent || "").trim();
        item.appendChild(label);
        const value = row.querySelector("strong");
        if (value) item.appendChild(value.cloneNode(true));
        contacts.appendChild(item);
      });
      side.appendChild(contacts);
    }
    facts?.remove();

    const top = document.createElement("section");
    top.className = "wrap person-top";
    if (copy && copy !== hero) top.appendChild(copy);

    const split = document.createElement("div");
    split.className = "wrap person-split";
    const main = document.createElement("div");
    main.className = "person-main";
    if (jump) main.appendChild(jump);
    if (read) main.appendChild(read);
    split.append(side, main);
    hero.replaceWith(top, split);
    if (article) article.remove();
  } else if (article && read) {
    article.className = "wrap person-layout";
    article.replaceChildren(jump, read);
  }
})();
