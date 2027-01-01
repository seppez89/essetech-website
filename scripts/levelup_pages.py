#!/usr/bin/env python3
"""Build /level-up-japanese/ (the app's product page) and the guides under it.

    python3 scripts/levelup_pages.py

Words live in scripts/levelup_content.py. Look and behaviour live in /level-up-japanese/lvl.css and lvl.js.
The furry 3D fox is scripts/kon/ (build.sh makes kon.js). Footer and business JSON-LD are read back from each
page, the same way as app_pages.py. Edit the content file, not the HTML.
"""
import hashlib
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from app_pages import ARROW, BUSINESS, PERSON, SITE, e, faq_schema, jsonld, kept, nice, plain  # noqa: E402
from levelup_content import APPSITE, BOARD, GUIDES, HUB, MEAL, MENU, PICK, STATIONS, STORE, TILL, UPDATED, WORDS  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DIR, BASE, PUBLISHED = ROOT / "level-up-japanese", "/level-up-japanese/", "2027-01-01"
IMG, BY = BASE + "img/", {g["slug"]: g for g in GUIDES}
APP_ID = SITE + BASE + "#app"
TM = "Apple, the Apple logo, iPhone and App Store are trademarks of Apple Inc. JLPT is run by the Japan Foundation and Japan Educational Exchanges and Services, who have no connection with this app."
# decides before first paint whether the fox gets to open the page
BOOT = "<script>(function(c){c.add('js');try{if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!sessionStorage.konSeen&&!location.hash)c.add('pre')}catch(e){}})(document.documentElement.classList)</script>"
PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9.5v5h3.6L13 19V5L7.6 9.5z" fill="currentColor"/><path d="M16 8.8a4.5 4.5 0 0 1 0 6.4M18.6 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'


def stamp(name):
    return hashlib.md5((DIR / name).read_bytes()).hexdigest()[:8]


def say(clip, jp, ro, en, cls=""):
    return f'<button type="button" class="say {cls}" data-a="{"" if clip == "-" else clip}"><i>{PLAY}</i><span class="jp" lang="ja">{jp}</span><span class="ro" lang="ja-Latn">{ro}</span><b>{en}</b></button>'


def badge(cls=""):
    return f'<a class="store {cls}" href="{STORE}" rel="noopener"><img src="{IMG}app-store-badge.svg" width="168" height="56" alt="Download Level Up Japanese on the App Store"></a>'


def pic(name, w, h, alt="", cls="", lazy=True, extra=""):
    return f'<img class="{cls}" src="{IMG}{name}.webp" width="{w}" height="{h}" alt="{e(alt)}"{" loading=lazy" if lazy else ""} decoding="async"{extra}>'


def header():
    nav = "".join(f'<a href="{h}">{t}</a>' for t, h in [("The line", BASE + "#line"), ("Free or Pro", BASE + "#price"), ("Guides", BASE + "#guides"), ("Questions", BASE + "#faq")])
    return f"""<header class="lh"><div class="brand"><a class="app" href="{BASE}"><img src="{IMG}icon.webp" width="44" height="44" alt=""><b>Level Up Japanese</b></a><a class="by" href="/" aria-label="Made by Essetech. Go to the Essetech home page"><span>by</span><img src="/essetech-logo-160.webp" width="160" height="160" alt="Essetech"></a></div>
<nav aria-label="Main">{nav}</nav><a class="get" href="{STORE}" rel="noopener">Get the app</a></header>"""


def head(p, url, img, biz, graph, kind, preload=""):
    return f"""<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p['title'])}</title>
<meta name="description" content="{e(p['desc'])}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="author" content="Jonathon Battifuoco, Essetech">
<meta name="apple-itunes-app" content="app-id=6853313842">
<meta name="theme-color" content="#f6f2ec">
<link rel="canonical" href="{url}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/favicon-180.png">
<meta property="og:title" content="{e(p.get('og', p['title']))}">
<meta property="og:description" content="{e(p['desc'])}">
<meta property="og:type" content="{kind}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(p.get('og', p.get('h1', p['title'])))}">
<meta property="og:locale" content="en_AU">
<meta property="og:site_name" content="Essetech">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(p.get('og', p['title']))}">
<meta name="twitter:description" content="{e(p['desc'])}">
<meta name="twitter:image" content="{img}">
{BOOT}
<link rel="preload" href="/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>{preload}
<link rel="stylesheet" href="/tailwind.css?v=2">
<link rel="stylesheet" href="{BASE}lvl.css?v={stamp('lvl.css')}">
{biz}
{jsonld({"@context": "https://schema.org", "@graph": graph})}
<script defer src="/site.js"></script>
<script defer src="{BASE}lvl.js?v={stamp('lvl.js')}" data-kon="{BASE}kon.js?v={stamp('kon.js')}"></script>
</head>"""


