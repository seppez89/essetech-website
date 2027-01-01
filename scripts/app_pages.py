#!/usr/bin/env python3
"""Build /app-development/ and the guides under it.

    python3 scripts/app_pages.py

Words live in scripts/app_content.py. Look and behaviour live in /app-development/app.css and app.js.
The moving example screens are in scripts/app_examples.py and /app-development/examples.css.
The footer and the business JSON-LD are read back from each page (or from a donor page the first time), so
footer-links.py and schema-identity.py keep working. Edit the content file, not the HTML.
"""
import hashlib
import html
import json
import re
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from app_examples import examples  # noqa: E402
from app_content import FIREPRICE, GUIDES, HUB, LEVELUP, UPDATED  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.essetech.com.au"
BASE = "/app-development/"
PERSON, BUSINESS = f"{SITE}/about.html#jonathon-battifuoco", f"{SITE}/#business"
PUBLISHED = "2027-01-01"
DONOR = ROOT / "dmarc-email-security-adelaide.html"
BY = {g["slug"]: g for g in GUIDES}
ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
TM = "Apple, the Apple logo, iPhone and App Store are trademarks of Apple Inc. Google Play and Android are trademarks of Google LLC."


def e(s):
    return html.escape(str(s), quote=True)


def plain(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).replace(" .", ".").replace(" ,", ",").strip()


def stamp(name):
    return hashlib.md5((ROOT / "app-development" / name).read_bytes()).hexdigest()[:8]


def nice(d):
    d = date.fromisoformat(d)
    return f"{d.day} {d:%B %Y}"


def jsonld(data):
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"


def kept(path):
    """Footer and business record: from the page itself if it exists, otherwise from the donor page."""
    for f in (path, DONOR):
        if not f.exists():
            continue
        old = f.read_text()
        foot = re.search(r"<footer.*?</footer>", old, re.S)
        biz = [b for b in re.findall(r'<script type="application/ld\+json">.*?</script>', old, re.S) if '"@id":"' + BUSINESS + '"' in b and '"telephone"' in b and "@graph" not in b]
        if foot and biz:
            return foot.group(0).replace('src="essetech-logo', 'src="/essetech-logo'), biz[0]
    sys.exit("No footer or business record found")


def header():
    links = [("App development", BASE), ("Guides", BASE + "#guides"), ("IT and AI services", "/#services"), ("Pricing", "/pricing-adelaide.html"), ("About", "/about.html")]
    a = "".join(f'<a href="{h}">{t}</a>' for t, h in links)
    cta = f'<a class="btn" href="{BASE}#start">Talk about your app</a>'
    return f"""<header class="ah"><div class="w"><a href="/" aria-label="Essetech home"><img src="/essetech-logo-160.webp" width="160" height="160" alt="Essetech"></a>
<nav aria-label="Main">{a}{cta}</nav>
<details><summary aria-label="Menu"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><div>{a}{cta}</div></details></div></header>"""


