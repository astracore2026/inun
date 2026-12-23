(function () {
  const people = window.INUN_PEOPLE || [];
  const t = (key) => (window.INUN_I18N ? window.INUN_I18N.t(key) : key);

  function card(p) {
    const img = p.photo
      ? `<img src="${p.photo}" alt="">`
      : `<div class="person-card-empty">${(p.name || "?")[0]}</div>`;
    return `<a class="person-card" href="people/${p.slug}.html">
      ${img}
      <div class="person-card-body">
        <h3>${p.name}</h3>
        ${p.role ? `<p class="muted person-card-role">${p.role}</p>` : ""}
        ${p.city ? `<p class="person-card-city">${p.city}</p>` : ""}
      </div>
    </a>`;
  }

  function fill(sel, list) {
    const el = document.querySelector(sel);
    if (el) el.innerHTML = list.map(card).join("");
  }

  fill("[data-presidium]", people.filter((p) => p.presidium));
  fill("[data-board]", people.filter((p) => p.board));

  const grid = document.querySelector("[data-people]");
  const search = document.querySelector("[data-people-search]");
  function render() {
    if (search) search.placeholder = t("members.search");
    const q = (search?.value || "").trim().toLowerCase();
    const list = people.filter((p) => {
      const hay = `${p.name} ${p.city} ${p.role}`.toLowerCase();
      return !q || hay.includes(q);
    });
    if (grid) grid.innerHTML = list.map(card).join("");
  }
  search?.addEventListener("input", render);
  render();
  document.addEventListener("inun:lang", render);
})();
