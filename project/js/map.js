(function () {
  const el = document.getElementById("ua-map");
  if (!el || !window.INUN_CITIES) return;

  const NAMES = {
    "Kherson Oblast": "Херсонська область",
    "Volyn Oblast": "Волинська область",
    "Rivne Oblast": "Рівненська область",
    "Zhytomyr Oblast": "Житомирська область",
    "Kyiv Oblast": "Київська область",
    "Chernihiv Oblast": "Чернігівська область",
    "Sumy Oblast": "Сумська область",
    "Kharkiv Oblast": "Харківська область",
    "Luhansk Oblast": "Луганська область",
    "Donetsk Oblast": "Донецька область",
    "Zaporizhia Oblast": "Запорізька область",
    "Lviv Oblast": "Львівська область",
    "Ivano-Frankivsk Oblast": "Івано-Франківська область",
    "Zakarpattia Oblast": "Закарпатська область",
    "Ternopil Oblast": "Тернопільська область",
    "Chernivtsi Oblast": "Чернівецька область",
    "Odessa Oblast": "Одеська область",
    "Mykolaiv Oblast": "Миколаївська область",
    "Autonomous Republic of Crimea": "Автономна Республіка Крим",
    "Vinnytsia Oblast": "Вінницька область",
    "Khmelnytskyi Oblast": "Хмельницька область",
    "Cherkasy Oblast": "Черкаська область",
    "Poltava Oblast": "Полтавська область",
    "Dnipropetrovsk Oblast": "Дніпропетровська область",
    "Kirovohrad Oblast": "Кіровоградська область",
    Kyiv: "Київ",
    Sevastopol: "Севастополь",
  };

  const CITY_ISO = {
    kyiv: "UA-30",
    kharkiv: "UA-63",
    dnipro: "UA-12",
    lviv: "UA-46",
    odesa: "UA-51",
    sumy: "UA-59",
    ternopil: "UA-61",
    cherkasy: "UA-71",
    chernivtsi: "UA-77",
    uzhhorod: "UA-21",
    vinnytsia: "UA-05",
    lutsk: "UA-07",
    zhytomyr: "UA-18",
    poltava: "UA-53",
    mykolaiv: "UA-48",
    zaporizhzhia: "UA-23",
    berdiansk: "UA-23",
    donetsk: "UA-14",
    luhansk: "UA-09",
    ivanofrankivsk: "UA-26",
  };

  const panel = document.getElementById("city-panel");
  const select = document.getElementById("city-select");
  const t = (key, vars) => (window.INUN_I18N ? window.INUN_I18N.t(key, vars) : key);
  const isEn = () => window.INUN_I18N?.lang() === "en";

  function linkedIso(iso) {
    if (iso === "UA-30" || iso === "UA-32") return ["UA-30", "UA-32"];
    return [iso];
  }

  function initials(name) {
    return name
      .split(" ")
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase();
  }

  function bboxOf(geo) {
    let minX = 180, minY = 90, maxX = -180, maxY = -90;
    const walk = (c) => {
      if (typeof c[0] === "number") {
        minX = Math.min(minX, c[0]);
        maxX = Math.max(maxX, c[0]);
        minY = Math.min(minY, c[1]);
        maxY = Math.max(maxY, c[1]);
        return;
      }
      c.forEach(walk);
    };
    geo.features.forEach((f) => walk(f.geometry.coordinates));
    return { minX, minY, maxX, maxY };
  }

  function polygonsOf(geom) {
    return geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  }

  function ringPath(ring, project) {
    return ring
      .map((c, i) => {
        const [x, y] = project(c[0], c[1]);
        return `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(" ") + " Z";
  }

  function citiesForIso(iso) {
    const set = new Set(linkedIso(iso));
    return window.INUN_CITIES.filter((c) => set.has(CITY_ISO[c.id]));
  }

  function cityName(city) {
    return isEn() ? city.nameEn || city.name : city.name;
  }

  function oblastName(enName) {
    return isEn() ? enName : NAMES[enName] || enName;
  }

  function personOrg(person) {
    return isEn() ? person[2] || person[1] : person[1];
  }

  fetch("js/ukraine-oblasts.geojson")
    .then((r) => r.json())
    .then((geo) => {
      const box = bboxOf(geo);
      const pad = 18;
      const w = 820;
      const h = 540;
      const cx = (box.minX + box.maxX) / 2;
      const cy = (box.minY + box.maxY) / 2;
      const cos = Math.cos((cy * Math.PI) / 180);
      const spanX = (box.maxX - box.minX) * cos;
      const spanY = box.maxY - box.minY;
      const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);

      function project(lon, lat) {
        const x = w / 2 + (lon - cx) * cos * scale;
        const y = h / 2 - (lat - cy) * scale;
        return [x, y];
      }

      const oblastPaths = geo.features
        .map((feature) => {
          const iso = feature.properties.iso;
          const enName = feature.properties.name;
          const d = polygonsOf(feature.geometry)
            .map((polygon) => polygon.map((ring) => ringPath(ring, project)).join(" "))
            .join(" ");
          return `<path class="oblast" data-iso="${iso}" data-name-en="${enName}" d="${d}"></path>`;
        })
        .join("");

      const cityMarks = window.INUN_CITIES.map((city) => {
        const [x, y] = project(city.lng, city.lat);
        return `
          <g class="city-mark" data-city="${city.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
            <circle r="11"></circle>
            <text dy="4">${city.count}</text>
          </g>`;
      }).join("");

      el.innerHTML = `
        <svg viewBox="0 0 ${w} ${h}" role="img">
          <g class="oblast-layer">${oblastPaths}</g>
          <g class="city-layer">${cityMarks}</g>
        </svg>`;
      el.querySelector("svg")?.setAttribute("aria-label", t("map.svg"));
      el.setAttribute("aria-label", t("map.aria"));

      let selection = { type: "city", id: "kyiv" };

      function peopleFromCity(city) {
        const directory = (window.INUN_PEOPLE || []).filter((p) => p.cityId === city.id);
        if (directory.length) return directory;
        return (city.people || []).map((row) => ({
          name: row[0],
          role: personOrg(row),
          city: cityName(city),
          photo: "",
          slug: "",
        }));
      }

      function peopleFromIso(iso) {
        const cities = citiesForIso(iso);
        const ids = new Set(cities.map((c) => c.id));
        const directory = (window.INUN_PEOPLE || []).filter((p) => ids.has(p.cityId));
        if (directory.length) return directory;
        return cities.flatMap((city) => peopleFromCity(city));
      }

      function personCard(person) {
        const photo = person.photo
          ? `<img class="map-person-photo" src="${person.photo}" alt="">`
          : `<div class="map-person-photo map-person-empty">${initials(person.name || "?")}</div>`;
        const role = person.role
          ? `<p class="muted">${person.role}</p>`
          : person.city
          ? `<p class="muted">${person.city}</p>`
          : "";
        const inner = `${photo}<div><strong>${person.name}</strong>${role}</div>`;
        if (person.slug) {
          return `<a class="map-person" href="people/${person.slug}.html">${inner}</a>`;
        }
        return `<div class="map-person">${inner}</div>`;
      }

      function paintPanel(kicker, title, people) {
        const body = people.length
          ? people.map(personCard).join("")
          : `<p class="muted">${t("map.oblast.empty")}</p>`;
        panel.innerHTML = `
          <p class="kicker">${kicker}</p>
          <h2>${title}</h2>
          <p class="panel-count">${people.length} ${t("map.experts")}</p>
          <div class="map-people">${body}</div>`;
      }

      function highlight(iso, cityId) {
        const set = new Set(linkedIso(iso));
        el.querySelectorAll(".oblast").forEach((p) => {
          p.classList.toggle("is-active", set.has(p.dataset.iso));
        });
        el.querySelectorAll(".city-mark").forEach((n) => {
          n.classList.toggle("is-active", Boolean(cityId) && n.dataset.city === cityId);
        });
        if (select) select.value = cityId || "";
      }

      function renderCity(city) {
        selection = { type: "city", id: city.id };
        highlight(CITY_ISO[city.id], city.id);
        paintPanel(t("map.city"), cityName(city), peopleFromCity(city));
      }

      function renderOblast(iso) {
        const node = el.querySelector(`.oblast[data-iso="${iso}"]`);
        const name = oblastName(node?.dataset.nameEn || iso);
        selection = { type: "oblast", iso };
        highlight(iso, "");
        paintPanel(t("map.oblast"), name, peopleFromIso(iso));
      }

      function fillSelect() {
        if (!select) return;
        const current = select.value;
        select.innerHTML =
          `<option value="">${t("map.choose.opt")}</option>` +
          window.INUN_CITIES.map(
            (c) => `<option value="${c.id}">${cityName(c)}</option>`
          ).join("");
        select.value = current;
      }

      function restore() {
        el.querySelector("svg")?.setAttribute("aria-label", t("map.svg"));
        el.setAttribute("aria-label", t("map.aria"));
        fillSelect();
        if (selection.type === "city") {
          const city = window.INUN_CITIES.find((c) => c.id === selection.id);
          if (city) renderCity(city);
        } else {
          renderOblast(selection.iso);
        }
      }

      el.addEventListener("click", (e) => {
        const cityNode = e.target.closest(".city-mark");
        if (cityNode) {
          const city = window.INUN_CITIES.find((c) => c.id === cityNode.dataset.city);
          if (city) renderCity(city);
          return;
        }
        const oblast = e.target.closest(".oblast");
        if (oblast) renderOblast(oblast.dataset.iso);
      });

      select?.addEventListener("change", () => {
        const city = window.INUN_CITIES.find((c) => c.id === select.value);
        if (city) renderCity(city);
      });

      document.addEventListener("inun:lang", restore);
      restore();
    });
})();
