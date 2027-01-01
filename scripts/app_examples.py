"""The six moving example screens, shared by /app-development/ and the apps section on the homepage.
Styles live in /app-development/examples.css. Every screen is made up, and the pages say so."""

TICK = '<svg viewBox="0 0 12 12"><path d="M2.5 6.5 5 9l4.5-5.5"/></svg>'


def _rows(items):
    return "".join(f'<div class="xr" style="--i:{i}"><span>{t}</span><i class="xk">{TICK}</i></div>' for i, t in enumerate(items))


def _shelf():
    cols = ["#e0531f", "#1f5bd8", "#f2b705", "#14884a", "#8fa3c8"]
    out, n = "", 0
    for r, widths in enumerate([(30, 24, 34), (22, 38, 26), (34, 22, 30)]):
        boxes = ""
        for w in widths:
            boxes += f'<u style="--w:{w}%;--c:{cols[(n * 2 + r) % 5]};--i:{n}"></u>'
            n += 1
        out += f'<div class="xsh">{boxes}</div>'
    return out


SCREENS = {
    "site": ("#111a33", "#e0531f", f"""<div class="xh"><small>Lot 14, Prospect</small><b>Pre-start check</b></div><div class="xb">{_rows(["Scaffold checked", "Leads tagged", "First aid kit on site", "Everyone signed in"])}<div class="xsw"><span class="a">No signal. Saved on this phone</span><span class="b">Sent to the office</span></div></div>"""),
    "stock": ("#ffc93c", "#111a33", f"""<div class="xcam"><div class="xn"><b></b><small>boxes counted</small></div>{_shelf()}<div class="xline"></div></div>"""),
    "training": ("#bfe6cf", "#14884a", f"""<div class="xh"><small>Lesson 3 of 5</small><b>Ladder safety</b><div class="xbar"><i></i></div></div><div class="xb"><p class="xq">How far out does the base sit?</p><div class="xo">1 out for every 2 up</div><div class="xo ok">1 out for every 4 up<i class="xk">{TICK}</i></div><div class="xo">1 out for every 10 up</div><div class="xdone">Signed off. The office has the record.</div></div>"""),
    "orders": ("#e0531f", "#3a1d12", f"""<div class="xh"><small>Morning, Sam</small><b>The usual?</b></div><div class="xb"><div class="xcard"><div><b>Flat white, large</b><small>Ham and cheese toastie</small></div><b>$16.50</b></div><div class="xbtn">Order again</div><div class="xpts"><span>8 of 10 points</span><div>{"".join(f'<i style="--i:{i}"></i>' for i in range(10))}</div></div></div><div class="xpop"><b>Ready in 6 minutes</b><small>We'll buzz you when it's on the counter.</small></div>"""),
    "portal": ("#c3dcff", "#1f5bd8", """<div class="xh"><small>Level 3 fit-out</small><b>To approve</b></div><div class="xb"><div class="xdoc"><b>Variation 7</b><p></p><p></p><p style="width:62%"></p><svg viewBox="0 0 150 44"><path pathLength="1" d="M6 30c10-22 20-26 20-10S12 40 22 30 44 8 48 14s-10 22 0 18 12-16 18-14-4 16 6 12 10-14 18-12 0 14 10 10 20-8 42-6"/></svg></div><div class="xok">Approved. The builder can see it.</div></div>"""),
    "quote": ("#f0e2cd", "#7a3415", f"""<div class="xh"><small>New quote</small><b>Air con, two storeys</b></div><div class="xb">{"".join(f'<div class="xr p" style="--i:{i}"><span>{a}</span><b>{b}</b></div>' for i, (a, b) in enumerate([("Split system", "$2,150"), ("Install", "$1,840"), ("Switchboard", "$870")]))}<div class="xtot"><span>Total</span><b></b></div><div class="xbtn">Send the quote</div></div>"""),
}


def example(key, title, text, h="h3", cls="up"):
    tile, colour, screen = SCREENS[key]
    return f'<li class="xa {cls}"><div class="xt" style="--t:{tile};--x:{colour}" aria-hidden="true"><div class="xp"><div class="xs"><div class="xsb"><span>9:41</span><em></em><span>5G</span></div>{screen}</div></div></div><{h}>{title}</{h}><p>{text}</p></li>'


def examples(items, h="h3", cls="up", label="Example apps"):
    """items: (key, title, text)"""
    return f'<ul class="xas" tabindex="0" aria-label="{label}">' + "".join(example(*i, h=h, cls=cls) for i in items) + "</ul>"
