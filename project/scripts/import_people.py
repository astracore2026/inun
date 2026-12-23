#!/usr/bin/env python3
import html as htmlmod
import json
import os
import re
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PEOPLE_DIR = ROOT / "people"
PHOTO_DIR = ROOT / "assets" / "people"
UA = {"User-Agent": "Mozilla/5.0 (INUN site rebuild)"}

CITY_IDS = {
    "київ": "kyiv",
    "суми": "sumy",
    "харків": "kharkiv",
    "дніпро": "dnipro",
    "дніпропетровськ": "dnipro",
    "львів": "lviv",
    "одеса": "odesa",
    "тернопіль": "ternopil",
    "черкаси": "cherkasy",
    "чернівці": "chernivtsi",
    "ужгород": "uzhhorod",
    "вінниця": "vinnytsia",
    "луцьк": "lutsk",
    "житомир": "zhytomyr",
    "полтава": "poltava",
    "миколаїв": "mykolaiv",
    "запоріжжя": "zaporizhzhia",
    "бердянськ": "berdiansk",
    "донецьк": "donetsk",
    "луганськ": "luhansk",
    "івано-франківськ": "ivanofrankivsk",
}

PRESIDIUM = {
    "iurij-ivanovych-danko",
    "oleksandr-anatolijovych-khymenko",
    "ihor-oleksandrovych-kabanov",
    "artem-ievhenovych-artiukhov",
    "iryna-oleksandrivna-dehtiarova",
    "nataliia-vadymivna-stukalo",
}
BOARD = {
    "taras-volodymyrovych-finikov",
    "olesia-petrivna-vashchuk",
    "1343-2",
    "polishchuk-olena-tymofiivna",
    "anastasiia-oleksiivna-simakhova",
    "kyrylo-dmytrovych-nikolaiev",
    "maryna-valentynivna-lytvyn",
    "serhij-iakovych-kasian",
    "iryna-mykhajlivna-udovyk",
    "ihor-ihorovych-lyman",
    "tetiana-iuriivna-akimova",
}