def faqs(items):
    return '<div class="faqs">' + "".join(f'<details{" open" if i == 0 else ""}><summary><h3>{q}</h3></summary><p>{a}</p></details>' for i, (q, a) in enumerate(items)) + "</div>"


def card(g, i=0):
    t, s = g["card"]
    return f'<a class="gcard up" style="--t:{g["tone"]};--d:{i % 3}" href="{BASE}{g["slug"]}/"><span><b>{t}</b><small>{s}</small></span>{pic(g["kon"], 640, 690, "", "k")}</a>'


def crumbs(url, *items):
    return {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate([("Home", SITE + "/"), ("Level Up Japanese", SITE + BASE), *items])]}


def org_app():
    return {"@type": ["MobileApplication", "SoftwareApplication"], "@id": APP_ID, "name": "Level Up Japanese", "alternateName": "Level Up Japanese: Learn Kana", "operatingSystem": "iOS 17.0 or later", "applicationCategory": "EducationalApplication", "url": SITE + BASE, "installUrl": STORE, "downloadUrl": STORE, "sameAs": [STORE, APPSITE], "image": SITE + IMG + "icon.webp", "screenshot": [f"{SITE}{IMG}app-{n}.webp" for n, *_ in HUB["screens"]],
            "description": HUB["answer"][0], "inLanguage": "en", "datePublished": "2026-12-30", "fileSize": "67.3 MB", "isAccessibleForFree": True, "featureList": ["17 stations from first letters to conversation", "All 208 hiragana and katakana letters free", "Works offline", "33 conversations in real places", "Finger writing practice checked stroke by stroke", "Travel phrasebook with audio", "JLPT N5 to N1 study lists", "No ads and no account"],
            "audience": {"@type": "EducationalAudience", "educationalRole": "student"}, "author": {"@id": BUSINESS}, "publisher": {"@id": BUSINESS},
            "offers": [{"@type": "Offer", "name": n, "price": p, "priceCurrency": "AUD", "url": STORE, "availability": "https://schema.org/InStock"} for n, p in [("Free lessons", "0"), ("Level Up Pro, monthly", "14.99"), ("Level Up Pro, yearly", "89.99"), ("Level Up Pro, one payment for good", "199.99")]]}


# ---------- tools used inside the guides ----------
def dialogue(steps, you):
    li = ""
    for t, them, me, tip in steps:
        li += f'<li><h3>{t}</h3>' + (f'<div class="them"><small>They say</small>{say(*them)}</div>' if them else "") + f'<div class="you"><small>{you}</small>{"".join(say(*m) for m in me)}</div><p class="tip">{tip}</p></li>'
    return f'<div class="tool dlg"><ol>{li}</ol></div>'


def tool(name):
    if name == "meal":
        return dialogue(MEAL, "You say")
    if name == "till":
        return dialogue(TILL, "You say")
    if name == "words":
        return '<div class="tool tiles">' + "".join(f'<button type="button" class="tile" aria-expanded="false"><span lang="ja">{j}</span><small>{r}</small><b>{m}</b></button>' for j, r, m in WORDS) + "</div>"
    if name == "menu":
        return '<div class="tool menu"><p class="mt" lang="ja">おしながき</p>' + "".join(f'<details><summary><span lang="ja">{j}</span><em>{p}</em></summary><p><b>{m}</b> ({r})<br>{w}</p></details>' for j, r, m, w, p in MENU) + "</div>"
    if name == "pick":
        chips = "".join(f'<label><input type="checkbox" value="{i}"{" checked" if on else ""}><span>{t}</span></label>' for i, (t, on, _) in enumerate(PICK))
        always = [("sumimasen", "すみません。", "Sumimasen.", "Excuse me. Also sorry, and thanks."), ("arigatou-gozaimasu", "ありがとうございます。", "Arigatō gozaimasu.", "Thank you very much.")]
        groups = f'<div><h3>Every trip</h3>{"".join(say(*x) for x in always)}</div>' + "".join(f'<div data-g="{i}"><h3>{t}</h3>{"".join(say(*x) for x in ps)}</div>' for i, (t, _, ps) in enumerate(PICK))
        return f'<div class="tool pick"><fieldset><legend>I\'ll be</legend>{chips}</fieldset><p class="sum" aria-live="polite"></p><div class="out">{groups}</div></div>'
    if name == "calc":
        return '<div class="tool calc"><label for="mins">Minutes a day: <output id="mout">15</output></label><input id="mins" type="range" min="5" max="45" step="5" value="15"><div class="res"><div><b data-h>13 days</b><span>for the 46 basic hiragana</span></div><div><b data-k>10 more days</b><span>for the 46 basic katakana</span></div><div><b data-d>About 23 days</b><span>to read both, slowly</span></div></div><p class="fine">How we worked it out: five new letters for every 15 minutes, half of that time spent on old letters, plus three days to go over everything. Katakana takes about a quarter less time because you already know the sounds. It\'s an estimate, not a promise.</p></div>'
    raise KeyError(name)