def faqs(items):
    return '<div class="faqs up">' + "".join(f'<details{" open" if i == 0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(items)) + "</div>"


def sources(items):
    return '<div class="src2 txt"><h2>Where the facts come from</h2><ul>' + "".join(f'<li><a href="{h}" rel="noopener">{t}</a></li>' for t, h in items) + f"</ul><p>Checked {nice(UPDATED)}. {TM}</p></div>"


def card(g, d=0):
    t, s = g["card"]
    return f'<a class="up" style="--d:{d % 3}" href="{BASE}{g["slug"]}/"><b>{t}</b><span>{s}</span><em>Read the guide</em></a>'


def faq_schema(url, items):
    return {"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [{"@type": "Question", "name": plain(q), "acceptedAnswer": {"@type": "Answer", "text": plain(a)}} for q, a in items]}


def head(p, url, img, biz, graph, kind="article", preload=""):
    return f"""<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p['title'])}</title>
<meta name="description" content="{e(p['desc'])}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="author" content="Jonathon Battifuoco, Essetech">
<meta name="geo.region" content="AU-SA">
<meta name="geo.placename" content="Adelaide">
<meta name="theme-color" content="#111a33">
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
<script>document.documentElement.classList.add('js')</script>
<link rel="preload" href="/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>{preload}
<link rel="stylesheet" href="/tailwind.css?v=2">
<link rel="stylesheet" href="{BASE}app.css?v={stamp('app.css')}">{f'<link rel="stylesheet" href="{BASE}examples.css?v={stamp("examples.css")}">' if p is HUB else ''}
{biz}
{jsonld({"@context": "https://schema.org", "@graph": graph})}
<script defer src="/site.js"></script>
<script defer src="{BASE}app.js?v={stamp('app.js')}"></script>
</head>"""


def phone_demo():
    """The phone as it looks before the script runs: a store page for 'Your Business'."""
    li = "".join(f"<li><i></i><span>{t}</span></li>" for t in ["Scaffold checked", "Leads tagged", "First aid kit on site", "Everyone signed in"])
    bar = "".join(f"<span>{t}</span>" for t in ["Today", "Jobs", "Photos", "Forms"])
    sb = '<div class="sb"><span>9:41</span><span>5G</span></div>'
    return f"""<div class="sway"><div class="phone" style="--b:#e0531f" aria-hidden="true"><div class="scr"><span class="isl"></span>
<div class="pane p-store on">{sb}<div class="top"><div class="ico"><b data-i>YB</b></div><div><div class="nm" data-n>Your Business</div><div class="tg" data-tag>Pre-starts, photos and sign-ins</div><span class="get">GET</span></div></div>
<div class="st"><div><span>PRICE</span><b>Free</b></div><div><span>MADE FOR</span><b>iPhone</b></div><div><span>SELLER</span><b>You</b></div></div>
<div class="sh"><div><span data-shot>Pre-starts done before smoko</span><i></i></div><div><span data-at>Pre-start done</span><i></i></div></div></div>
<div class="pane p-app"><div class="hd2">{sb}<div class="in"><div class="who" data-n>Your Business</div><div class="big" data-big>Pre-start check</div><div class="sub2" data-sub>Lot 14, Prospect</div></div></div><ul>{li}</ul><div class="go" data-go>Send to the office</div><div class="bar">{bar}</div></div>
</div><div class="pop"><div class="ico"><b data-i>YB</b></div><div><b class="t" data-at>Pre-start done</b><small data-as>4 of 4 checks are with the office.</small></div></div></div></div>"""


def shot(name, alt, eager=False):
    return f'<div class="phone"><div class="scr"><img src="{BASE}img/{name}-420.webp" srcset="{BASE}img/{name}-420.webp 420w,{BASE}img/{name}-640.webp 640w" sizes="262px" width="420" height="912" alt="{e(alt)}" loading="{"eager" if eager else "lazy"}" decoding="async"></div></div>'


def badge(url, app):
    return f'<a class="bdg" href="{url}" rel="noopener"><img src="{BASE}img/app-store-badge.svg" width="156" height="52" alt="Download {app} on the App Store" loading="lazy"></a>'


def hub():
    p, path = HUB, ROOT / "app-development/index.html"
    foot, biz = kept(path)
    url, img = SITE + BASE, f"{SITE}{BASE}img/og/hub.jpg"
    kinds = [("building", "Building"), ("clinic", "Clinic"), ("shop", "Shop"), ("property", "Property"), ("training", "Training"), ("warehouse", "Warehouse")]
    chips = "".join(f'<button type="button" class="chip" data-kind="{k}" aria-pressed="{"true" if i == 0 else "false"}">{t}</button>' for i, (k, t) in enumerate(kinds))
    cols = "".join(f'<button type="button" data-col="{c}" aria-pressed="false" aria-label="{n}"><i style="--c:{c}"></i></button>' for n, c in [("Red", "#c8281e"), ("Blue", "#1f5bd8"), ("Green", "#14884a"), ("Purple", "#8a3ffc"), ("Navy", "#1b2b57")])

    LU_ID = SITE + "/level-up-japanese/#app"  # same app as on its own page (scripts/levelup_pages.py)

    def app(name, aid, link, cat, desc):
        return {"@type": "MobileApplication", "@id": aid if "#" in aid else f"{url}#{aid}", "name": name, "operatingSystem": "iOS", "applicationCategory": cat, "url": link, "description": desc, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "AUD"}, "author": {"@id": BUSINESS}, "publisher": {"@id": BUSINESS}}

    graph = [
        {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": p["title"], "description": p["desc"], "inLanguage": "en-AU", "datePublished": PUBLISHED, "dateModified": UPDATED, "author": {"@id": PERSON}, "publisher": {"@id": BUSINESS}, "about": {"@id": url + "#service"}, "breadcrumb": {"@id": url + "#breadcrumb"}, "primaryImageOfPage": {"@type": "ImageObject", "url": img, "width": 1200, "height": 630}, "mentions": [{"@id": LU_ID}, {"@id": url + "#fireprice"}]},
        {"@type": "Service", "@id": url + "#service", "name": "App development for businesses", "serviceType": "Mobile and web app development", "url": url, "image": img, "description": p["answer"][0], "provider": {"@id": BUSINESS}, "areaServed": [{"@type": "City", "name": "Adelaide", "containedInPlace": {"@type": "State", "name": "South Australia"}}, {"@type": "Country", "name": "Australia"}]},
        app("Level Up Japanese", LU_ID, LEVELUP, "EducationalApplication", "An iPhone app that teaches Japanese through 17 train stations. Works with no signal. Made and published by Essetech."),
        app("FirePrice: Card Price Tracker", "fireprice", FIREPRICE, "ReferenceApplication", "An iPhone app that looks up, scans and tracks trading card prices in Australian dollars. Made and published by Essetech for High End Fire, a card shop in Adelaide."),
        {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"}, {"@type": "ListItem", "position": 2, "name": "App development", "item": url}]},
        faq_schema(url, p["faqs"]),
    ]
    nos = "".join(f'<div class="up" style="--d:{i}"><h3>{t}</h3><p>{d}</p></div>' for i, (t, d) in enumerate(p["nos"]))
    steps = "".join(f'<li class="up"><div><h3>{t}</h3><p>{d}</p></div></li>' for t, d in p["steps"])
    facts = "".join(f"<div><dt>{a}</dt><dd>{b}<small>{c}</small></dd></div>" for a, b, c in p["facts"])
    out = head(p, url, img, biz, graph, "website") + f"""
<body class="ap ap-hub">
<a href="#answer" class="skip">Skip to the answer</a>
{header()}
<main>
<section class="hero" id="demo"><div class="w">
<div><h1><span class="kw">App development for businesses, Adelaide</span> Your app, on the App Store.</h1>
<p class="lede">We design and build apps for businesses, then get them through Apple's review. We've done it with two of our own, and both passed the first time.</p>
<div class="acts"><a class="btn" href="#start">Talk about your app {ARROW}</a><a class="btn line" href="tel:0404311791">Call<span> 0404 311 791</span></a></div>
<div class="try"><label for="biz">Type your business name and watch</label><input id="biz" type="text" maxlength="28" autocomplete="organization" placeholder="Your Business">
<div class="chips" role="group" aria-label="What kind of business">{chips}</div>
<div class="sw" role="group" aria-label="App colour"><span>Colour</span>{cols}</div></div></div>
<div class="stage">{phone_demo()}
<div class="tabs" role="group" aria-label="Choose a screen"><button type="button" data-view="store" aria-pressed="true">Store page</button><button type="button" data-view="app" aria-pressed="false">Inside</button><button type="button" data-view="alert" aria-pressed="false">Alert</button><button type="button" class="pp" aria-label="Pause the demo"></button></div>
<p class="note">A made-up example, to show the idea. Nothing you type leaves this page.</p></div>
</div></section>
<section class="live" aria-label="Our apps on the App Store"><div class="w"><p>Live on the App Store now</p><ul>
<li><a href="{LEVELUP}" rel="noopener"><img src="{BASE}img/levelup-icon.webp" width="48" height="48" alt=""><span><b>Level Up Japanese</b><small>Learning app, on sale since 30 Dec 2026</small></span></a></li>
<li><a href="{FIREPRICE}" rel="noopener"><img src="{BASE}img/fireprice-icon.webp" width="48" height="48" alt=""><span><b>FirePrice</b><small>Scanning and price app, out since 1 Jan 2027</small></span></a></li></ul></div></section>
<section class="sec2" id="answer"><div class="w ans txt"><h2 class="up">Who builds business apps in Adelaide?</h2><div class="up" style="--d:1"><p class="bigp">{p['answer'][0]}</p><p>{p['answer'][1]}</p>
<div class="by"><img src="/scenes/img/jonathon-160.webp" width="112" height="112" alt="Jonathon Battifuoco" loading="lazy"><p>Written by <a href="/about.html">Jonathon Battifuoco</a>, founder of Essetech.<br>Updated <time datetime="{UPDATED}">{nice(UPDATED)}</time></p></div></div></div></section>
<section class="sec2 paper" id="apps"><div class="w"><h2 class="up">Two apps you can download today</h2><p class="sub up">These are our own products, so you can see exactly how we work. Look for the seller name on each store page: Essetech Pty Ltd.</p>
<div class="proof">
<article class="pcard sun up"><div class="tx"><div class="hd3"><img src="{BASE}img/levelup-icon.webp" width="68" height="68" alt="" loading="lazy"><div><h3>Level Up Japanese</h3><p>Learning app for iPhone</p></div></div>
<p>Teaches Japanese as a train ride through 17 stations, from your first five letters to a real conversation.</p>
<ul><li>Works with no signal</li><li>Checks your speaking on the phone itself</li><li>Widgets, reminders and streaks that bring people back</li><li>Paid plan sold through Apple</li></ul>
<p class="same">The same parts make staff training, inductions or a members' app. <a href="/level-up-japanese/" style="text-decoration:underline;text-underline-offset:3px">See the Level Up Japanese page</a></p>{badge(LEVELUP, 'Level Up Japanese')}</div>
<div class="pics">{shot('levelup-write', 'Level Up Japanese: tracing a Japanese letter with a finger')}{shot('levelup-phrases', 'Level Up Japanese: a phrasebook that works with no signal')}{shot('levelup-home', 'Level Up Japanese: the lesson map at Shinjuku station')}</div></article>
<article class="pcard coal up"><div class="tx"><div class="hd3"><img src="{BASE}img/fireprice-icon.webp" width="68" height="68" alt="" loading="lazy"><div><h3>FirePrice</h3><p>Scanning and price app for iPhone</p></div></div>
<p>Made for High End Fire, our sister business and a card shop in Adelaide. It looks up, scans and tracks trading cards in Australian dollars.</p>
<ul><li>Prices for more than 50,000 cards</li><li>Reads several cards from one photo, on the phone</li><li>Alerts when a price moves</li><li>A running value for everything you own</li></ul>
<p class="same">The same parts make a stocktake, price book or equipment app.</p>{badge(FIREPRICE, 'FirePrice')}</div>
<div class="pics one">{shot('fireprice-collection', 'FirePrice: the value of a collection in Australian dollars, with a chart')}</div></article></div></div></section>
<section class="sec2" id="examples"><div class="w"><h2 class="up">What an app could do for your business</h2><p class="sub up">Six jobs that suit an app, because someone does them every week. The screens are made up to show the idea.</p>{examples(p["jobs"])}
<p class="txt" style="margin-top:28px"><a href="{BASE}business-app-ideas/">See all 12 ideas, sorted by industry</a></p></div></section>
<section class="sec2 ink" id="no"><div class="w"><h2 class="up">When we'd talk you out of it</h2><p class="sub up">An app costs money every year. Sometimes something simpler does the job.</p><div class="nos">{nos}</div></div></section>
<section class="sec2" id="which"><div class="w"><h2 class="up">Four kinds of app</h2><p class="sub up txt">Most businesses need one of these. <a href="{BASE}web-app-vs-mobile-app/">Answer five questions</a> and we'll tell you which.</p>{p['kinds']}</div></section>
<section class="sec2 paper" id="how"><div class="w"><h2 class="up">How it works</h2><p class="sub up">Five steps, and you can stop after the second one.</p><ol class="steps2">{steps}</ol><dl class="facts2">{facts}</dl></div></section>
<section class="sec2" id="guides" style="background:var(--sun)"><div class="w"><h2 class="up">Read up before you spend anything</h2><p class="sub up" style="color:#1d2540">Nine free guides with real dates, published prices and Apple's own numbers.</p><div class="gg">{''.join(card(g, i) for i, g in enumerate(GUIDES))}</div></div></section>
<section class="sec2" id="faq"><div class="w faq2"><div><h2 class="up">Straight answers</h2><p class="sub">The questions people ask us about apps.</p></div>{faqs(p['faqs'])}</div></section>
<section class="sec2 ink" id="start"><div class="w enq"><div><h2>Tell us the job</h2><p class="sub">A sentence or two is plenty. We'll reply within one business day, and if a website or something off the shelf would do, we'll say so.</p>
<p>Rather talk? <a href="tel:0404311791">0404 311 791</a><br>Or email <a href="mailto:support@essetech.com.au">support@essetech.com.au</a></p></div>
<form id="app-form" action="/api/enquiry" method="POST"><input type="hidden" name="_subject" value="App development enquiry from essetech.com.au"><input type="hidden" name="_next" value="{SITE}/thanks.html"><input type="hidden" name="enquiry_topic" value="App development"><input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="two"><label>Your name<input name="name" type="text" required autocomplete="name"></label><label>Business<input name="business" type="text" autocomplete="organization"></label></div>
<div class="two"><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Phone (optional)<input name="phone" type="tel" autocomplete="tel"></label></div>
<label>What should the app do?<textarea name="message" required></textarea></label>
<button class="btn" type="submit">Send it to Jonathon {ARROW}</button><p class="fine">We only use this to reply to you. See our <a href="/privacy.html">privacy page</a>.</p></form></div></section>
<section class="sec2" style="padding-top:clamp(40px,5vw,64px);padding-bottom:clamp(40px,5vw,64px)"><div class="w">{sources(p['sources'])}</div></section>
</main>
{foot}
</body>
</html>
"""
    path.write_text(out)
    report("hub", p, out)


def guide(g):
    path = ROOT / "app-development" / g["slug"] / "index.html"
    path.parent.mkdir(parents=True, exist_ok=True)
    foot, biz = kept(path)
    url, img = f"{SITE}{BASE}{g['slug']}/", f"{SITE}{BASE}img/og/{g['slug']}.jpg"
    graph = [
        {"@type": "Article", "@id": url + "#article", "headline": g["h1"], "description": g["desc"], "abstract": g["short"], "image": img, "inLanguage": "en-AU", "datePublished": PUBLISHED, "dateModified": UPDATED, "author": {"@type": "Person", "@id": PERSON, "name": "Jonathon Battifuoco", "jobTitle": "Founder", "url": f"{SITE}/about.html"}, "publisher": {"@id": BUSINESS}, "mainEntityOfPage": url, "isPartOf": {"@id": SITE + BASE + "#webpage"}, "citation": [h for _, h in g["sources"]]},
        {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"}, {"@type": "ListItem", "position": 2, "name": "App development", "item": SITE + BASE}, {"@type": "ListItem", "position": 3, "name": g["card"][0], "item": url}]},
        faq_schema(url, g["faqs"]),
    ]
    toc = "".join(f'<a href="#{i}">{t}</a>' for i, t in g["toc"])
    out = head(g, url, img, biz, graph) + f"""
<body class="ap ap-guide">
<a href="#short" class="skip">Skip to the answer</a>
{header()}
<main>
<section class="gh"><div class="w"><div class="tx"><p class="crumb"><a href="/">Home</a> / <a href="{BASE}">App development</a></p><h1>{g['h1']}</h1>
<p class="meta">By <a href="/about.html">Jonathon Battifuoco</a>, Essetech. Updated <time datetime="{UPDATED}">{nice(UPDATED)}</time></p></div>
<div class="pv" aria-hidden="true"><div class="sway"><div class="phone"><div class="scr"><span class="isl"></span>{g['screen']}</div></div></div></div></div></section>
<div class="w art"><article class="body"><div class="short" id="short"><h2>The short answer</h2><p>{g['short']}</p></div>
{g['body'].strip()}
<h2 id="faq">Quick questions</h2>{faqs(g['faqs'])}
<div style="margin-top:3rem">{sources(g['sources'])}</div></article>
<aside class="toc"><nav aria-label="On this page"><b>On this page</b>{toc}<a href="#faq">Quick questions</a></nav><div class="side"><p><b>Got an app in mind?</b>Tell us the job and we'll tell you whether it needs an app at all.</p><a class="btn" href="{BASE}#start">Talk about your app</a></div></aside></div>
<section class="sec2 nx"><div class="w"><h2 class="up">Read next</h2><div class="gg">{''.join(card(BY[s], i) for i, s in enumerate(g['next']))}</div><p class="txt" style="margin:28px 0 0"><a href="{BASE}">See how we build apps for businesses in Adelaide and across Australia</a></p></div></section>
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
    for i in re.findall(r'href="#([\w-]+)"', out):
        if f'id="{i}"' not in out: warn.append("no #" + i)
    print(f"{name:40} {words:5} words {len(out) // 1024:3} KB  {'  CHECK: ' + ', '.join(warn) if warn else 'ok'}")


if __name__ == "__main__":
    assert all(s in BY for g in GUIDES for s in g["next"])
    hub()
    for g in GUIDES:
        guide(g)
