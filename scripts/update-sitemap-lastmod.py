#!/usr/bin/env python3
"""Set each <lastmod> in sitemap.xml to the date the page's own words last changed.

Menu, footer, script and style edits touch every page at once. Counting those as updates
made 62 of 81 pages claim the same date, and Google ignores dates it can't trust.

Run from the repo root after committing page changes:  python3 scripts/update-sitemap-lastmod.py
Then commit sitemap.xml. Also warns about indexable HTML pages missing from the sitemap.
"""
import html, re, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
HOST = "https://www.essetech.com.au"   # keep in sync with the canonical host
xml = open("sitemap.xml").read()

def path_for(url):
    p = url[len(HOST):] or "/"
    if p.endswith("/"):
        return p.lstrip("/") + "index.html"
    rel = p.lstrip("/")
    if os.path.isfile(rel):
        return rel
    if os.path.isfile(rel + ".html"):
        return rel + ".html"
    if os.path.isfile(rel.rstrip("/") + "/index.html"):
        return rel.rstrip("/") + "/index.html"
    return rel

def words(page):
    """The page's own text and title: no menu, footer, scripts, styles or tags."""
    title = "".join(re.findall(r"<title>.*?</title>", page, re.S)[:1])
    main = re.search(r"<main[\s\S]*</main>", page)
    body = main.group(0) if main else re.sub(r"<(header|nav|footer)\b[\s\S]*?</\1>", " ", page)
    body = re.sub(r"<(script|style|svg|noscript)\b[\s\S]*?</\1>", " ", title + body)
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", body)).split())

def last_change(f):
    """Date of the newest commit that changed the page's words."""
    log = subprocess.check_output(["git", "log", "--format=%H %cs", "--", f], text=True).split("\n")[:-1]
    if not log:
        return ""
    show = lambda h: subprocess.run(["git", "show", f"{h}:{f}"], capture_output=True, text=True).stdout
    now = words(show(log[0].split()[0]))
    date = log[0].split()[1]
    for line in log[1:]:
        h, d = line.split()
        if words(show(h)) != now:
            return date
        date = d
    return date

DATES = {}

def sub(m):
    url = m.group(1)
    f = path_for(url)
    d = DATES.get(f)
    if not d:
        print("no git history for", f, file=sys.stderr); return m.group(0)
    return m.group(0).replace(m.group(2), d)

pages = [path_for(u) for u in re.findall(r"<loc>([^<]*)</loc>", xml)]
with ThreadPoolExecutor(8) as pool:
    DATES.update(zip(pages, pool.map(last_change, pages)))

new = re.sub(r"<loc>(" + re.escape(HOST) + r"[^<]*)</loc>\s*<lastmod>([^<]*)</lastmod>", sub, xml)
open("sitemap.xml", "w").write(new)

listed = {path_for(u) for u in re.findall(r"<loc>([^<]*)</loc>", new)}
ignore = {"404.html", "ai-services-new.html", "email-signature.html"}
for root, _, files in os.walk("."):
    if root.startswith("./.git") or root.startswith("./scripts"): continue
    for n in files:
        if n.endswith(".html"):
            p = os.path.relpath(os.path.join(root, n), ".")
            if p in listed or p in ignore: continue
            head = open(p, errors="ignore").read(6000)
            if "noindex" in head or p.startswith(("Essetech-email", "linkedin-")): continue
            print("NOT IN SITEMAP:", p)
