"""Écrit la carte directement dans carte.html à partir de js/menu-data.js.

Les plats sont ainsi lisibles sans JavaScript, par Google comme par les robots des IA.
À relancer après chaque modification de js/menu-data.js :

    python tools/build_carte.py
"""
import html
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://sushi-grill-marolles.onrender.com"
UNSPLASH = "https://images.unsplash.com/{}?auto=format&fit=crop&w=900&q=70"
MOON = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>')


def load_menu():
    src = (ROOT / "js" / "menu-data.js").read_text(encoding="utf-8")
    body = src[src.index("window.MENU =") + len("window.MENU ="):src.rindex("];") + 1]
    body = re.sub(r'U\("([^"]+)"\)', lambda m: json.dumps(UNSPLASH.format(m.group(1))), body)
    body = re.sub(r"(?m)([{,]\s*)([a-z]+):", r'\1"\2":', body)
    return json.loads(body)


def esc(s):
    return html.escape(s, quote=True)


def fmt(n):
    return f"{n:.2f}".replace(".", ",") + " €"


def search_key(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if not unicodedata.combining(c))


def render_sections(menu):
    out = []
    for c in menu:
        dishes = "\n".join(
            f'              <li class="dish" data-search="{esc(search_key((code + " " + name).strip()))}">'
            f'<span class="code{"" if code else " empty"}">{esc(code)}</span>'
            f'<span class="name">{esc(name)}</span>'
            f'<span class="price">{fmt(price)}</span></li>'
            for code, name, price in c["items"]
        )
        note = f'\n            <p class="cat-note">{esc(c["note"])}</p>' if c.get("note") else ""
        badge = f'\n            <span class="badge-evening">{MOON}Le soir</span>' if c.get("evening") else ""
        out.append(f'''        <section class="cat" id="{c["id"]}" aria-labelledby="t-{c["id"]}">
          <div class="cat-grid">
            <div class="cat-visual">
              <img src="{esc(c["img"])}" alt="{esc(c["title"])}" loading="lazy" width="900" height="675">
              <div class="cat-title"><h2 id="t-{c["id"]}">{esc(c["title"])}</h2></div>{note}{badge}
            </div>
            <ul class="dishes">
{dishes}
            </ul>
          </div>
        </section>''')
    return "\n".join(out)


def render_links(menu):
    return "\n".join(
        f'        <li><a href="#{c["id"]}" data-cat="{c["id"]}">{esc(c["title"])}</a></li>' for c in menu
    )


def render_schema(menu):
    data = {
        "@context": "https://schema.org",
        "@type": "Menu",
        "name": "La carte du Sushi Grill",
        "url": f"{SITE}/carte.html",
        "inLanguage": "fr",
        "hasMenuSection": [
            {
                "@type": "MenuSection",
                "name": c["title"],
                **({"description": c["note"]} if c.get("note") else {}),
                "hasMenuItem": [
                    {
                        "@type": "MenuItem",
                        "name": name,
                        "offers": {"@type": "Offer", "price": f"{price:.2f}", "priceCurrency": "EUR"},
                    }
                    for _code, name, price in c["items"]
                ],
            }
            for c in menu
        ],
    }
    return '  <script type="application/ld+json">\n' + json.dumps(data, ensure_ascii=False, indent=1) + "\n  </script>"


def replace_between(text, name, content):
    start, end = f"<!-- {name}:debut -->", f"<!-- {name}:fin -->"
    i, j = text.index(start) + len(start), text.index(end)
    return text[:i] + "\n" + content + "\n      " + text[j:]


def main():
    menu = load_menu()
    page = ROOT / "carte.html"
    text = page.read_text(encoding="utf-8")
    text = replace_between(text, "categories", render_links(menu))
    text = replace_between(text, "plats", render_sections(menu))
    text = replace_between(text, "schema", render_schema(menu))
    page.write_text(text, encoding="utf-8", newline="\n")
    n = sum(len(c["items"]) for c in menu)
    print(f"carte.html : {len(menu)} catégories, {n} plats écrits.")


if __name__ == "__main__":
    main()
