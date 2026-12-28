#!/usr/bin/env python3
"""Build the nine scene pages (one photo, one working tool, one answer each).

    python3 scripts/scene_pages.py            build them all
    python3 scripts/scene_pages.py cyber aml  build some

Words live in scripts/scene_content.py. Look and behaviour live in /scenes/scenes.css and /scenes/scenes.js.
The footer and the business JSON-LD are read back from each page, so footer-links.py and schema-identity.py
keep working. Everything else on these nine pages is rewritten each time: edit the content file, not the HTML.
"""
import hashlib
import html
import json
import re
import sys
from datetime import date, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from scene_content import PAGES, UPDATED  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.essetech.com.au"
PERSON = f"{SITE}/about.html#jonathon-battifuoco"
BUSINESS = f"{SITE}/#business"
FIRST_PUBLISHED = "2026-12-27"
KEYS = list(PAGES)

ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.500 3h3l1.600 4.300-2 1.600a12 12 0 0 0 6 6l1.600-2L21 14.500v3A3.500 3.500 0 0 1 17.500 21 14.500 14.500 0 0 1 3 6.500 3.500 3.500 0 0 1 6.500 3z"/></svg>'


def e(s):
    return html.escape(str(s), quote=True)


def plain(s):
    """Text as a reader sees it: tags out, entities resolved, spaces tidy."""
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()


def stamp(path):
    return hashlib.md5((ROOT / path).read_bytes()).hexdigest()[:8]


def has(name):
    return (ROOT / "scenes/img" / name).exists()


def nice(d):
    return f"{d.day} {d:%B %Y}"


def jsonld(data):
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"


TALL = "(max-width:767px),(max-width:1100px) and (orientation:portrait)"  # keep in step with scenes.css
WIDE = "(min-width:1101px),(min-width:768px) and (orientation:landscape)"


def picture(key, kind="scene", alt="", eager=False, cls="", sizes="112vw"):
    """Wide photo on a computer, tall photo on a phone. The tall one is only used for the hero scene."""
    wide = (2400, 1440) if kind == "scene" else (2000, 960)
    src = f"/scenes/img/{key}-{kind}"
    tall = ""
    base = key.removesuffix("-lit")  # phones get the blank screen, so the words never sit behind the text
    if kind == "scene" and has(f"{base}-tall-780.webp"):
        t = f"/scenes/img/{base}-tall"
        tall = f'<source media="{TALL if eager else "(max-width:767px)"}" type="image/webp" srcset="{t}-780.webp 780w,{t}-1080.webp 1080w" sizes="130vw">'
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    h = round(wide[0] * 2 / 3)
    return (
        f"<picture>{tall}<img src=\"{src}-{wide[1]}.webp\" srcset=\"{src}-{wide[1]}.webp {wide[1]}w,{src}-{wide[0]}.webp {wide[0]}w\" sizes=\"{sizes}\" "
        f'width="{wide[0]}" height="{h}" alt="{e(alt)}" decoding="async" {load}{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}></picture>'
    )


def button(label, href, style="b-fire", icon=ARROW, attrs=""):
    if icon == PHONE:
        return f'<a class="b {style}" href="{href}"{attrs}>{PHONE}<span>{label}</span></a>'
    return f'<a class="b {style}" href="{href}"{attrs}><span>{label}</span>{icon}</a>'


def call_button(style="b-line"):
    return button("Call 0404 311 791", "tel:0404311791", style, PHONE)


def header():
    links = [("Home", f"{SITE}/"), ("Services", f"{SITE}/#services"), ("Who We Help", f"{SITE}/#who-we-help"), ("FAQ", f"{SITE}/#faq"), ("Contact", f"{SITE}/#contact"), ("Pricing", "/pricing-adelaide.html"), ("Kits", "/kits/")]
    desk = "".join(f'<a href="{h}" class="text-sm font-semibold inline-flex items-center" style="min-height:44px">{t}</a>' for t, h in links)
    phone = "".join(f'<a href="{h}">{t}</a>' for t, h in links)
    return f"""<header id="header" class="scene-head fixed top-0 left-0 right-0 z-50">
<div class="wrap flex items-center justify-between h-20">
<a href="{SITE}/" class="inline-flex items-center" style="min-height:48px"><img src="/essetech-logo-160.webp" width="160" height="160" alt="Essetech, Adelaide" class="h-12 w-auto brightness-0 invert"></a>
<nav class="hidden md:flex items-center gap-8" aria-label="Main">{desk}<a href="/contact.html" class="b b-fire btn-shimmer" style="min-height:46px;font-size:.95rem;padding:0 1.4em">Book a 15-min call</a></nav>
<button id="menuToggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
</div>
</header>
<div id="mobileMenu" class="mobile-menu"><button id="menuClose" type="button" aria-label="Close menu"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><nav aria-label="Phone menu">{phone}<a class="b b-fire" href="/contact.html">Book a 15-min call</a></nav></div>"""


