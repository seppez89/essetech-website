"""The motion pages: motion graphics and AI video ads, and showing up in ChatGPT.

Used by build-pages.py. The moving parts live in /motion (motion.css, page.js, cast.js);
cast.js is built from scripts/motion by scripts/motion/build.sh.
Same rules as every page here: no made-up numbers, no invented client results.
"""
import re

V = "4"  # bump when anything in /motion changes, it is cached

TRADES = [  # big word, background, the ad idea
    ("YOU", "#8fa9ff", "We make your ads, run them, and work on getting you found on Google and ChatGPT."),
    ("PLUMBERS", "#ffd166", "A drip keeps the whole street awake, right up until you knock on the door."),
    ("CAFES", "#f6cfa0", "A coffee bean is running late for work, so it dives straight into the cup."),
    ("FLORISTS", "#ffb8cb", "One bunch of flowers crosses Adelaide on its own to say sorry."),
    ("BUILDERS", "#ff7a55", "A pile of bricks wakes up, looks around and builds itself a home."),
    ("GYMS", "#c3b1ff", "A couch does everything it can to stop its owner leaving the house."),
    ("DENTISTS", "#96e6d3", "A nervous tooth gets all dressed up for its six month check."),
]
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true">%s</svg>'


def head_extra():
    return f'''    <link rel="stylesheet" href="/motion/motion.css?v={V}">
    <script type="module" src="/motion/page.js?v={V}"></script>
    <noscript><style>.mx-card img,.mx-steps li,.mx-do li,.mx-frame,.mx-msgs li{{opacity:1!important;transform:none!important}}</style></noscript>
'''


MENU = [("/ad-agency-adelaide", "Ad agency"), ("/show-up-in-chatgpt.html", "Show up in ChatGPT"), ("https://www.essetech.com.au/#services", "IT and AI services"), ("/contact.html?service=ai#contactForm", "Contact")]


def agency(page):
    """Swap the IT menu, button and footer line for the ad agency ones."""
    def nav(cls, link, button):
        items = "".join(f'\n                    <a href="{h}" class="{link}">{t}</a>' for h, t in MENU)
        return f'<nav class="{cls}">{items}\n                    <a href="/first-scene" class="{button}">Get a free ad scene</a>\n                </nav>'
    def swap(text, pattern, new):
        text, n = re.subn(pattern, lambda _: new, text, count=1, flags=re.S)
        if n != 1:
            raise SystemExit("agency menu: could not find " + pattern)
        return text
    page = swap(page, r'<nav class="hidden md:flex.*?</nav>', nav("hidden md:flex items-center gap-8", "text-sm font-medium text-white/70 hover:text-white transition-all duration-300", "btn-shimmer inline-flex items-center gap-2 bg-fire-500 text-white px-6 py-2.5 rounded-full text-sm font-semibold"))
    page = swap(page, r'<nav class="flex flex-col gap-6">.*?</nav>', nav("flex flex-col gap-6", "mobile-link text-lg font-medium text-white/90 hover:text-fire-400 transition-colors", "mobile-link btn-shimmer inline-flex items-center justify-center gap-2 bg-fire-500 text-white px-6 py-3 rounded-full text-base font-semibold mt-4"))
    return swap(page, r"Adelaide-based IT support and managed services\..*?</p>", "An Adelaide ad agency that makes ads with AI, runs them on Meta and Google, and helps your business show up in ChatGPT. We look after IT too.</p>")