def fill(body):
    body = re.sub(r"\{\{say:([^|]+)\|([^|]+)\|([^|]+)\|(.+?)\}\}", lambda m: say(*m.groups()), body)
    body = re.sub(r"<table.*?</table>", lambda m: f'<div class="tw">{m[0]}</div>', body, flags=re.S)
    return re.sub(r"\{\{tool:(\w+)\}\}", lambda m: tool(m[1]), body).strip()


def sources(items):
    return '<div class="srcs"><h2>Where the facts come from</h2><ul>' + "".join(f'<li><a href="{h}" rel="noopener">{t}</a></li>' for t, h in items) + f"</ul><p>Checked {nice(UPDATED)}. {TM}</p></div>"


def endcard():
    return f"""<section class="end"><div class="w"><div class="tx"><h2>Start before you fly</h2><p>Every letter and the first 6 stations are free. No ads, no account.</p>{badge()}</div><div class="qr"><img src="{IMG}qr.svg" width="132" height="132" alt="QR code for Level Up Japanese on the App Store" loading="lazy"><small>On a computer? Point your iPhone camera here.</small></div>{pic("kon-wave", 640, 690, "", "k")}</div></section>"""


def hub():
    p, path = HUB, DIR / "index.html"
    foot, biz = kept(path)
    url, img = SITE + BASE, f"{SITE}{IMG}og/hub.jpg"
    graph = [
        {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": p["title"], "description": p["desc"], "inLanguage": "en-AU", "datePublished": PUBLISHED, "dateModified": UPDATED, "author": {"@id": PERSON}, "publisher": {"@id": BUSINESS}, "mainEntity": {"@id": APP_ID}, "breadcrumb": {"@id": url + "#breadcrumb"}, "primaryImageOfPage": {"@type": "ImageObject", "url": img, "width": 1200, "height": 630}},
        org_app(),
        {"@type": "ItemList", "@id": url + "#guides", "name": "Japanese guides for travellers", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{url}{g['slug']}/", "name": g["card"][0]} for i, g in enumerate(GUIDES)]},
        crumbs(url), faq_schema(url, p["faqs"]),
    ]
    live = [("kore-o-kudasai", "これをください。", "Kore o kudasai.", "This one, please."), ("ikura-desu-ka", "いくらですか？", "Ikura desu ka?", "How much is it?"), ("eki-wa-doko-desu-ka", "駅はどこですか？", "Eki wa doko desu ka?", "Where is the station?"), ("arigatou-gozaimasu", "ありがとうございます。", "Arigatō gozaimasu.", "Thank you very much.")]
    cards = "".join(f'<div class="ph{" on" if i == 0 else ""}">{say(*x)}</div>' for i, x in enumerate(live))
    stations = ""
    for i, (kana, kanji, ro, col, can, why) in enumerate(STATIONS):
        pv, nx = STATIONS[i - 1][2] if i else "", STATIONS[i + 1][2] if i < 16 else ""
        stations += f'<li style="--c:{col}" data-r="{ro}"><div class="sign"><i class="no">LU<b>{i + 1:02d}</b></i><strong lang="ja">{kana}</strong><span class="kj" lang="ja">{kanji}</span><span class="rj">{ro}</span><div class="bar" aria-hidden="true"><span>{pv}</span><i></i><span>{nx}</span></div></div><div class="can"><small class="{"free" if i < 6 else "pro"}">{"Free" if i < 6 else "Level Up Pro"}</small><h3><span class="vh">Station {i + 1}, {ro}: </span>{can}</h3><p>{why}</p></div></li>'
    tabs = "".join(f'<button type="button" role="tab" id="bt{i}" aria-controls="bp{i}" aria-selected="{"true" if i == 0 else "false"}">{t}</button>' for i, (t, _) in enumerate(BOARD))
    panels = "".join(f'<div class="bp{" on" if i == 0 else ""}" id="bp{i}" role="tabpanel" aria-labelledby="bt{i}"><h3>{t}</h3>{"".join(say(*x) for x in ps)}</div>' for i, (t, ps) in enumerate(BOARD))
    screens = "".join(f'<figure class="scr up" style="--b:{b};--f:{f};--d:{i % 3}"><figcaption><h3>{t}</h3><p>{d}</p></figcaption><div class="phone">{pic("app-" + n, 480, 1043, "Level Up Japanese on an iPhone: " + t.lower())}</div></figure>' for i, (n, b, f, t, d) in enumerate(p["screens"]))
    facts = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in p["facts"])
    checks = "".join(f"<tr><th scope=\"row\">{a}</th><td>{b}</td><td>{c}</td></tr>" for a, b, c in p["checks"])
    out = head(p, url, img, biz, graph, "website", f'\n<link rel="modulepreload" href="{BASE}kon.js?v={stamp("kon.js")}">') + f"""
<body class="lv lv-hub">
<a href="#answer" class="skip">Skip to the answer</a>
<div class="hero" id="top">
{header()}
<svg class="rail" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="r1" pathLength="1" d="M330 -40C120 60 40 250 95 410C150 570 380 660 640 560C900 460 1010 250 1190 190C1330 145 1420 230 1500 330"/><path class="r2" d="M330 -40C120 60 40 250 95 410C150 570 380 660 640 560C900 460 1010 250 1190 190C1330 145 1420 230 1500 330"/><g><circle style="--i:0;--c:#E5371F" cx="129" cy="156" r="13"/><circle style="--i:1;--c:#7A3FF2" cx="95" cy="410" r="13"/><circle style="--i:2;--c:#1C9E4B" cx="322" cy="604" r="13"/><circle style="--i:3;--c:#FFB800" cx="1190" cy="190" r="13"/></g></svg>
<div class="toys" aria-hidden="true">{pic("train", 520, 363, "", "train", False)}{pic("sakura", 520, 540, "", "sakura", False)}{pic("onigiri", 520, 520, "", "onigiri", False)}</div>
<main class="top"><h1><span class="kw">Japanese learning app for iPhone</span><span class="l"><span>Learn Japanese</span></span> <span class="l"><span><span class="chips" aria-hidden="true">{pic("ni", 200, 200, "", "", False)}{pic("ho", 200, 200, "", "", False)}{pic("n", 200, 200, "", "", False)}</span>before</span></span> <span class="l"><span>your trip</span></span></h1>
<div class="blurb"><p>Kon the fox conductor takes you from your first letters to ordering dinner. Free to start, no ads, and it works with no signal.</p>{badge()}</div>
<div class="stage"><div class="phone big"><div class="live"><div class="sb" aria-hidden="true"><span>9:41</span><i></i><span>5G</span></div><div class="face">{pic("kon-wave", 640, 690, "", "", False)}</div><div class="talk"><p class="tag">Tap to hear it</p>{cards}<div class="dots" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div></div></div></div></div></main>
<canvas id="kon" aria-hidden="true"></canvas>{pic("kon-wave", 640, 690, "", "still", False, " hidden")}
<button type="button" class="tickle" aria-label="Make Kon the fox laugh"></button>
<button type="button" class="pause" aria-pressed="false"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path class="a" d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path class="b" d="M8 5l11 7-11 7z" fill="currentColor"/></svg><span>Pause motion</span></button>
</div>
<div class="strip"><ul><li><b>17</b> stations</li><li><b>208</b> letters, all free</li><li><b>33</b> real conversations</li><li><b>0</b> ads</li><li><b>No</b> signal needed</li></ul></div>
<main id="main">
<section class="s ans" id="answer"><div class="w"><div><h2 class="up">What is Level&nbsp;Up&nbsp;Japanese?</h2><p class="bigp up">{p['answer'][0]}</p><p class="up">{p['answer'][1]}</p><p class="by2 up"><img src="/scenes/img/jonathon-160.webp" width="56" height="56" alt="" loading="lazy"><span>Written by <a href="/about.html">Jonathon Battifuoco</a>, who made the app.<br>Updated <time datetime="{UPDATED}">{nice(UPDATED)}</time></span></p></div><dl class="facts up">{facts}</dl></div></section>
<section class="s line" id="line"><div class="w"><h2 class="up">One train line, from your first letter to a real conversation</h2><p class="sub up">Every station teaches you something you can use in Japan. Pick one to see what you'll be able to do.</p><ol class="stops">{stations}</ol></div></section>
<section class="s board" id="phrases"><div class="w"><div class="lead"><h2 class="up">Try saying it now</h2><p class="sub up">Sixteen phrases that will get you through most of a trip. Tap one, listen, and say it back.</p>{pic("kon-laugh", 640, 692, "Kon the fox conductor laughing", "k")}</div><div class="bd"><div class="tabs" role="tablist" aria-label="Where you are">{tabs}</div>{panels}</div></div></section>
<section class="s inside" id="inside"><div class="w"><h2 class="up">Inside the app</h2><p class="sub up">Short lessons you can do on the bus. These are real screens.</p><div class="scrs">{screens}</div></div></section>
<section class="s price" id="price"><div class="w"><h2 class="up">Free, or the whole line</h2><p class="sub up">The free part covers what you need for a holiday. Pro takes you the rest of the way.</p><div class="plans">
<article class="plan up"><h3>Free</h3><p class="amt">$0<small>for as long as you like</small></p><ul><li>The first 6 stations and 6 conversations</li><li>All 208 hiragana and katakana</li><li>The travel phrasebook, with audio</li><li>All your reviews, and the games</li><li>The first set of every JLPT list</li></ul>{badge()}</article>
<article class="plan pro up"><h3>Level Up Pro</h3><p class="amt">$89.99<small>a year, with 7 days free</small></p><ul><li>All 17 stations and 33 conversations</li><li>The rest of the kanji, words and grammar</li><li>Advanced lessons and the reading library</li><li>Full JLPT practice from N5 to N1</li></ul><p class="alt"><b>$14.99</b> a month, or <b>$199.99</b> once and it's yours for good.</p></article></div>
<p class="fine">Australian prices, checked {nice(UPDATED)}. Apple shows the price for your country before you pay. Plans renew until you cancel in your iPhone's settings, and the free week is for new yearly subscribers.</p></div></section>
<section class="s fit" id="fit"><div class="w"><h2 class="up">Is it right for you?</h2><div class="two"><div class="yes up"><h3>Yes, if</h3><ul>{"".join(f"<li>{x}</li>" for x in p["fits"])}</ul></div><div class="no up"><h3>Pick something else if</h3><ul>{"".join(f"<li>{x}</li>" for x in p["nofits"])}</ul></div></div>
<h3 class="ch up" id="choose">How to choose a Japanese app for a trip</h3><p class="up">Ask these six things about any app, including ours.</p><div class="tw up" tabindex="0" role="region" aria-label="Six things to check"><table><thead><tr><th>Check</th><th>Why it matters</th><th>Level Up Japanese</th></tr></thead><tbody>{checks}</tbody></table></div>
<p class="up">Thinking about Duolingo? We wrote <a href="{APPSITE}/is-duolingo-good-for-japanese" rel="noopener">a fair comparison</a> of the two.</p></div></section>
<section class="s guides" id="guides"><div class="w"><h2 class="up">Free guides for your trip</h2><p class="sub up">Short answers first, with things to tap and listen to.</p><div class="gs">{"".join(card(g, i) for i, g in enumerate(GUIDES))}</div><p class="more up">More free tools on the app's own site: <a href="{APPSITE}/hiragana-chart" rel="noopener">hiragana chart</a>, <a href="{APPSITE}/katakana-chart" rel="noopener">katakana chart</a>, <a href="{APPSITE}/your-name-in-japanese" rel="noopener">your name in Japanese</a> and <a href="{APPSITE}/learn-japanese-before-your-trip" rel="noopener">a trip planner</a>.</p></div></section>
<section class="s faq" id="faq"><div class="w"><h2 class="up">Questions people ask</h2>{faqs(p['faqs'])}</div></section>
<section class="s made" id="made"><div class="w"><div><h2 class="up">We made this. We can make yours.</h2><p class="up">Level Up Japanese was designed, built and published by Essetech in Adelaide, and passed Apple's review first time. The same parts make staff training, inductions or a members' app for your business.</p><a class="btnw up" href="/app-development/">See how we build apps {ARROW}</a></div>{pic("train", 520, 363, "", "tr")}</div></section>
{endcard()}
<section class="s tail"><div class="w"><p class="fine">{TM} Exam practice in the app is independent.</p></div></section>
</main>
{foot}
</body>
</html>
"""
    path.write_text(out)
    report("hub", p, out)


def guide(g):
    path = DIR / g["slug"] / "index.html"
    path.parent.mkdir(parents=True, exist_ok=True)
    foot, biz = kept(path)
    url, img = f"{SITE}{BASE}{g['slug']}/", f"{SITE}{IMG}og/{g['slug']}.jpg"
    graph = [
        {"@type": "Article", "@id": url + "#article", "headline": g["h1"], "description": g["desc"], "abstract": plain(g["short"]), "image": img, "inLanguage": "en-AU", "datePublished": PUBLISHED, "dateModified": UPDATED, "author": {"@type": "Person", "@id": PERSON, "name": "Jonathon Battifuoco", "jobTitle": "Founder", "url": f"{SITE}/about.html"}, "publisher": {"@id": BUSINESS}, "mainEntityOfPage": url, "isPartOf": {"@id": SITE + BASE + "#webpage"}, "mentions": {"@type": "MobileApplication", "@id": APP_ID, "name": "Level Up Japanese", "url": SITE + BASE}, "citation": [h for _, h in g["sources"]]},
        crumbs(url, (g["card"][0], url)), faq_schema(url, g["faqs"]),
    ]
    toc = "".join(f'<a href="#{i}">{t}</a>' for i, t in g["toc"])
    out = head(g, url, img, biz, graph, "article") + f"""
<body class="lv lv-guide" style="--t:{g['tone']}">
<a href="#short" class="skip">Skip to the answer</a>
<div class="gh">{header()}<div class="w"><div><p class="crumb"><a href="/">Essetech</a> / <a href="{BASE}">Level Up Japanese</a></p><h1>{g['h1']}</h1><p class="meta">By <a href="/about.html">Jonathon Battifuoco</a>, maker of Level Up Japanese. Updated <time datetime="{UPDATED}">{nice(UPDATED)}</time></p></div>{pic(g["kon"], 640, 690, "", "k", False)}</div></div>
<main id="main"><div class="w art"><article><div class="short" id="short"><h2>The short answer</h2><p>{g['short']}</p></div>
{fill(g['body'])}
<h2 id="faq">Quick questions</h2>{faqs(g['faqs'])}
{sources(g['sources'])}</article>
<aside><nav aria-label="On this page"><b>On this page</b>{toc}<a href="#faq">Quick questions</a></nav><div class="side"><img src="{IMG}icon.webp" width="56" height="56" alt="" loading="lazy"><p><b>Learn it on your iPhone</b>Every letter and the first 6 stations are free. Works offline.</p><a class="get" href="{STORE}" rel="noopener">Get the app</a></div></aside></div>
<section class="s guides"><div class="w"><h2>Read next</h2><div class="gs">{"".join(card(BY[s], i) for i, s in enumerate(g['next']))}</div></div></section>
{endcard()}
</main>
{foot}
</body>
</html>
"""
    path.write_text(out)
    report(g["slug"], g, out)


def report(name, p, out):
    body = re.sub(r"<(script|style|svg|footer|header)\b.*?</\1>", " ", out[out.find("<body"):], flags=re.S)
    words, warn = len(plain(body).split()), []
    if len(p["title"]) > 60: warn.append(f"title {len(p['title'])}")
    if not 110 <= len(p["desc"]) <= 158: warn.append(f"desc {len(p['desc'])}")
    if re.search("[\u2013\u2014]| - ", plain(body)): warn.append("dash in the words")
    for i in set(re.findall(r'href="#([\w-]+)"', out)):
        if f'id="{i}"' not in out: warn.append("no #" + i)
    for a in set(re.findall(r'data-a="([^"]+)"', out)):
        if not (DIR / "audio" / f"{a}.mp3").exists(): warn.append("no clip " + a)
    for i in set(re.findall(r'(?:src|href)="(/level-up-japanese/[^"?#]+)', out)):
        f = ROOT / i.lstrip("/")
        if not (f.exists() or (f / "index.html").exists()) and "/og/" not in i: warn.append("missing " + i)
    print(f"{name:44} {words:5} words {len(out) // 1024:3} KB  {'  CHECK: ' + ', '.join(warn) if warn else 'ok'}")


if __name__ == "__main__":
    assert all(s in BY for g in GUIDES for s in g["next"])
    for g in GUIDES:
        guide(g)
    hub()
