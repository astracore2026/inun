const filters = document.querySelector("[data-filters]");
const search = document.querySelector("[data-search]");
const items = [...document.querySelectorAll("[data-tags]")];

function apply() {
  const active = filters?.querySelector('[aria-pressed="true"]')?.dataset.filter || "all";
  const q = (search?.value || "").trim().toLowerCase();
  items.forEach((el) => {
    const tags = el.dataset.tags || "";
    const text = el.textContent.toLowerCase();
    const okTag = active === "all" || tags.includes(active);
    const okQ = !q || text.includes(q);
    el.classList.toggle("is-hidden", !(okTag && okQ));
  });
}

filters?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false"));
  btn.setAttribute("aria-pressed", "true");
  apply();
});

search?.addEventListener("input", apply);