def arc_hero(h1, button, href):
    words = "\n".join(f'                <li data-bg="{bg}"{" class=on" if i == 0 else ""}>{w}</li>' for i, (w, bg, _) in enumerate(TRADES))
    ideas = "\n".join(f'                    <li{" class=on" if i == 0 else ""}>{t}</li>' for i, (_, _, t) in enumerate(TRADES))
    return f'''
    <section class="mx mx-hero" data-arc aria-label="Characters we could make for your ad">
        <div class="paint"></div>
        <div class="rings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <h1>{h1}</h1>
        <div class="mx-stage"><picture><source media="(max-width:760px)" srcset="/motion/cast-phone.webp?v={V}"><img class="poster" src="/motion/cast-wide.webp?v={V}" alt="A row of 3D sign characters, each dressed for a different trade" fetchpriority="high"></picture></div>
        <ul class="mx-words" aria-hidden="true">
{words}
        </ul>
        <div class="mx-foot">
            <ul class="mx-ideas">
{ideas}
            </ul>
            <a class="mx-btn" href="{href}">{button}</a>
            <div class="mx-ctl" hidden>
                <button type="button" class="prev" aria-label="Previous character">{ARROW % '<path d="M15 5l-7 7 7 7"/>'}</button>
                <button type="button" class="toggle" aria-label="Pause the characters"><svg class="pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><svg class="play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button>
                <button type="button" class="fwd" aria-label="Next character">{ARROW % '<path d="M9 5l7 7-7 7"/>'}</button>
            </div>
        </div>
    </section>
'''


FILM = '''
    <section class="mx mx-film dark">
        <div class="mx-in">
            <div>
                <h2>We made this one about ourselves.</h2>
                <p>It's 25 seconds long. A dull sign gets ignored by everybody, then Essetech gets hold of it. We came up with it, built it in 3D and finished it here with AI.</p>
                <p>Yours would star your business, your colours and the thing you're known for.</p>
            </div>
            <div class="mx-frame"><video src="/first-scene/film.mp4" poster="/first-scene/poster.jpg" muted loop playsinline preload="none" aria-label="Essetech's animated short film. A grey sign that people ignore turns into a bright character everyone watches."></video><button type="button">Play with sound</button></div>
        </div>
    </section>
'''

NAME_IT = '''
    <section class="mx mx-name" data-name>
        <div class="mx-in">
            <div>
                <h2>Put your name on it.</h2>
                <label for="mxname">Your business name</label>
                <input id="mxname" type="text" maxlength="26" autocomplete="off" placeholder="Type it here">
                <span class="lab" id="mxcol">Colour</span>
                <div class="mx-sw mx-cols" role="group" aria-labelledby="mxcol">
                    <button type="button" style="--c:#E84425" data-c="#ee4c26" data-l="#111a33" aria-label="Red" aria-pressed="true"></button>
                    <button type="button" style="--c:#4a78e0" data-c="#4a78e0" data-l="#111a33" aria-label="Blue" aria-pressed="false"></button>
                    <button type="button" style="--c:#22b294" data-c="#22b294" data-l="#0f5a50" aria-label="Green" aria-pressed="false"></button>
                    <button type="button" style="--c:#ec6489" data-c="#ec6489" data-l="#8c2647" aria-label="Pink" aria-pressed="false"></button>
                    <button type="button" style="--c:#7a58dc" data-c="#7a58dc" data-l="#2f2069" aria-label="Purple" aria-pressed="false"></button>
                </div>
                <span class="lab" id="mxhat">Hat</span>
                <div class="mx-sw mx-hats" role="group" aria-labelledby="mxhat">
                    <button type="button" aria-pressed="true">Party</button>
                    <button type="button" aria-pressed="false">Flowers</button>
                    <button type="button" aria-pressed="false">Hard hat</button>
                </div>
                <a class="mx-btn fire" href="/first-scene">Get my first scene free</a>
            </div>
            <div class="stage"></div>
        </div>
    </section>
'''


def cards(h2, lede, items):
    out = "\n".join(f'''                <article class="mx-card{' wide' if len(items) == 5 and i > 2 else ''}" style="--c:{c};--d:{(i % 3) * .1:.1f}s">
                    <h3>{t}</h3>
                    <p>{p}</p>
                    <img src="/motion/{img}.webp?v={V}" width="720" height="600" loading="lazy" alt="">
                </article>''' for i, (t, p, img, c) in enumerate(items))
    return f'''
    <section class="mx mx-sec">
        <div class="mx-in">
            <h2>{h2}</h2>
            <p class="mx-lede">{lede}</p>
            <div class="mx-cards">
{out}
            </div>
        </div>
    </section>
'''