def hero(p):
    k, h = p["key"], p["hero"]
    lines = "".join(f'<span class="ln"><span style="--i:{i}">{t}</span></span>' for i, t in enumerate(h["hook"]))
    var = ";".join(f"--{a}:{b}" for a, b in h.get("vars", {}).items())
    cut = ""
    if h.get("cut") and has(f"{k}-cut.webp"):
        blank = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
        cut = f'<div class="stage cut" aria-hidden="true"><div class="frame"><picture><source media="{TALL}" srcset="{blank}"><img src="/scenes/img/{k}-cut.webp" width="2000" height="1333" alt="" decoding="async"></picture></div></div>'
    veil = ""
    if h.get("veil"):
        veil = f'<div class="veil" aria-hidden="true"><picture><source media="{TALL}" srcset="/scenes/img/{k}-blacktall-780.webp"><img src="/scenes/img/{k}-black-1440.webp" width="1440" height="960" alt="" decoding="async" fetchpriority="high"></picture></div>'
    first = h.get("cta", p["cta"])
    acts = button(first[0], first[1]) + (button(h["second"][0], h["second"][1], "b-line", "") if h.get("second") else call_button())
    return f"""<section class="hero{' center' if h.get('center') else ''}{' ' + h['cls'] if h.get('cls') else ''}"{f' style="{var}"' if var else ''}>
<div class="stage plate"><div class="frame">{picture(k, alt=h['alt'], eager=True)}{veil}{h.get('slot', '')}</div></div>
<div class="scrim"></div>
<div class="wrap hero-copy">
<h1><span class="kw">{h['kw']}</span> <span class="hook">{lines}</span></h1>
<div class="hero-side"><p class="lede">{h['lede']}</p>
<div class="acts">{acts}</div></div>
</div>
{cut}
<canvas class="fx" data-fx="{h.get('fx', 'mist')}" data-tint="{h.get('tint', '0.86,0.89,0.94')}" aria-hidden="true"></canvas>
<div class="lamp" aria-hidden="true"></div>
</section>"""


def answer(p):
    a = p["answer"]
    more = "".join(f'<p class="more">{t}</p>' for t in a.get("more", []))
    return f"""<section class="band paper txt" id="answer"><div class="wrap answer">
<h2 class="rv">{a['q']}</h2>
<div class="rv" style="--d:1"><p class="big">{a['a']}</p>{more}
<div class="by"><img src="/scenes/img/jonathon-160.webp" width="112" height="112" alt="Jonathon Battifuoco" loading="lazy"><p>Written by <a href="/about.html"><b>Jonathon Battifuoco</b></a>, founder of Essetech, Brooklyn Park, Adelaide.<br>Updated <time datetime="{UPDATED}">{nice(date.fromisoformat(UPDATED))}</time></p></div></div>
</div></section>"""


def focus(p):
    f = p["focus"]
    items = "".join(f'<li><h3><button type="button" aria-expanded="false">{t}</button></h3><div class="d"><span>{d}</span></div></li>' for t, d in f["items"])
    sub = f'<p class="sub rv" style="--d:1">{f["sub"]}</p>' if f.get("sub") else ""
    return f"""<section class="band {f.get('bg', 'white')} txt" id="covers"><div class="wrap"><h2 class="rv">{f['h']}</h2>{sub}<ul class="focus">{items}</ul></div></section>"""


def moment(p):
    m = p["moment"]
    k = p["key"]
    kind = "close" if has(f"{k}-close-2000.webp") else "scene"
    pic = picture(k, kind, alt=m.get("alt", ""), cls="zoom")
    return f"""<section class="moment" style="--pos:{m.get('pos', '60% 50%')}">{pic}<div class="wrap"><h2>{m['h']}</h2><p>{m['p']}</p></div></section>"""