def fetch(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def clean_text(s):
    s = htmlmod.unescape(s or "")
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", s).strip()


def clean_content(raw):
    raw = re.sub(r"<div[^>]*wp-block-spacer[^>]*>.*?</div>", "", raw, flags=re.S | re.I)
    raw = re.sub(r"<div[^>]*aria-hidden=\"true\"[^>]*>.*?</div>", "", raw, flags=re.S | re.I)
    raw = re.split(r"<footer|class=['\"]site-footer|class=['\"]footer", raw, maxsplit=1)[0]
    allowed = []
    for m in re.finditer(
        r"<(h[1-4]|p|ul|ol|li|blockquote)(\s[^>]*)?>(.*?)</\1>",
        raw,
        flags=re.S | re.I,
    ):
        tag = m.group(1).lower()
        inner = m.group(3)
        inner = re.sub(r"</?(div|span)[^>]*>", "", inner, flags=re.I)
        inner = re.sub(r"<script.*?</script>", "", inner, flags=re.S | re.I)
        inner = re.sub(r'href=(["\'])https://inun.org.ua/', r"href=\1../", inner)
        text = clean_text(inner)
        if not text:
            continue
        if tag in {"h1", "h2", "h3", "h4"}:
            allowed.append(f"<h2>{htmlmod.escape(text)}</h2>")
        elif tag in {"ul", "ol"}:
            items = re.findall(r"<li[^>]*>(.*?)</li>", inner, flags=re.S | re.I)
            lis = "".join(f"<li>{htmlmod.escape(clean_text(i))}</li>" for i in items if clean_text(i))
            if lis:
                allowed.append(f"<ul>{lis}</ul>")
        elif tag == "li":
            continue
        else:
            allowed.append(f"<p>{htmlmod.escape(text)}</p>")
    return "\n".join(allowed)


def parse_profile(slug, body):
    text = body.decode("utf-8", errors="replace")
    name = clean_text(re.search(r"<h4 class='title-underline'>(.*?)</h4>", text, re.S).group(1) if re.search(r"<h4 class='title-underline'>", text) else "")
    if not name:
        m = re.search(r"<title>(.*?)</title>", text, re.I)
        name = clean_text(m.group(1).split("|")[0] if m else slug)
    sub = ""
    sm = re.search(r"<p class='sub-title'>(.*?)</p>", text, re.S)
    if sm:
        sub = clean_text(sm.group(1))
    fields = {}
    for m in re.finditer(
        r"<span class='line-label'>(.*?)</span>\s*(?:<span class='line-value'>(.*?)</span>|<a href='([^']+)'[^>]*>(.*?)</a>)",
        text,
        re.S,
    ):
        label = clean_text(m.group(1)).rstrip(":")
        value = clean_text(m.group(2) or m.group(4) or "")
        href = m.group(3) or ""
        fields[label] = href or value
    img = ""
    im = re.search(r"<div class='column-image'>.*?<img[^>]+src=\"([^\"]+)\"", text, re.S)
    if im:
        img = im.group(1)
    cm = re.search(r"<div class='post-content'>(.*)$", text, re.S)
    content = clean_content(cm.group(1) if cm else "")
    city = fields.get("Місто", "")
    return {
        "slug": slug,
        "name": name,
        "role": sub,
        "city": city,
        "cityId": CITY_IDS.get(city.lower(), ""),
        "email": fields.get("Email", ""),
        "facebook": fields.get("Facebook", ""),
        "birth": fields.get("Дата народження", ""),
        "photoUrl": img,
        "content": content,
        "presidium": slug in PRESIDIUM,
        "board": slug in BOARD,
    }


def download_photo(person):
    url = person.get("photoUrl")
    if not url:
        person["photo"] = ""
        return
    ext = ".jpg"
    if ".png" in url.lower():
        ext = ".png"
    elif ".webp" in url.lower():
        ext = ".webp"
    dest = PHOTO_DIR / f"{person['slug']}{ext}"
    try:
        if not dest.exists() or dest.stat().st_size < 1000:
            dest.write_bytes(fetch(url.split("?")[0]))
        person["photo"] = f"assets/people/{dest.name}"
    except Exception as e:
        print("photo fail", person["slug"], e)
        person["photo"] = ""


def page_html(p):
    facts = []
    if p["city"]:
        facts.append(f'<div><span data-i18n="person.city">Місто</span><strong>{htmlmod.escape(p["city"])}</strong></div>')
    if p["birth"]:
        facts.append(f'<div><span data-i18n="person.birth">Дата народження</span><strong>{htmlmod.escape(p["birth"])}</strong></div>')
    if p["email"]:
        facts.append(f'<div><span>Email</span><strong><a class="link" href="mailto:{htmlmod.escape(p["email"])}">{htmlmod.escape(p["email"])}</a></strong></div>')
    if p["facebook"]:
        facts.append(f'<div><span>Facebook</span><strong><a class="link" href="{htmlmod.escape(p["facebook"])}" rel="noopener">{htmlmod.escape(p["facebook"].replace("https://www.",""))}</a></strong></div>')
    photo = ""
    if p.get("photo"):
        photo = f'<img class="person-photo" src="../{htmlmod.escape(p["photo"])}" alt="{htmlmod.escape(p["name"])}">'
    else:
        photo = f'<div class="person-photo person-photo-empty">{htmlmod.escape(p["name"][:1])}</div>'
    role = f'<p class="lead">{htmlmod.escape(p["role"])}</p>' if p["role"] else ""
    badges = []
    if p["presidium"]:
        badges.append('<span class="badge" data-i18n="about.presidium">Президія</span>')
    if p["board"]:
        badges.append('<span class="badge" data-i18n="about.board">Правління</span>')
    return f"""<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{htmlmod.escape(p["name"])} — Інноваційний університет</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/styles.css">
</head>
<body data-page="members.html" data-base="../">
  <a class="skip" href="#main" data-i18n="skip">До змісту</a>
  <div data-site-header></div>
  <main id="main">
    <div class="wrap">
      <p class="crumbs"><a href="../index.html" data-i18n="nav.home">Головна</a> / <a href="../members.html" data-i18n="nav.members">Учасники</a> / {htmlmod.escape(p["name"])}</p>
    </div>
    <section class="wrap person-hero">
      {photo}
      <div>
        <div class="badges">{"".join(badges)}</div>
        <h1>{htmlmod.escape(p["name"])}</h1>
        {role}
        <div class="person-facts">{"".join(facts)}</div>
      </div>
    </section>
    <article class="wrap person-body">
      {p["content"] or "<p class='muted'>Профіль перенесено зі сторінки учасника на inun.org.ua.</p>"}
      <div class="page-end">
        <a class="btn" href="../members.html" data-i18n="person.back">Усі учасники</a>
        <a class="btn btn-ghost" href="../contacts.html" data-i18n="nav.write">Написати</a>
      </div>
    </article>
  </main>
  <div data-site-footer></div>
  <script src="../js/i18n.js"></script>
  <script src="../js/chrome.js"></script>
</body>
</html>
"""


def load_slugs():
    posts = json.loads(Path("/tmp/inun-people/posts.json").read_text())
    seen = []
    slugs = []
    for p in posts:
        if p["slug"] in seen:
            continue
        seen.append(p["slug"])
        slugs.append(p["slug"])
    return slugs


def main():
    PEOPLE_DIR.mkdir(exist_ok=True)
    PHOTO_DIR.mkdir(parents=True, exist_ok=True)
    slugs = load_slugs()
    print("profiles", len(slugs))
    people = []

    def one(slug):
        raw = fetch(f"https://inun.org.ua/{slug}/")
        person = parse_profile(slug, raw)
        download_photo(person)
        return person

    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = {pool.submit(one, s): s for s in slugs}
        for i, fut in enumerate(as_completed(futs), 1):
            slug = futs[fut]
            try:
                person = fut.result()
                people.append(person)
                print(f"{i}/{len(slugs)} {person['name']}")
            except Exception as e:
                print("FAIL", slug, e)

    people.sort(key=lambda p: p["name"].lower())
    for p in people:
        (PEOPLE_DIR / f"{p['slug']}.html").write_text(page_html(p), encoding="utf-8")

    listing = [
        {
            "slug": p["slug"],
            "name": p["name"],
            "role": p["role"],
            "city": p["city"],
            "cityId": p["cityId"],
            "email": p["email"],
            "photo": p.get("photo", ""),
            "presidium": p["presidium"],
            "board": p["board"],
        }
        for p in people
    ]
    (ROOT / "js" / "people.js").write_text(
        "window.INUN_PEOPLE = " + json.dumps(listing, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print("written", len(people), "pages")


if __name__ == "__main__":
    main()