def strip(words):
    row = "".join(f"<span>{w}</span>" for w in words)
    return f'''
    <div class="mx mx-band"><div class="mx-strip" aria-hidden="true"><div>{row}{row}</div></div></div>
'''


def steps(h2, items):
    out = "\n".join(f'                <li style="--d:{i * .12:.2f}s"><b>{i + 1}</b><h3>{t}</h3><p>{p}</p></li>' for i, (t, p) in enumerate(items))
    return f'''
    <section class="mx mx-sec">
        <div class="mx-in">
            <h2>{h2}</h2>
            <ol class="mx-steps">
{out}
            </ol>
        </div>
    </section>
'''


def read(sid, h2, paragraphs, tint=False):
    body = "\n".join(f"                <p>{p}</p>" for p in paragraphs)
    return f'''
    <section id="{sid}" class="mx mx-sec"{' style="background:#eef2fc"' if tint else ''}>
        <div class="mx-in mx-read">
            <h2>{h2}</h2>
            <div>
{body}
            </div>
        </div>
    </section>
'''


def do_list(sid, h2, lede, items):
    out = "\n".join(f"                <li><h3>{t}</h3><p>{p}</p></li>" for t, p in items)
    return f'''
    <section id="{sid}" class="mx mx-sec">
        <div class="mx-in">
            <h2>{h2}</h2>
            <p class="mx-lede">{lede}</p>
            <ol class="mx-do">
{out}
            </ol>
        </div>
    </section>
'''


UPKEEP = '''
    <section id="upkeep" class="mx mx-sec mx-up">
        <div class="mx-in">
            <div>
                <h2>We keep it working after that</h2>
                <p class="mx-lede">Websites go stale. A form stops working, or ChatGPT starts naming someone else, and nobody notices for months. So we set up a helper that keeps an eye on yours.</p>
                <dl>
                    <div><dt>Every morning, it checks your website</dt><dd>Every page, every link and your enquiry form. If something breaks, you know that day.</dd></div>
                    <div><dt>Every week, it asks ChatGPT about you</dt><dd>The questions your customers would ask. You see who got named, and whether it was you.</dd></div>
                    <div><dt>Every week, it writes one improvement</dt><dd>A clearer answer or a missing section. You get to look at it first.</dd></div>
                </dl>
                <p class="mx-yes"><strong>Nothing goes live until you say yes.</strong> We use it on this website too.</p>
            </div>
            <div class="mx-phone" data-upkeep>
                <p class="when">Monday, 8:30 am</p>
                <ul class="mx-msgs">
                    <li style="--d:.1s"><b>Website check</b>Every page and link is working. So is your enquiry form.</li>
                    <li style="--d:.7s"><b>ChatGPT</b>We asked 8 questions your customers would ask. You were named in 3.</li>
                    <li style="--d:1.3s"><b>This week's idea</b>People ask what a new hot water system costs, and your website doesn't say. Here's a section that answers it.
                        <span class="mx-ask" hidden><button type="button" data-say="yes">Yes, put it live</button><button type="button" data-say="no">Not this one</button></span></li>
                </ul>
                <p class="mx-reply" role="status"></p>
                <small>An example we made up, to show the idea.</small>
            </div>
        </div>
    </section>
'''

CHAT_HERO = f'''
    <section class="mx mx-hero mx-chat" data-chat>
        <div class="rings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <h1>How to get your business to show up in ChatGPT</h1>
        <div class="mx-chatbox sent done" aria-hidden="true">
            <div class="q">Who's a good plumber near me?</div>
            <div class="dots"><i></i><i></i><i></i></div>
            <p class="a">For a <em style="font-style:normal">plumber</em> close to you, have a look at <strong>Your Business</strong></p>
            <small>An example we made up, to show the idea.</small>
        </div>
        <div class="mx-stage"><img class="poster" src="/motion/chat.webp?v={V}" alt="Four grey signs and one bright sign character cheering in the middle"></div>
        <div class="go"><a class="mx-btn" href="#how">Show me how</a></div>
    </section>
'''