def steps(p):
    s = p["steps"]
    li = "".join(f'<li style="--d:{i}"><h3>{t}</h3><p>{d}</p></li>' for i, (t, d) in enumerate(s["items"]))
    fx = "".join(f'<div class="rv" style="--d:{i % 4}"><dt>{t}</dt><dd><p class="v">{v}</p><p class="n">{n}</p></dd></div>' for i, (t, v, n) in enumerate(p["facts"]))
    return f"""<section class="band white txt" id="how"><div class="wrap"><h2 class="rv">{s['h']}</h2><ol class="steps">{li}</ol>
<dl class="facts" aria-label="Key facts">{fx}</dl></div></section>"""


def table(p):
    t = p.get("table")
    if not t:
        return ""
    head = "".join(f'<th scope="col">{c}</th>' for c in t["head"])
    rows = "".join("<tr>" + f'<th scope="row">{r[0]}</th>' + "".join(f'<td data-l="{e(plain(l))}">{c}</td>' for l, c in zip(t["head"][1:], r[1:])) + "</tr>" for r in t["rows"])
    sub = f'<p class="sub rv" style="--d:1">{t["sub"]}</p>' if t.get("sub") else ""
    two = " two" if len(t["head"]) == 2 else ""
    return f"""<section class="band white txt" id="compare" style="padding-top:0"><div class="wrap"><h2 class="rv">{t['h']}</h2>{sub}<div class="tbl rv{two}" tabindex="0" role="region" aria-label="{e(plain(t['h']))}"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div></div></section>"""


def faq(p):
    q = "".join(f'<details{" open" if i == 0 else ""}><summary>{a}</summary><p class="a">{b}</p></details>' for i, (a, b) in enumerate(p["faqs"]))
    return f"""<section class="band paper txt" id="faq"><div class="wrap qa"><div><h2 class="rv">Straight answers</h2><p class="sub rv" style="--d:1">{p['faq_sub']}</p></div><div class="rv" style="--d:1">{q}</div></div></section>"""


def call(p):
    c = p["call"]
    lit = p["key"] + "-lit" if has(p["key"] + "-lit-scene-1440.webp") else p["key"]
    return f"""<section class="call band" id="start">{picture(lit, alt=p['hero']['alt'])}<div class="wrap"><h2 class="rv">{c['h']}</h2><p class="sub rv" style="--d:1">{c['p']}</p><div class="acts rv" style="--d:2">{button(p['cta'][0], p['cta'][1])}{call_button()}</div><p class="direct">Prefer email? <a href="mailto:support@essetech.com.au">support@essetech.com.au</a></p></div></section>"""


def gallery(p):
    cards = ""
    for k in p["see"]:
        o = PAGES.get(k)
        if not o:
            continue
        cards += f'<a href="/{o["slug"]}"><img src="/scenes/img/{k}-card.webp" width="640" height="800" alt="{e(o["card"][0] + ": " + o["card"][1])}" loading="lazy" decoding="async"><span><b>{o["card"][0]}</b><small>{o["card"][1]}</small></span></a>'
    also = ", ".join(f'<a href="{h}">{t}</a>' for t, h in p["also"])
    src = "".join(f'<li><a href="{h}"{" rel=" + chr(34) + "noopener" + chr(34) if h.startswith("http") else ""}>{t}</a></li>' for t, h in p["sources"])
    return f"""<section class="band paper txt" id="more"><div class="wrap"><h2 class="rv">{p['see_h']}</h2><div class="gal rv">{cards}</div><p class="also">Also useful: {also}.</p>
<div style="margin-top:clamp(48px,6vw,88px)"><h2 class="src-h">Where the facts come from</h2><ul class="src">{src}</ul><p class="checked">{p['checked']}</p></div></div></section>"""


def schema(p, old_biz):
    url = f"{SITE}/{p['slug']}"
    img = f"{SITE}/scenes/share/{p['key']}.jpg"
    now = UPDATED
    graph = [
        {
            "@type": "WebPage", "@id": url + "#webpage", "url": url, "name": p["title"], "description": p["desc"], "inLanguage": "en-AU",
            "datePublished": FIRST_PUBLISHED, "dateModified": now, "author": {"@id": PERSON}, "publisher": {"@id": BUSINESS},
            "about": {"@id": url + "#service"}, "breadcrumb": {"@id": url + "#breadcrumb"},
            "primaryImageOfPage": {"@type": "ImageObject", "url": img, "width": 1200, "height": 630},
            "citation": [h for _, h in p["sources"] if h.startswith("http")],
        },
        {
            "@type": "Service", "@id": url + "#service", "name": plain(p["hero"]["kw"]), "url": url, "serviceType": p["service"], "image": img,
            "description": plain(p["answer"]["a"]), "provider": {"@id": BUSINESS},
            "areaServed": [{"@type": "City", "name": "Adelaide", "containedInPlace": {"@type": "State", "name": "South Australia"}}, {"@type": "Country", "name": "Australia"}],
        },
        {
            "@type": "BreadcrumbList", "@id": url + "#breadcrumb",
            "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"}, {"@type": "ListItem", "position": 2, "name": plain(p["hero"]["kw"]), "item": url}],
        },
        {
            "@type": "FAQPage", "@id": url + "#faq", "isPartOf": {"@id": url + "#webpage"},
            "mainEntity": [{"@type": "Question", "name": plain(q), "acceptedAnswer": {"@type": "Answer", "text": plain(a)}} for q, a in p["faqs"]],
        },
    ]
    return old_biz + "\n" + jsonld({"@context": "https://schema.org", "@graph": graph})


def build(key):
    p = PAGES[key]
    p["key"] = key
    f = ROOT / f"{p['slug']}.html"
    old = f.read_text()
    footer = re.search(r"<footer.*?</footer>", old, re.S).group(0).replace('src="essetech-logo', 'src="/essetech-logo')
    biz = next(b for b in re.findall(r'<script type="application/ld\+json">.*?</script>', old, re.S) if '"LocalBusiness","ProfessionalService"' in b or ('"@id":"' + BUSINESS + '"' in b and '"telephone"' in b and "@graph" not in b))
    url = f"{SITE}/{p['slug']}"
    img = f"{SITE}/scenes/share/{key}.jpg"
    t = f"/scenes/img/{key}-tall"
    w = f"/scenes/img/{key}-scene"
    out = f"""<!DOCTYPE html>
<html lang="en-AU" class="scroll-smooth">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p['title'])}</title>
<meta name="description" content="{e(p['desc'])}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="author" content="Jonathon Battifuoco, Essetech">
<meta name="geo.region" content="AU-SA">
<meta name="geo.placename" content="Adelaide">
<meta name="theme-color" content="#0b1224">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{e(p['og'])}">
<meta property="og:description" content="{e(p['desc'])}">
<meta property="og:type" content="article">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(p['hero']['alt'])}">
<meta property="og:locale" content="en_AU">
<meta property="og:site_name" content="Essetech">
<meta property="article:modified_time" content="{UPDATED}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(p['og'])}">
<meta name="twitter:description" content="{e(p['desc'])}">
<meta name="twitter:image" content="{img}">
<script>document.documentElement.classList.add('js')</script>
<link rel="preload" as="image" type="image/webp" media="{TALL}" imagesrcset="{t}-780.webp 780w,{t}-1080.webp 1080w" imagesizes="130vw" fetchpriority="high">
<link rel="preload" as="image" type="image/webp" media="{WIDE}" imagesrcset="{w}-1440.webp 1440w,{w}-2400.webp 2400w" imagesizes="112vw" fetchpriority="high">
<link rel="preload" href="/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/tailwind.css?v=2">
<link rel="stylesheet" href="/scenes/scenes.css?v={stamp('scenes/scenes.css')}">
{schema(p, biz)}
<script defer src="/site.js"></script>
<script defer src="/scenes/scenes.js?v={stamp('scenes/scenes.js')}"></script>
</head>
<body class="sc tone-{p['tone']} page-{key}">
<a href="#answer" class="skip">Skip to the answer</a>
{header()}
<main>
{hero(p)}
{answer(p)}
{p['tool']}
{focus(p)}
{moment(p)}
{steps(p)}
{table(p)}
{faq(p)}
{call(p)}
{gallery(p)}
</main>
{footer}
</body>
</html>
"""
    f.write_text(re.sub(r"\n{2,}", "\n", out))
    n = len(plain(re.sub(r"<(script|style|svg|footer|header)\b.*?</\1>", " ", out, flags=re.S)).split())
    print(f"{key:7} {len(out) // 1024:3} KB  {n} words  title {len(p['title'])}  desc {len(p['desc'])}  answer {len(plain(p['answer']['a']).split())} words")


if __name__ == "__main__":
    want = sys.argv[1:] or KEYS
    assert datetime.fromisoformat(UPDATED)
    for k in want:
        build(k)