CONTACT = "/contact.html?service=ai#contactForm"


def pages(pick, where):
    motion = {
        "file": "ad-agency-adelaide.html",
        "crumb": "Ad agency Adelaide",
        "title": "Ad Agency Adelaide: AI Video, Motion & Google Ads | Essetech",
        "description": "Essetech is an Adelaide ad agency. We make AI video ads, run your Meta and Google ads, and work on getting you found on Google and ChatGPT. First scene free.",
        "extra": head_extra(),
        "service": {"name": "Ad agency in Adelaide", "alternateName": ["AI ad agency", "Motion graphics Adelaide", "AI video ads", "Google Ads agency Adelaide"], "type": "Advertising agency",
                    "description": "AI video ads and motion graphics, set-up and running of Meta and Google ads, and search work for Google and ChatGPT, for Adelaide businesses.",
                    "offer": {"description": "The first ad scene, about 10 seconds, is free. Finished ads are priced in writing before work starts."}},
        "contact_url": CONTACT,
        "video": {"name": "First Scene Free: an Essetech short film", "description": "A 25 second 3D short film by Essetech. A grey sign that people ignore turns into a bright character everyone watches.",
                  "thumb": "/first-scene/poster.jpg", "src": "/first-scene/film.mp4", "seconds": 25, "date": "2026-12-27"},
        "body": lambda: "".join([
            arc_hero("The Adelaide ad agency for ads people actually watch", "Get my first scene free", "/first-scene"),
            FILM, NAME_IT,
            cards("What we do", "The idea, the ad, the ad account and the search results, all from the one team.", [
                ("AI video ads", "Short films starring your business, made with AI. Scenes that would cost a fortune to shoot the old way.", "gym", "#c3b1ff"),
                ("We run your ads", "Facebook, Instagram and Google. We set them up, look after them, and tell you in plain words how they're going.", "plumber", "#ffd166"),
                ("Your best work, shown off", "Got a job you're proud of? We turn your photos and videos into ads and pages that make people want the same.", "builder", "#ff7a55"),
                ("Higher on Google", "We work on getting you near the top when people nearby search for what you do.", "you", "#8fa9ff"),
                ("In ChatGPT's answers", "People ask AI who to call now. <a href=\"/show-up-in-chatgpt.html\" style=\"text-decoration:underline\">We work on making it your business</a>.", "cafe", "#f6cfa0"),
                ("Motion graphics", "Your logo, offer and prices, moving. In every size, from Reels to the TV in your shop.", "florist", "#ffb8cb"),
            ]),
            strip(["AI video ads", "Google ads", "Facebook ads", "Instagram ads", "Google rankings", "ChatGPT", "Motion graphics", "Your best work"]),
            steps("How it goes", [
                ("Tell us about it", "Fill in a short form: what you sell, who buys it, and anything you'd love to see move."),
                ("Watch your free scene", "We make about 10 seconds starring your business and send it to you."),
                ("Decide", "If you love it, we give you a written price for the full ad. If you don't, that's the end of it."),
            ]),
            read("upkeep", "We look after your website too", [
                "<strong>Good ads need a website that works, so we set up a helper that checks yours every morning.</strong>",
                "Each week it also asks ChatGPT the questions your customers would, and writes one improvement for your website. You look at it first, and nothing goes live until you say yes. <a href=\"/show-up-in-chatgpt.html#upkeep\" style=\"text-decoration:underline\">See how the upkeep works</a>.",
            ]),
            read("price", "What it costs", [
                "<strong>The first scene is free, and you don't have to buy anything after it.</strong>",
                "A full ad depends on how long it runs, how many scenes it has and how many sizes you need. We work that out with you and give you the price in writing before we start.",
                "Running your ads, the Google and ChatGPT work, and the website upkeep are quoted separately. You pay Facebook or Google directly for the ad space, from your own account.",
            ], tint=True),
        ]),
        "faq_title": 'Our ad agency: <span class="text-fire-500">FAQs</span>',
        "faq_intro": "What people ask us before they fill in the form.",
        "faq": [
            ("Is Essetech an ad agency?", "Yes. We come up with the idea, make the ad, and can run it on Facebook, Instagram and Google. Essetech also does IT and AI work, so the same team can fix the website or enquiry form your ad sends people to."),
            ("How much do video ads and motion graphics cost in Adelaide?", "It depends on the length, the number of scenes and the number of sizes. At Essetech the first scene is free, and you get a written price for the full ad before any work starts."),
            ("Can you get us to the top of Google and ChatGPT?", "That's what we work towards, and nobody can honestly guarantee it. Google and ChatGPT decide what they show. We fix what's holding your website back, build pages that answer what customers search for, and show you where you turn up as we go."),
            ("What exactly is free?", "One ad scene of about 10 seconds, starring your business. You don't have to buy anything."),
            ("Do you use AI to make the ads?", "Yes. AI does a lot of the heavy work. People still come up with the idea, steer it, and check every shot before you see it."),
            ("Can you use our logo, photos and colours?", "Yes. Send us what you have and we'll build the ad around it. The logo you send is the logo we use."),
            ("Can we be in the ad ourselves?", "Yes, if everyone who appears is happy to. Jonathon, who runs Essetech, is in ours."),
            ("Will you run the ads for us too?", "We can. We set up and run Meta ads, which covers Facebook and Instagram, and Google ads. The ad accounts stay in your business's name."),
            ("Do you only work in Adelaide?", where),
        ],
        "cta": ("Your first scene is free", "Tell us about your business and we'll make about 10 seconds of it.", "Get my first scene free"),
        "cta_url": "/first-scene",
        "explore": pick("employees", "ai", "operator", "pricing"),
        "related": [("/show-up-in-chatgpt.html", "How to get your business to show up in ChatGPT"), ("/first-scene", "Get your first ad scene free")],
    }
    chat = {
        "file": "show-up-in-chatgpt.html",
        "crumb": "Show up in ChatGPT",
        "title": "How to Get Your Business to Show Up in ChatGPT | Essetech",
        "description": "Let ChatGPT's search crawler in, answer real customer questions on your website, and get mentioned on sites people trust. Seven steps in plain English.",
        "extra": head_extra(),
        "service": {"name": "Getting your business to show up in ChatGPT", "alternateName": ["AI search optimisation", "Generative engine optimisation", "ChatGPT SEO"], "type": "AI search visibility",
                    "description": "Essetech checks what ChatGPT and Google's AI answers say about a business, fixes what stops its website being read, and writes pages that answer customers' questions.",
                    "offer": {"description": "Priced in writing before work starts."}},
        "contact_url": CONTACT,
        "body": lambda: "".join([
            CHAT_HERO,
            read("quick-answer", "The short answer", [
                "<strong>Let ChatGPT read your website, answer the questions your customers ask in plain words, and get your business mentioned on other sites people trust.</strong>",
                "Any public website can turn up in ChatGPT's search. OpenAI says to <a href=\"https://developers.openai.com/api/docs/bots\" rel=\"noopener\">let its search crawler, called OAI-SearchBot, into your site</a>. Sites that block it aren't shown in ChatGPT's search answers.",
                "Nobody can promise you a spot. ChatGPT picks what it shows, and the same question can bring up different businesses on different days. You can make yours much easier to find and to trust.",
            ]),
            do_list("how", "Seven things to do", "You can do most of these yourself. Start at the top, because the later ones don't help if the first one is broken.", [
                ("Check you're not blocking it", "Type your web address followed by /robots.txt. If you see OAI-SearchBot with \"Disallow: /\" under it, ChatGPT's search is being turned away. After you fix it, OpenAI says to allow about 24 hours."),
                ("Ask it about yourself", "Open ChatGPT and ask \"What does [your business] in [your suburb] do?\" Then ask the way a customer would: \"Who fixes hot water systems in Norwood?\" Write down who it names and which websites it links to."),
                ("Give each question its own page", "Pick the questions people ask you on the phone. Put one on each page, with the answer in the first two sentences. The page you're reading is built that way."),
                ("Say the useful things out loud", "Your prices or price range, the suburbs you cover, how long a job takes, and who does the work. A page that says \"quality service at competitive prices\" gives ChatGPT nothing to repeat."),
                ("Make your details match", "Your name, address, phone number and hours should be the same on your website, your Google Business Profile, Facebook and every directory you're in."),
                ("Get mentioned somewhere else", "Reviews, your industry association, suppliers, local news and sponsorships all count as somebody else backing you up. Ask happy customers for a review and say what the job was."),
                ("Look at who's visiting", "Links from ChatGPT carry a tag that says <strong>utm_source=chatgpt.com</strong>. Search for that in your website's visitor reports to see who came from it and which page they landed on."),
            ]),
            read("google", "What about Google's AI answers?", [
                "The same work helps there. Google says the <a href=\"https://developers.google.com/search/docs/appearance/ai-features\" rel=\"noopener\">normal search basics still apply to its AI answers</a>, and that there's no special file or code you need to add.",
                "So if someone wants to sell you a secret AI file, ask them to show you where Google or OpenAI says it's needed.",
            ], tint=True),
            cards("What we can do for you", "If you'd rather hand it over, this is the work.", [
                ("Check", "We ask the questions your customers would, and show you who gets named and why.", "you", "#8fa9ff"),
                ("Fix", "We sort out anything stopping your site from being read, and make your details match.", "plumber", "#ffd166"),
                ("Write", "We build the pages that answer your customers' questions, using your real prices and jobs.", "cafe", "#f6cfa0"),
            ]),
            UPKEEP,
            read("price", "What it costs", [
                "It depends on how many pages you need and what shape your website is in. Upkeep is priced separately. We have a look first, then give you a written price before we start.",
                "Need a new website anyway? Those are from $1,990 + GST, and care plans are from $99 a month + GST. <a href=\"/pricing-adelaide.html\">See all our prices</a>.",
            ], tint=True),
        ]),
        "faq_title": 'Showing up in ChatGPT: <span class="text-fire-500">FAQs</span>',
        "faq_intro": "Straight answers to what people ask us.",
        "faq": [
            ("Can you guarantee my business will show up in ChatGPT?", "No, and nobody can. ChatGPT decides what it shows and the answers change. What we can do is remove whatever is stopping it from reading your site, and give it clear pages to use."),
            ("How long does it take?", "If your site was blocking ChatGPT's search crawler, OpenAI says a change to robots.txt takes about 24 hours to be picked up. New pages and mentions on other sites take longer, and there's no set time."),
            ("Do you keep working on it after it's set up?", "Yes, if you'd like us to. Our upkeep checks your website every morning, asks ChatGPT your customers' questions every week, and writes one improvement a week for you to look at. Nothing goes live until you say yes."),
            ("Can I pay ChatGPT to recommend me?", "You can't buy a spot inside the answer itself. OpenAI says ads are kept separate from the answers."),
            ("Is it different from normal SEO?", "Mostly it's the same work: a site that can be read, clear pages and a good name elsewhere. The difference is that people ask AI whole questions, so pages that answer whole questions do better than pages stuffed with keywords."),
            ("Can I be in ChatGPT's search without letting it train on my website?", "Yes. OpenAI uses two separate crawlers. OAI-SearchBot is for search and GPTBot is for training. You can allow the first and block the second."),
            ("Do you only work in Adelaide?", where),
        ],
        "cta": ("Want us to check yours?", "Send us your website and we'll have a look at what AI says about your business.", "Ask us to check"),
        "explore": pick("ai", "employees", "enablement", "pricing"),
        "related": [("/ad-agency-adelaide", "Our Adelaide ad agency"), ("/aeo-chatgpt-visibility-adelaide", "Google SEO and ChatGPT visibility in Adelaide"), ("/web-design-adelaide.html", "Web design in Adelaide, from $1,990")],
    }
    return [motion, chat]
