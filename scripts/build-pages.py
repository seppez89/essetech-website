#!/usr/bin/env python3
"""Build the "one page per question" service pages.

Each page here answers one thing people ask a search engine or an AI
assistant ("who can set up Microsoft Copilot in Adelaide?"), with the scope,
price, timeframe and prerequisites stated plainly. The header, footer, styles
and scripts are copied from fractional-it-manager-adelaide.html so these pages
always match the rest of the site.

Order to run things in (from the repo root):

    python3 scripts/build-pages.py        # writes the pages
    python3 scripts/key-facts.py          # adds the key-facts panel
    python3 scripts/footer-links.py       # keeps the footer the same everywhere
    python3 scripts/schema-identity.py    # fills in the business details
    npx tailwindcss@3.4.17 -c tailwind.config.js -i tailwind-input.css -o tailwind.css --minify

Prices must match pricing-adelaide.html. Don't add a claim here that isn't
already true and published.
"""
import html
import json
import re
import sys
from pathlib import Path

BASE = "https://www.essetech.com.au"
SHELL = "fractional-it-manager-adelaide.html"
ARROW = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>'
PHONE = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>'
TICK = '<svg class="w-5 h-5 text-fire-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>'
LINK = 'class="font-semibold text-fire-600 underline hover:text-fire-700"'
PROG = '<a href="https://business.sa.gov.au/programs/ai-capability-pilot-program" rel="noopener" class="font-semibold text-fire-600 underline">AI Capability Pilot Program page</a>'
WHERE = "No. We work in person across the Adelaide metro area from our base in Brooklyn Park, and remotely with businesses anywhere in Australia."


# ---------------------------------------------------------------- sections

def hero(badge, h1, lead, cta):
    leads = lead if isinstance(lead, (list, tuple)) else [lead]
    lead_html = "\n".join(
        f'                <p class="{"mt-7" if i == 0 else "mt-6"} text-lg sm:text-xl text-white/70 leading-relaxed max-w-2xl">{p}</p>'
        for i, p in enumerate(leads)
    )
    return f'''
    <!-- HERO -->
    <section class="hero-mesh bg-navy-900 pt-32 pb-20 md:pt-40 md:pb-28 relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 opacity-40"></div>
        <div class="absolute top-1/3 left-0 w-96 h-96 bg-navy-500/15 rounded-full blur-3xl"></div>
        <div class="absolute bottom-0 right-0 w-80 h-80 bg-fire-500/10 rounded-full blur-3xl"></div>
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
        <div class="orb orb-3"></div>
        <div class="orb orb-4"></div>
        <div class="orb orb-5"></div>
        <div class="particles" id="particles"></div>
        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="max-w-3xl">
                <div class="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-5 py-2 mb-8">
                    <span class="w-2 h-2 bg-fire-400 rounded-full animate-pulse"></span>
                    <span class="text-sm text-white/80 font-medium">{badge}</span>
                </div>
                <h1 class="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.05] tracking-tight">{h1}</h1>
{lead_html}
                <div class="mt-10 flex flex-col sm:flex-row gap-4">
                    <a href="https://www.essetech.com.au/#contact" class="btn-shimmer inline-flex items-center justify-center gap-2 bg-fire-500 text-white px-8 py-4 rounded-full text-base font-bold">{cta} {ARROW}</a>
                    <a href="tel:0404311791" class="inline-flex items-center justify-center gap-2 border border-white/20 text-white px-8 py-4 rounded-full text-base font-semibold hover:bg-white/5 transition-all duration-300">{PHONE} 0404 311 791</a>
                </div>
            </div>
        </div>
    </section>
'''


def split(sid, h2, paragraphs, box_title, items, tint=False):
    paras = "\n".join(
        f'                    <p class="mt-{6 if i == 0 else 4} text-gray-600 leading-relaxed{" text-lg" if i == 0 else ""}">{p}</p>'
        for i, p in enumerate(paragraphs))
    lis = "\n".join(
        f'                            <li class="flex items-start gap-3">{TICK}<span class="text-gray-700 leading-relaxed">{item}</span></li>'
        for item in items)
    return f'''
    <section id="{sid}" class="py-20 md:py-28{" bg-navy-50" if tint else ""}">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid lg:grid-cols-2 gap-16 items-center">
                <div class="reveal">
                    <h2 class="text-3xl md:text-4xl font-bold text-navy-900 leading-tight">{h2}</h2>
{paras}
                </div>
                <div class="reveal">
                    <div class="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                        <h3 class="font-bold text-navy-900 text-lg">{box_title}</h3>
                        <ul class="mt-5 space-y-4">
{lis}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </section>
'''


def cards(sid, h2, intro, items, tint=False, cols=3):
    grid = {2: "md:grid-cols-2", 3: "md:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 xl:grid-cols-4"}[cols]
    body = "\n".join(
        f'''                <div class="service-card bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <h3 class="font-bold text-navy-900 text-lg">{title}</h3>
                    <p class="mt-3 text-gray-600 leading-relaxed">{text}</p>
                </div>''' for title, text in items)
    return f'''
    <section id="{sid}" class="py-20 md:py-28{" bg-navy-50" if tint else ""}">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{h2}</h2>
                <p class="mt-4 text-gray-600 leading-relaxed">{intro}</p>
            </div>
            <div class="grid {grid} gap-6 reveal">
{body}
            </div>
        </div>
    </section>
'''


def steps(sid, h2, intro, items, tint=False):
    body = "\n".join(
        f'''                <li class="flex items-start gap-5 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
                    <span class="flex-shrink-0 w-10 h-10 rounded-full bg-fire-500 text-white font-bold flex items-center justify-center">{n}</span>
                    <div>
                        <h3 class="font-bold text-navy-900 text-lg">{title}</h3>
                        <p class="mt-2 text-gray-600 leading-relaxed">{text}</p>
                    </div>
                </li>''' for n, (title, text) in enumerate(items, 1))
    return f'''
    <section id="{sid}" class="py-20 md:py-28{" bg-navy-50" if tint else ""}">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{h2}</h2>
                <p class="mt-4 text-gray-600 leading-relaxed">{intro}</p>
            </div>
            <ol class="space-y-4 reveal">
{body}
            </ol>
        </div>
    </section>
'''


def prices(sid, h2, intro, items, note, tint=False):
    body = "\n".join(
        f'''                <div class="service-card bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <h3 class="font-bold text-navy-900 text-lg">{title}</h3>
                    <p class="text-gray-500 text-sm mt-1">{sub}</p>
                    <div class="mt-5 text-4xl font-black text-navy-900">{price}</div>
                    <p class="text-gray-500 text-sm mt-1">{unit}</p>
                </div>''' for title, sub, price, unit in items)
    return f'''
    <section id="{sid}" class="py-20 md:py-28{" bg-navy-50" if tint else ""}">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{h2}</h2>
                <p class="mt-4 text-gray-600">{intro}</p>
            </div>
            <div class="grid md:grid-cols-3 gap-6 reveal">
{body}
            </div>
            <p class="mt-8 max-w-3xl mx-auto text-center text-gray-600 leading-relaxed reveal">{note}</p>
        </div>
    </section>
'''


def table(sid, h2, intro, headers, rows, note="", tint=False):
    head = "".join(f'<th scope="col" class="px-5 py-4 text-left text-sm font-bold text-navy-900">{h}</th>' for h in headers)
    body = "\n".join(
        '                        <tr class="border-t border-gray-100">'
        + "".join(
            (f'<th scope="row" class="px-5 py-4 text-left text-sm font-semibold text-navy-900">{cell}</th>' if i == 0
             else f'<td class="px-5 py-4 text-sm text-gray-600 leading-relaxed">{cell}</td>')
            for i, cell in enumerate(row))
        + "</tr>" for row in rows)
    after = f'\n            <p class="mt-8 text-center text-gray-600 leading-relaxed reveal">{note}</p>' if note else ""
    return f'''
    <section id="{sid}" class="py-20 md:py-28{" bg-navy-50" if tint else " border-t border-gray-100"}">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-12 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{h2}</h2>
                <p class="mt-4 text-gray-600 leading-relaxed">{intro}</p>
            </div>
            <div class="table-wrap bg-white rounded-2xl shadow-sm border border-gray-100 reveal">
                <table class="compare-table w-full">
                    <thead><tr class="bg-navy-50">{head}</tr></thead>
                    <tbody>
{body}
                    </tbody>
                </table>
            </div>{after}
        </div>
    </section>
'''


def faq(h2, intro, items):
    body = "\n".join(
        f'''                <div class="faq-item bg-white rounded-2xl p-6">
                    <button class="faq-toggle flex items-center justify-between w-full text-left">
                        <span class="font-semibold text-navy-900 pr-4">{q}</span>
                        <span class="faq-icon flex-shrink-0 w-8 h-8 bg-navy-50 rounded-full flex items-center justify-center text-navy-500 font-bold text-xl leading-none">+</span>
                    </button>
                    <div class="faq-answer text-gray-600 text-sm leading-relaxed">
                        {a if '<a ' in a else html.escape(a, quote=False)}
                    </div>
                </div>''' for q, a in items)
    return f'''
    <!-- FAQ -->
    <section id="faq" class="py-20 md:py-28 bg-navy-50">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{h2}</h2>
                <p class="mt-4 text-gray-600">{intro}</p>
            </div>
            <div class="space-y-4 reveal">
{body}
            </div>
        </div>
    </section>
'''


def cta(h2, text, button):
    return f'''
    <!-- CTA -->
    <section id="contact" class="py-20 md:py-28 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-800 relative overflow-hidden">
        <div class="absolute top-0 right-0 w-96 h-96 bg-fire-500/10 rounded-full blur-3xl"></div>
        <div class="absolute bottom-0 left-0 w-80 h-80 bg-navy-500/10 rounded-full blur-3xl"></div>
        <div class="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 class="text-3xl md:text-4xl font-bold text-white">{h2}</h2>
            <p class="mt-6 text-lg text-white/70 leading-relaxed">{text}</p>
            <p class="mt-4 text-white/70 leading-relaxed">Call <a href="tel:0404311791" class="font-semibold text-white hover:text-fire-400">0404 311 791</a> or email <a href="mailto:support@essetech.com.au" class="font-semibold text-white hover:text-fire-400">support@essetech.com.au</a>.</p>
            <div class="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                <a href="https://www.essetech.com.au/#contact" class="btn-shimmer inline-flex items-center justify-center gap-2 bg-fire-500 text-white px-8 py-4 rounded-full text-base font-bold">{button} {ARROW}</a>
                <a href="tel:0404311791" class="inline-flex items-center justify-center gap-2 border border-white/20 text-white px-8 py-4 rounded-full text-base font-semibold hover:bg-white/5 transition-all duration-300">Call 0404 311 791</a>
            </div>
        </div>
    </section>
'''


def explore(items):
    body = "\n".join(
        f'''                <a href="{href}" class="bg-white rounded-xl p-5 text-center border border-gray-100 hover:border-navy-200 hover:shadow-md transition-all duration-300">
                    <div class="font-semibold text-navy-900 text-sm">{title}</div>
                    <div class="text-xs text-gray-500 mt-1">{sub}</div>
                </a>''' for href, title, sub in items)
    return f'''
    <section class="py-16 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-2xl font-bold text-navy-900 text-center mb-10">Related services</h2>
            <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
{body}
            </div>
        </div>
    </section>
'''


def related(items):
    body = "\n".join(f'                <li><a href="{href}" class="font-semibold text-fire-600 hover:underline">{text}</a></li>' for href, text in items)
    return f'''
    <section class="py-10 bg-white" aria-labelledby="related-reading">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="related-reading" class="text-lg font-bold text-navy-900">Related reading</h2>
            <ul class="mt-4 space-y-2 text-sm">
{body}
            </ul>
        </div>
    </section>
'''



def ai_fit_check():
    return Path("scripts/ai-fit-check.inc").read_text(encoding="utf-8")


def prose(sid, h2, paragraphs, tint=False):
    paras = "\n".join(
        f'                <p class="mt-{"6" if i == 0 else "4"} text-gray-600 leading-relaxed">{p}</p>'
        for i, p in enumerate(paragraphs)
    )
    bg = " bg-navy-50" if tint else ""
    return f'''
    <section id="{sid}" class="py-20 md:py-28{bg}">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{h2}</h2>
{paras}
            </div>
        </div>
    </section>
'''


# ------------------------------------------------------------------- pages

SERVICES = {
    "copilot": ("/microsoft-copilot-consultant-adelaide.html", "Microsoft Copilot Setup", "Licences, permissions and training"),
    "ai": ("/ai-consultant-adelaide.html", "AI Consultant", "Find, build and run the right AI"),
    "e8": ("/essential-eight-adelaide.html", "Essential Eight", "The eight controls, put in place"),
    "m365": ("/microsoft-365-support-adelaide.html", "Microsoft 365 Support", "Email, Teams and SharePoint"),
    "consulting": ("/it-consulting-adelaide.html", "IT Consulting", "Reviews, planning and advice"),
    "enablement": ("/secure-ai-enablement-adelaide.html", "Secure AI Enablement", "Copilot and Claude, rolled out safely"),
    "growth": ("/ai-growth-system-adelaide.html", "AI Growth System", "AI call answering and follow-up"),
    "managed": ("/adelaide-managed-it-services.html", "Managed IT", "From $99 per user per month"),
    "support": ("/adelaide-it-support.html", "IT Support", "$150 an hour, no contract"),
    "cyber": ("/cybersecurity-adelaide.html", "Cybersecurity", "Protect your business"),
    "cloud": ("/cloud-solutions-adelaide.html", "Cloud Solutions", "Microsoft 365 and Azure migrations"),
    "fractional": ("/fractional-it-manager-adelaide.html", "Fractional IT Manager", "Part-time IT leadership"),
    "pricing": ("/pricing-adelaide.html", "Pricing", "Every price, published"),
}


def pick(*keys):
    return [SERVICES[k] for k in keys]


PAGES = []

# ---- Microsoft Copilot -----------------------------------------------------
PAGES.append({
    "file": "microsoft-copilot-consultant-adelaide.html",
    "crumb": "Microsoft Copilot Setup Adelaide",
    "title": "Microsoft Copilot for Business Adelaide | From $2,500 | Essetech",
    "description": "Microsoft Copilot for business in Adelaide, set up safely: licences, a file permissions clean-up, an AI use policy and staff training. From $2,500 + GST.",
    "service": {
        "name": "Microsoft Copilot Setup and Training Adelaide",
        "type": ["Microsoft Copilot deployment", "AI training"],
        "description": "Microsoft Copilot (formerly Microsoft 365 Copilot) set up for Adelaide businesses: licence and readiness check, file permissions clean-up, AI use policy and staff training. A typical rollout takes 4 to 6 weeks.",
        "offer": {"minPrice": 2500, "description": "Copilot rollout from $2,500 + GST. AI use policy and staff training from $1,100 + GST. Microsoft licences are billed separately."},
    },
    "body": lambda: "".join([
        hero("Microsoft AI Cloud Partner",
             'Microsoft Copilot setup and training in <span class="gradient-text">Adelaide</span>',
             "Essetech sets up Microsoft Copilot, formerly Microsoft 365 Copilot, for Adelaide businesses. We check your licences, tidy up who can see which files, write your AI use policy and train your staff on their own work.",
             "Book a Free AI Readiness Briefing"),
        split("prerequisites", 'What you need before Copilot <span class="text-fire-500">works</span>',
              ["Copilot sits on top of Microsoft 365. It reads the emails, files, chats and meetings each person can already open, then answers questions and drafts work from them. So the basics have to be in place first.",
               f'Microsoft publishes the full list in its <a href="https://learn.microsoft.com/en-us/copilot/microsoft-365/microsoft-365-copilot-requirements" rel="noopener" {LINK}>Copilot requirements</a>. For most businesses it comes down to the six things listed here, and we check each one before you pay for a licence.'],
              "You'll need:",
              ["An eligible Microsoft 365 plan for each person who will use Copilot.",
               "A Microsoft Copilot licence for each of those people.",
               "Work accounts in Microsoft Entra ID. We also turn on multi-factor authentication.",
               "Mailboxes in Exchange Online, so Copilot can work with email and calendars.",
               "Files stored in OneDrive and SharePoint, because Copilot can only use documents it can reach.",
               "Current versions of the Microsoft 365 apps."]),
        cards("why-setup-matters", 'Why Copilot needs a proper <span class="text-fire-500">setup</span>',
              "Copilot follows the file permissions you already have. That protects you, and it is also where the risk sits.",
              [("It shows people what they can already open", "If an old SharePoint site is shared with everyone in the company, Copilot can use it to answer anyone's question. Payroll and HR folders are the usual surprises. We find that sharing and fix it first."),
               ("Your staff are probably using AI already", "Without rules, people paste client details into free public tools. A written AI use policy tells your team what they can put into AI and what they can't."),
               ("Unused licences are wasted money", "Copilot licences often get bought and then sit idle because nobody showed staff what to use them for. Training on real tasks is what gets it used.")],
              tint=True),
        steps("how-it-runs", 'How a Copilot rollout <span class="text-fire-500">runs</span>',
              "A typical rollout takes 4 to 6 weeks and runs in this order.",
              [("Readiness check", "We review your Microsoft 365 plan, licences, sign-in security and how files are shared. You get a short written summary of what needs fixing."),
               ("Fix the sharing", "We close off overshared sites and folders and set sensible sharing defaults, so Copilot only brings up what each person should see."),
               ("Pilot group", "A small group gets Copilot first. We write your AI use policy with them and learn which tasks it helps with most."),
               ("Training", "Role-by-role sessions using your own documents and tasks. Staff leave knowing what to use Copilot for and what the rules are."),
               ("Wider rollout and review", "The rest of the team is switched on. We check how it is being used, answer questions and adjust the setup.")]),
        prices("pricing", 'Copilot setup <span class="text-fire-500">pricing</span>',
               "Starting prices for a simple setup. We confirm the final price once we've scoped the work with you. All prices exclude GST.",
               [("Copilot rollout", "Readiness check, permissions and rollout", "From $2,500", "+ GST, over 4 to 6 weeks"),
                ("AI use policy and training", "A written policy and staff sessions", "From $1,100", "+ GST"),
                ("AI readiness briefing", "Where every engagement starts", "Free", "30 minutes")],
               'Microsoft bills Copilot licences per user, separately from these prices. We include the current licence cost in your quote. See our full <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">IT and AI pricing for Adelaide</a>.',
               tint=True),
        table("copilot-or-claude", 'Copilot, Claude or <span class="text-fire-500">both?</span>',
              "We set up both. The right one depends on where your work lives.",
              ["", "Microsoft Copilot", "Claude"],
              [["Best when", "Your team works in Outlook, Teams, Word, Excel and SharePoint all day.", "You work with long documents, research, writing or analysis, or you don't run Microsoft 365."],
               ["Works with", "Your Microsoft 365 emails, files, chats and meetings.", "Files you give it, plus the apps you connect to it."],
               ["Typical first jobs", "Meeting summaries, email drafts, finding documents and first drafts of reports.", "Reviewing contracts and tenders, summarising long reports and drafting proposals."],
               ["We handle", "Licences, permissions, policy and training.", "Accounts, access rules, policy and training."]],
              'Many businesses end up using both. <a href="/secure-ai-enablement-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Secure AI Enablement</a> is the full program.'),
    ]),
    "faq_title": 'Microsoft Copilot in Adelaide: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Common questions about setting up Microsoft Copilot in a small or medium business.",
    "faq": [
        ("How much does Microsoft Copilot setup cost in Adelaide?", "Essetech's Copilot rollout starts from $2,500 + GST, and an AI use policy with staff training starts from $1,100 + GST. We confirm the price after a free 30-minute AI readiness briefing, because it depends on your team size and how your files are shared now. Microsoft bills the Copilot licences separately, per user."),
        ("How long does a Copilot rollout take?", "A typical rollout takes 4 to 6 weeks: a readiness check, a file permissions clean-up, a pilot group, staff training and then the wider rollout."),
        ("What do we need before we can use Copilot?", "Each user needs an eligible Microsoft 365 plan, a Microsoft Copilot licence and a work account in Microsoft Entra ID. Email needs to be in Exchange Online and files in OneDrive or SharePoint. We check all of this in the readiness check."),
        ("Is our data safe with Microsoft Copilot?", "Copilot only uses content the person asking already has permission to open, and Microsoft states that prompts, responses and data accessed through Microsoft Graph aren't used to train its foundation models. The usual risk is old files shared too widely, which is why we fix sharing before switching Copilot on."),
        ("We bought Copilot licences and nobody uses them. Can you help?", "Yes. That usually means staff were never shown what to use it for. We run role-by-role training on your own documents and tasks, and set clear rules so people know what is safe."),
        ("Is Microsoft Copilot the same as Microsoft 365 Copilot?", "Yes. Microsoft has renamed Microsoft 365 Copilot to Microsoft Copilot. It is the paid, licensed version that works with your Microsoft 365 emails, files, chats and meetings."),
        ("Do you only set up Copilot in Adelaide?", WHERE),
    ],
    "cta": ("Find out if you're ready for Copilot", "Start with a free 30-minute AI readiness briefing. We'll look at your Microsoft 365 setup and tell you what needs to happen before Copilot is switched on.", "Book a Free AI Readiness Briefing"),
    "explore": pick("enablement", "ai", "m365", "cyber", "managed", "pricing"),
    "related": [("/blog/ai-for-accounting-firms.html", "AI for accounting firms: an example AI command centre"),
                ("/secure-ai-copilot-rollout-australia.html", "Secure Copilot and AI rollout across Australia"),
                ("/essential-eight-adelaide.html", "Essential Eight help in Adelaide"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})

# ---- AI consultant ---------------------------------------------------------
PAGES.append({
    "file": "ai-consultant-adelaide.html",
    "crumb": "AI Automation Consultant Adelaide",
    "title": "AI Consultant Adelaide | AI Automation for Businesses | Essetech",
    "description": "AI automation consultant for Adelaide businesses. We find the work worth automating, set it up securely and train your staff. From $750 + GST.",
    "service": {
        "name": "AI Automation Consultant Adelaide",
        "alternateName": ["AI Consultant Adelaide", "AI Automation Adelaide", "AI Automation Consultant Adelaide"],
        "type": ["AI consulting", "AI automation", "AI readiness audit", "AI automation consultant", "AI agents"],
        "description": "AI automation consultant for Adelaide businesses: an AI readiness audit, secure Microsoft Copilot or Claude rollouts, custom AI agents, AI call answering and enquiry follow-up, an AI use policy and staff training.",
        "areaServed": [{"@type": "City", "name": "Adelaide"}, {"@type": "State", "name": "South Australia"}, {"@type": "Country", "name": "Australia"}],
        "offer": {"minPrice": 750, "description": "Starting prices: 60-second enquiry replies from $750 + GST, AI call answering setup from $990 + GST, AI use policy and training from $1,100 + GST, Copilot or Claude rollout from $2,500 + GST."},
    },
    "body": lambda: "".join([
        hero("Based in Brooklyn Park, Adelaide",
             'AI automation consultant for <span class="gradient-text">Adelaide businesses</span>',
             ["Essetech is an AI automation consultant for Adelaide businesses. We're based in Brooklyn Park, South Australia, and run by founder Jonathon Battifuoco. We work out where AI will save your team time or win you customers, set it up securely, and train your staff to use it. We are an IT and cybersecurity business first, and we publish our prices.",
              "The work usually falls into two programs. Secure AI Enablement is a Microsoft Copilot or Claude rollout, with access rules, a written policy and training. The AI Growth System is a set of AI agents for missed calls, 60-second enquiry replies and old-lead follow-up."],
             "Book a Free AI Readiness Briefing"),
        cards("which-problem", 'Two different problems. Two different <span class="text-fire-500">programs.</span>',
              "Most businesses come to us with one of these. They are separate programs, and neither is a step up from the other.",
              [("You're losing time", 'Your staff spend their days in documents, email and spreadsheets, and some already paste company information into free AI tools. We roll out Microsoft Copilot or Claude properly, with access rules, a written policy and training. This is <a href="/secure-ai-enablement-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Secure AI Enablement</a>.'),
               ("You're losing customers", 'Calls go unanswered, enquiries wait hours for a reply and old leads are never followed up. We set up AI agents that answer the phone, reply to new enquiries within 60 seconds and work through your old leads. This is the <a href="/ai-growth-system-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI Growth System</a>.')],
              cols=2),
        ai_fit_check(),
        prose("remote-australia", 'AI consulting <span class="text-fire-500">across Australia</span>',
              ['Based outside Adelaide, or have teams in several states? We scope, build and train remotely. See <a href="/ai-automation-consultant-australia.html" class="font-semibold text-fire-600 underline">AI automation consulting across Australia</a> and <a href="/secure-ai-copilot-rollout-australia.html" class="font-semibold text-fire-600 underline">remote Copilot and Claude rollouts</a>.']),
        prose("construction", 'AI for <span class="text-fire-500">construction teams</span>',
              ['For builders, fit-out firms and specialist contractors, start with tender and scope review, then RFI and variation tracking. Our <a href="/ai-for-construction-adelaide.html" class="font-semibold text-fire-600 underline">construction AI service in Adelaide</a> starts with a process map, followed by a scoped pilot and monthly care.']),
        prose("sa-pilot", 'Waiting on the SA AI Capability <span class="text-fire-500">Pilot?</span>',
              ['The SA Government\'s AI Capability Pilot Program for small and family businesses has a full intake and a waitlist. If you\'d rather not wait, here is <a href="/ai-capability-pilot-alternative-sa.html" class="font-semibold text-fire-600 underline">how Adelaide businesses can start AI now</a>, and the other SA AI support options worth checking.']),
        prose("custom-ai-agents", 'Custom AI agents, and the tools we <span class="text-fire-500">use</span>',
              ['Most projects use <a href="/microsoft-copilot-consultant-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Microsoft Copilot</a>, Anthropic\'s Claude or Google Gemini, chosen to fit the Microsoft 365 and other systems you already run. Where a job needs it, we build custom AI agents and automations on top.',
               'If you need AI agents for missed calls, 60-second enquiry replies and old-lead follow-up, that is the <a href="/ai-growth-system-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI Growth System</a>.']),
        steps("what-we-do", 'What we do as your AI automation <span class="text-fire-500">consultant</span>',
              "The same five steps apply whether you have six staff or sixty.",
              [("Find the work worth automating", "We look at how your team spends its week and pick the jobs where AI will save the most time or win the most work. In the AI Action Plan, our <a href=\"/ai-strategy-roadmap-adelaide.html\" class=\"font-semibold text-fire-500 hover:text-fire-600\">AI strategy and roadmap</a>, you get the five jobs AI should take on first, each costed in hours and dollars."),
               ("Make it safe", "Business accounts, access rules and a written AI use policy, so client and company data stays where it should."),
               ("Build and roll out", "We set up the tools, connect them to the systems you already use and test them with a small group first."),
               ("Train your staff", "Practical sessions on real tasks, using your own documents."),
               ("Keep it running", "Our ongoing AI services are month to month with no lock-in. We keep the setup current and help staff as questions come up.")],
              tint=True),
        cards("examples", 'Where AI is <span class="text-fire-500">useful</span>',
              "A few places we see it pay off. Each link goes to more detail.",
              [("Offices on Microsoft 365", 'Meeting summaries, email drafts and finding documents with <a href="/microsoft-copilot-consultant-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Microsoft Copilot</a>, once file permissions are tidied up.'),
               ("Accounting firms", 'An AI command centre that reads email, Xero, Teams and the calendar overnight and sends one ranked briefing. See <a href="/blog/ai-for-accounting-firms.html" class="font-semibold text-fire-500 hover:text-fire-600">our example build</a>.'),
               ("Trades and construction", 'AI help with quotes, follow-ups and the office inbox. See <a href="/it-for-trades-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">IT and AI for trades</a>.'),
               ("Medical clinics", '<a href="/it-for-medical-clinics-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">IT and AI help</a> for GP, specialist and allied health clinics.'),
               ("Not-for-profits", '<a href="/it-for-not-for-profits-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">IT and AI help</a> for organisations working across several sites.'),
               ("Any business with a phone", 'AI call answering and 60-second replies to new enquiries with the <a href="/ai-growth-system-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI Growth System</a>.')]),
        split("questions-to-ask", 'Questions to ask any AI <span class="text-fire-500">consultant</span>',
              ["AI consultants range from one-person prompt coaches to software firms. These questions sort them quickly, and you should ask us the same ones.",
               "Essetech is an IT and cybersecurity business first. That matters because most AI problems in a business turn out to be access and data problems."],
              "Ask them:",
              ["Where does our data go, and is it used to train the AI?",
               "Who owns the accounts and the automations if we stop working with you?",
               "Can you show us one working, not a slide deck?",
               "What will it cost to run each month after setup?",
               "Who trains our staff, and on what?",
               "What happens to our security settings and file permissions?"],
              tint=True),
        table("pricing", 'AI consulting <span class="text-fire-500">prices</span>',
              "Starting prices are for a simple setup. We confirm the final price once we've scoped the work with you. All prices exclude GST.",
              ["Work", "Starting price"],
              [["AI readiness briefing, 30 minutes", "Free"],
               ["The AI Action Plan (an AI readiness audit)", "$2,950 + GST, credited to your rollout if you go ahead within 60 days"],
               ["Microsoft Copilot or Claude rollout", "From $2,500 + GST"],
               ["AI use policy and staff training", "From $1,100 + GST"],
               ["AI call answering setup", "From $990 + GST"],
               ["60-second replies to new enquiries", "From $750 + GST"],
               ["Lead reactivation campaign", "From $1,500 + GST"],
               ["Monthly running cost after setup (AI Growth System)", "From $199 a month + GST"]],
              'These match our full <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">IT and AI pricing for Adelaide</a>.'),
    ]),
    "faq_title": 'AI automation consultant Adelaide: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Common questions about hiring an AI automation consultant in Adelaide.",
    "faq": [
        ("What does an AI consultant do?", "An AI consultant works out which parts of your business AI can usefully take over, sets up the tools and trains your staff. At Essetech that means finding the jobs worth automating, making sure data and access are secure, rolling the tools out and keeping them running."),
        ("How much does an AI consultant cost in Adelaide?", "Essetech publishes starting prices. A Microsoft Copilot or Claude rollout starts from $2,500 + GST, an AI use policy with staff training from $1,100 + GST, AI call answering setup from $990 + GST and 60-second enquiry replies from $750 + GST. Every engagement starts with a free 30-minute AI readiness briefing, and we confirm a price before any work starts."),
        ("Which AI tools do you work with?", "Mostly Microsoft Copilot, Anthropic's Claude and Google Gemini, chosen to fit the systems you already run. Where a job needs it, we build custom AI agents and automations on top."),
        ("Is it safe to put business data into AI?", "It depends on the tool, plan, permissions and information involved. We review business AI accounts, data access and retention settings, and write an AI use policy so staff know what information they may enter and what outputs need review."),
        ("How quickly will we see something working?", "A Copilot or Claude rollout typically runs 4 to 6 weeks. The AI Growth System is typically live within 2 to 4 weeks of your audit."),
        ("What size businesses do you work with?", "We work with businesses from a handful of staff through to a few hundred, and scale the work to your size and systems."),
        ("Do you only work in Adelaide?", "No. We work in person across the Adelaide metro area from our base in Brooklyn Park, South Australia, and remotely with businesses anywhere in Australia."),
        ("What does an AI automation consultant do for a business in Adelaide?", "We look at how your team spends its week and find the work worth automating. You get that in the AI Action Plan: the five jobs AI should take on first, each costed in hours and dollars. Then we set the tools up securely, connect them to the systems you already use, and train your staff. For Adelaide businesses that is usually a secure Microsoft Copilot or Claude rollout, or AI agents that answer the phone, reply to enquiries and follow up old leads."),
        ("Do you build AI automations and AI agents, or only roll out Copilot and Claude?", "We do both. Secure AI Enablement is a Microsoft Copilot or Claude rollout, with access rules, a written policy and training. Where a job needs it, we also build custom AI agents and automations. The AI Growth System is our done-for-you AI agents for missed calls, 60-second enquiry replies and old-lead follow-up."),
        ("What work do Adelaide businesses usually automate first?", "The jobs we start with most often are missed calls, slow replies to new enquiries, and old leads that were never followed up. In offices we also start with Microsoft Copilot or Claude for documents, email and spreadsheets, once access rules are in place. For trades, that often means quotes, follow-ups and the office inbox."),
        ("How is an IT and cybersecurity firm different from a prompt coach or an AI course?", "Essetech is an IT and cybersecurity business first. We set access and data rules before any AI goes live, and we look after the accounts, permissions and training afterwards. Most AI problems in a business turn out to be access and data problems. We also publish our prices, and our ongoing AI services are month to month with no lock-in."),
        ("Will you work with the Microsoft 365 / phone / systems we already use?", "Yes. We set up the tools and connect them to the systems you already use, including Microsoft 365 and your phone. We test with a small group first, then train your staff on real tasks using your own documents."),
        ("Do you work with trades, construction businesses, and medical clinics in Adelaide / South Australia?", "Yes. We work with trades and construction businesses, and with GP, specialist and allied health clinics. We work in person across the Adelaide metro area from Brooklyn Park, South Australia, and remotely with businesses anywhere in Australia. For trades, that includes AI help with quotes, follow-ups and the office inbox. For clinics, it includes IT and AI help around the front desk and the practice. See <a href=\"/it-for-trades-adelaide.html\" class=\"font-semibold text-fire-500 hover:text-fire-600\">IT and AI for trades</a> and <a href=\"/it-for-medical-clinics-adelaide.html\" class=\"font-semibold text-fire-500 hover:text-fire-600\">IT and AI help for medical clinics</a>."),
        ("Where is your AI consultant based?", "In Brooklyn Park, Adelaide. Jonathon, the founder, runs the AI work himself. We meet Adelaide businesses in person across the metro area and work remotely with businesses anywhere in Australia."),
    ],
    "cta": ("Find out where AI would help", "Start with a free 30-minute AI readiness briefing. Tell us how your team spends its week and we'll tell you where AI is worth it and where it isn't.", "Book a Free AI Readiness Briefing"),
    "explore": [SERVICES["enablement"],
                ("/ai-growth-system-adelaide.html", "AI Growth System", "AI agents for missed calls, enquiries and follow-up"),
                SERVICES["copilot"], SERVICES["consulting"], SERVICES["cyber"], SERVICES["pricing"]],
    "related": [("/blog/ai-for-accounting-firms.html", "AI for accounting firms: an example AI command centre"),
                ("/ai-agents-small-business-adelaide.html", "AI agents for small business in Adelaide"),
                ("/ai-capability-pilot-alternative-sa.html", "SA AI Capability Pilot Program full? How to start AI now"),
                ("/ai-strategy-roadmap-adelaide.html", "AI strategy and roadmap in Adelaide: the AI Action Plan"),
                ("/ai-automation-consultant-australia.html", "AI automation consultant across Australia"),
                ("/secure-ai-copilot-rollout-australia.html", "Secure Copilot and AI rollout across Australia"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})

# ---- Essential Eight -------------------------------------------------------
PAGES.append({
    "file": "essential-eight-adelaide.html",
    "crumb": "Essential Eight Adelaide",
    "title": "Essential Eight Adelaide | Business Help | Essetech",
    "description": "Essential Eight help for Adelaide businesses: a free security audit, a plain-English plan and the eight controls put in place. From $139 a user.",
    "service": {
        "name": "Essential Eight Implementation Adelaide",
        "type": ["Cybersecurity", "Essential Eight implementation"],
        "description": "Essential Eight help for Adelaide businesses: a free security audit against the eight controls, a plain-English plan, and the controls put in place and kept in place.",
        "offer": {"minPrice": 139, "unit": "per user per month", "description": "Essential Eight controls and Microsoft 365 security are included in the Support + Security managed IT plan at $139 per user per month + GST and in Fully Managed at $175. Security on its own is quoted per user per month."},
    },
    "body": lambda: "".join([
        hero("ACSC Essential Eight",
             'Essential Eight help in <span class="gradient-text">Adelaide</span>',
             "The Essential Eight is the Australian Signals Directorate's list of eight security controls that stop most common cyber attacks. Essetech checks where your Adelaide business stands against them and puts them in place, one control at a time.",
             "Book a Free Security Audit"),
        cards("the-eight", 'The eight controls in plain <span class="text-fire-500">English</span>',
              f'These are the eight strategies as listed by the Australian Signals Directorate in <a href="https://www.cyber.gov.au/publication/essential-eight-explained" rel="noopener" {LINK}>Essential Eight explained</a>.',
              [("1. Patch applications", "Keep programs such as web browsers, Microsoft Office and PDF readers up to date, so known holes are closed quickly."),
               ("2. Patch operating systems", "Keep Windows and macOS updated, and replace versions the maker no longer supports."),
               ("3. Multi-factor authentication", "A second step when signing in, such as a code or an app prompt, so a stolen password is not enough on its own."),
               ("4. Restrict administrative privileges", "Only the people who need admin rights have them, and they don't use those accounts for email or web browsing."),
               ("5. Application control", "Only approved programs can run, which stops most malicious software from starting."),
               ("6. Restrict Microsoft Office macros", "Block macros that come from the internet and allow only the ones your business needs."),
               ("7. User application hardening", "Turn off risky features in browsers and Office that attackers rely on, such as web ads and old plug-ins."),
               ("8. Regular backups", "Back up important data, keep copies where an attacker can't reach them and test that you can restore.")],
              cols=4),
        table("maturity-levels", 'The maturity levels <span class="text-fire-500">explained</span>',
              "Each control is measured at one of four levels. You pick a target level, then bring all eight controls up to it.",
              ["Level", "What it means"],
              [["Maturity Level Zero", "There are gaps in your basic defences."],
               ["Maturity Level One", "You are protected against common attacks that use widely available tools and are aimed at anyone."],
               ["Maturity Level Two", "You are protected against attackers willing to put more time and effort into targeting you."],
               ["Maturity Level Three", "You are protected against skilled attackers who adapt their methods to a specific target."]],
              f'The Australian Signals Directorate says that, generally, Maturity Level One may be suitable for small to medium enterprises. See its <a href="https://www.cyber.gov.au/publication/essential-eight-maturity-model-faq" rel="noopener" {LINK}>Essential Eight maturity model FAQ</a>.',
              tint=True),
        steps("how-we-do-it", 'How we get your business <span class="text-fire-500">there</span>',
              "We work through it one control at a time, so nothing stops your team working.",
              [("A free security audit", "We check each of the eight controls on your computers, Microsoft 365 and backups."),
               ("A plain-English plan", "You get a written list of what is in place and what is missing, in priority order, with costs."),
               ("The controls go in", "We start with the gaps that carry the most risk. For most businesses that means multi-factor authentication, patching and backups."),
               ("They stay in", "On a managed IT plan we keep patching, monitoring and backup tests running, and report to you each month.")]),
        split("who-asks", 'Who asks about the Essential <span class="text-fire-500">Eight</span>',
              ["The Essential Eight is not a legal requirement for most private businesses. It is the benchmark Australian organisations get measured against, so the question tends to arrive from outside.",
               "When it does, a written record of where you stand on each control is the quickest way to answer it."],
              "You'll usually hear about it from:",
              ["A cyber insurer, on the application or renewal form.",
               "A government or enterprise customer, in a tender or supplier questionnaire.",
               "An auditor or your board, after a breach somewhere in your industry.",
               "Your own staff, after a phishing email gets through."],
              tint=True),
        prices("pricing", 'What it <span class="text-fire-500">costs</span>',
               "Essential Eight controls are part of our managed IT plans. All prices exclude GST.",
               [("Support + Security", "Microsoft 365 security and Essential Eight controls", "$139", "per user per month + GST"),
                ("Fully Managed", "Adds cloud management", "$175", "per user per month + GST"),
                ("Security audit", "Where every engagement starts", "Free", "with a written plan")],
               'Keeping your current IT provider? We quote security on its own, per user per month. See our full <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">IT and AI pricing for Adelaide</a>.'),
    ]),
    "faq_title": 'Essential Eight Adelaide: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Common questions about the Essential Eight.",
    "faq": [
        ("What is the Essential Eight?", "The Essential Eight is a set of eight security controls published by the Australian Signals Directorate through its Australian Cyber Security Centre. They are: patch applications, patch operating systems, multi-factor authentication, restrict administrative privileges, application control, restrict Microsoft Office macros, user application hardening and regular backups."),
        ("Is the Essential Eight mandatory for private businesses?", "No, not for most private businesses. It is a mandatory baseline for many Australian Government bodies. For private businesses it is the recognised benchmark, and cyber insurers, government customers and larger clients often ask how you measure up against it."),
        ("What maturity level should we aim for?", "The Australian Signals Directorate says that, generally, Maturity Level One may be suitable for small to medium enterprises. We agree a target with you after the security audit, based on what you hold and who you work for."),
        ("How much does Essential Eight help cost in Adelaide?", "At Essetech, Essential Eight controls and Microsoft 365 security are included in the Support + Security managed IT plan at $139 per user per month + GST, and in Fully Managed at $175. If you want security without managed IT, we quote it per user per month. The first step, a security audit, is free."),
        ("How long does it take to put the Essential Eight in place?", "It depends on where you start. A business already on Microsoft 365 with modern computers can have the first controls, such as multi-factor authentication and patching, in place quickly. Application control and macro rules take longer because they need testing against the software you use. The plan we give you sets out the order and the timing."),
        ("Do we have to replace our IT provider?", "No. We can put the controls in alongside your current provider, or include them in a managed IT plan."),
        ("Is antivirus enough?", "No. Antivirus is one layer. The Essential Eight also covers software updates, sign-in security, admin rights, macros and backups."),
    ],
    "cta": ("Find out where you stand", "Book a free security audit. We'll check your business against the eight controls and give you a plain-English plan, yours to keep whether or not you hire us.", "Book a Free Security Audit"),
    "explore": pick("cyber", "managed", "m365", "consulting", "copilot", "pricing"),
    "related": [("/cybersecurity-adelaide.html", "Cybersecurity services in Adelaide"),
                ("/case-studies/deidentified-network-remediation/", "Network remediation case study"),
                ("/blog/it-support-cost-adelaide-2027.html", "IT support costs in Adelaide"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})

# ---- Microsoft 365 support -------------------------------------------------
PAGES.append({
    "file": "microsoft-365-support-adelaide.html",
    "crumb": "Microsoft 365 Support Adelaide",
    "title": "Microsoft 365 Support Adelaide | Setup & Help | Essetech",
    "description": "Microsoft 365 support in Adelaide: Outlook, Teams, SharePoint and OneDrive set up, secured and fixed. $150 an hour, or from $99 a user a month.",
    "service": {
        "name": "Microsoft 365 Support Adelaide",
        "type": ["Microsoft 365 support", "Microsoft 365 migration", "IT support"],
        "description": "Microsoft 365 support for Adelaide businesses: Outlook and Exchange Online, Teams, SharePoint, OneDrive, sign-in security and licences. Available by the hour or on a monthly managed IT plan.",
        "offer": {"minPrice": 99, "unit": "per user per month", "description": "Pay as you go at $150 an hour + GST, or managed IT from $99 per user per month + GST. Microsoft 365 security is in the $139 plan and cloud management in the $175 plan."},
    },
    "body": lambda: "".join([
        hero("Microsoft AI Cloud Partner",
             'Microsoft 365 support in <span class="gradient-text">Adelaide</span>',
             "Essetech sets up, secures and fixes Microsoft 365 for Adelaide businesses: email, Teams, SharePoint, OneDrive and sign-in security. Pay by the hour or put it on a monthly plan.",
             "Book a Free IT Audit"),
        cards("what-we-fix", 'What we look <span class="text-fire-500">after</span>',
              "The Microsoft 365 jobs Adelaide businesses call us about most.",
              [("Email and Outlook", "Mailboxes that won't sync, shared mailboxes, calendars, email on phones, and spam or phishing getting through."),
               ("Teams", "Meetings, calling, channels and guest access, set up so people can find things."),
               ("SharePoint and OneDrive", "File structure, permissions and sync problems. We also move files off old servers and USB drives."),
               ("Sign-in and security", "Multi-factor authentication, password resets, blocked sign-ins and access rules."),
               ("New starters and leavers", "Accounts created, licences assigned and access removed on the right day."),
               ("Licences", "The right plan for each person, and no paying for people who have left.")]),
        split("security-settings", 'Security settings businesses often <span class="text-fire-500">miss</span>',
              ["Microsoft 365 is secure when it is configured properly. Several settings that matter are left for you to turn on, and most businesses we see have missed a few.",
               'These line up with the <a href="/essential-eight-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Essential Eight</a>, the security benchmark Australian businesses get measured against.'],
              "We check and set:",
              ["Multi-factor authentication on every account, including admins.",
               "Separate admin accounts that aren't used for everyday email.",
               "Old sign-in methods that skip multi-factor authentication, switched off.",
               "Limits on sharing files outside the business from SharePoint and OneDrive.",
               "Email protection against phishing and spoofing, including SPF, DKIM and DMARC.",
               "Backups of your Microsoft 365 data, tested by restoring from them."],
              tint=True),
        steps("migration", 'Moving to Microsoft <span class="text-fire-500">365</span>',
              "For businesses still on an old server, another email host or a mix of personal accounts.",
              [("A free cloud assessment", "We look at what you run now, how much data there is and which plan fits."),
               ("A fixed-fee quote", "Simple Microsoft 365 migrations are quoted as a fixed fee before work starts."),
               ("The move", "We test first and run the old and new systems side by side during the switch, so your team can keep working."),
               ("Handover", "Your staff are shown where everything is, and we stay on for the questions that follow.")]),
        prices("pricing", 'Microsoft 365 support <span class="text-fire-500">pricing</span>',
               "Pay for the time you use, or put Microsoft 365 on a monthly plan. All prices exclude GST.",
               [("Pay as you go", "Remote or onsite, billed for time spent", "$150", "per hour + GST in business hours"),
                ("Support + Security", "Help desk plus Microsoft 365 security", "$139", "per user per month + GST"),
                ("Fully Managed", "Adds Microsoft 365 management", "$175", "per user per month + GST")],
               'The Support plan without the security layer is $99 per user per month + GST. Remote help has a $75 minimum. See our full <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">IT and AI pricing for Adelaide</a>.',
               tint=True),
        split("copilot-ready", 'Thinking about <span class="text-fire-500">Copilot?</span>',
              ["Microsoft Copilot works from the emails and files each person can already open. If sharing in SharePoint and OneDrive is messy, Copilot will surface things people shouldn't see.",
               'Getting Microsoft 365 tidy is the first step. Our <a href="/microsoft-copilot-consultant-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Microsoft Copilot setup</a> page covers the licences, the clean-up and the training.'],
              "Before Copilot, we check:",
              ["Who can open each SharePoint site and shared folder.",
               "That files live in OneDrive and SharePoint, not on desktops.",
               "That every account has multi-factor authentication.",
               "That each person has a plan Copilot can be added to."]),
    ]),
    "faq_title": 'Microsoft 365 Support Adelaide: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Common questions about Microsoft 365 support.",
    "faq": [
        ("How much does Microsoft 365 support cost in Adelaide?", "Essetech charges $150 an hour + GST in business hours for pay-as-you-go support, with a $75 minimum for remote help. On a monthly plan, managed IT is $99 per user per month + GST for Support, $139 for Support + Security, which includes Microsoft 365 security, and $175 for Fully Managed, which adds cloud management."),
        ("Can you fix a Microsoft 365 problem today?", "Call 0404 311 791. We aim to respond within 30 minutes, Monday to Friday, 8am to 6pm, and most everyday Microsoft 365 problems can be fixed with a remote session."),
        ("Can you move us to Microsoft 365 from another email system?", "Yes. Simple Microsoft 365 migrations are quoted as a fixed fee. We test first and run the old and new systems side by side during the switch, so your team can keep working."),
        ("Which Microsoft 365 plan should we choose?", "Organisations under 300 staff usually choose Microsoft 365 Business Standard or Business Premium; larger ones move to E3 or E5. Business Premium adds device management and stronger security features, so it suits businesses that hold client data. We check what you already pay for before recommending a change."),
        ("Do you support Google Workspace as well?", "Yes. We support Microsoft 365, Azure, AWS and Google Workspace."),
        ("Do we need a contract?", "No. Pay-as-you-go support has no contract, and our managed IT plans have no lock-in."),
        ("Do you only work in Adelaide?", WHERE),
    ],
    "cta": ("Get Microsoft 365 working properly", "Book a free IT audit. We'll look at your Microsoft 365 setup, tell you what needs fixing and what it costs.", "Book a Free IT Audit"),
    "explore": pick("support", "managed", "cloud", "e8", "copilot", "pricing"),
    "related": [("/cloud-solutions-adelaide.html", "Cloud solutions and migrations in Adelaide"),
                ("/blog/it-support-cost-adelaide-2027.html", "IT support costs in Adelaide"),
                ("/remote-it-support-australia.html", "Remote IT support across Australia"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})

# ---- IT consulting ---------------------------------------------------------
PAGES.append({
    "file": "it-consulting-adelaide.html",
    "crumb": "IT Consulting Adelaide",
    "title": "IT Consulting Adelaide SA | IT Consultant, $150/h | Essetech",
    "description": "IT consulting in Adelaide, SA: an IT consultant who reviews your IT, plans Microsoft 365 and cloud, and checks security and vendors. $150 an hour + GST.",
    "service": {
        "name": "IT Consulting Adelaide",
        "type": ["IT consulting", "IT review", "IT strategy"],
        "description": "IT consulting for Adelaide businesses: IT reviews, Microsoft 365 and cloud planning, security reviews against the Essential Eight, IT provider and vendor reviews, and project advice.",
        "offer": {"minPrice": 150, "unit": "per hour", "description": "IT consulting at $150 an hour + GST in business hours. Ongoing IT leadership as a fractional IT manager is $2,200 a month + GST for 2 days or $4,400 for 4 days."},
    },
    "body": lambda: "".join([
        hero("Founder-led IT advice",
             'IT Consulting <span class="gradient-text">Adelaide</span>',
             "Essetech is an IT consulting business in Brooklyn Park, Adelaide. We review what you have, tell you in plain English what to fix and what to leave alone, and can do the work or manage whoever does.",
             "Book a Free IT Audit"),
        cards("what-we-advise-on", 'What we\'re asked to advise <span class="text-fire-500">on</span>',
              "Most consulting work starts with one of these questions.",
              [("An IT review", "A check of your computers, network, Microsoft 365, backups and security, with a ranked list of what to fix."),
               ("Microsoft 365 and cloud planning", "Whether to move off the server, which plan to buy and how to migrate without stopping work."),
               ("A security review", 'Where you stand against the <a href="/essential-eight-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Essential Eight</a>, and what a client, insurer or auditor is likely to ask.'),
               ("An IT provider or vendor review", "Whether you are getting what you pay for, and whether a quote in front of you is reasonable."),
               ("Projects", "Office moves, new sites, network upgrades and system changes, planned and run to a budget."),
               ("AI readiness", 'Where AI would save time, and what needs fixing first so it is safe. See <a href="/ai-consultant-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI consulting</a>.')]),
        steps("how-it-works", 'How it <span class="text-fire-500">works</span>',
              "The first two steps cost you nothing.",
              [("We have a look", "We spend a free hour on what you run, what keeps breaking and what your team complains about most."),
               ("You get it in writing", "A short plain-English summary of what is putting you at risk, what to fix first and what it costs. It is yours to keep whether or not you hire us."),
               ("We do the work, or manage it", 'We can fix what we found, or manage your current IT provider while they do. If you want us to take over the day-to-day, that is our <a href="/adelaide-managed-it-services.html" class="font-semibold text-fire-500 hover:text-fire-600">managed IT services in Adelaide</a>. For one-off fixes, there is <a href="/adelaide-it-support.html" class="font-semibold text-fire-500 hover:text-fire-600">IT support in Adelaide</a> by the hour.'),
               ("We report", "You get a note on what was done, so there is a record.")],
              tint=True),
        table("hourly-or-fractional", 'Hourly advice or a fractional IT <span class="text-fire-500">manager?</span>',
              "Two ways to buy IT advice from us. Which one fits depends on whether you have a question or a gap.",
              ["", "Hourly consulting", "Fractional IT manager"],
              [["Best for", "A one-off question, review or project.", "A business with 10 to 80 staff that needs someone to own IT."],
               ["Price", "$150 an hour + GST in business hours.", "$2,200 a month + GST for 2 days, or $4,400 for 4 days."],
               ["Commitment", "None. You pay for the time spent.", "A set number of days each month, reviewed after three months."],
               ["You get", "Advice and a written summary.", "Planning, vendor management, security oversight and a plain-English report."]],
              'More detail on the <a href="/fractional-it-manager-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">fractional IT manager</a> page.'),
        split("who-you-deal-with", 'Who you deal <span class="text-fire-500">with</span>',
              ["Jonathon Battifuoco founded Essetech and works hands-on with every client. You deal with him directly, not a help desk queue.",
               'There is more about how we work, and an example of the output, in our <a href="/case-studies/deidentified-network-remediation/" class="font-semibold text-fire-500 hover:text-fire-600">de-identified network remediation case study</a>.'],
              "What you can expect:",
              ["Published prices, in Australian dollars, excluding GST.",
               "No lock-in contracts for IT support or managed IT.",
               "A reply to new enquiries within one business day.",
               "On-site work across the Adelaide metro area, from Brooklyn Park.",
               "Plain English, in person and in writing."],
              tint=True),
    ]),
    "faq_title": 'IT Consulting Adelaide: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Common questions about IT consulting.",
    "faq": [
        ("What does an IT consultant do for a business?", "An IT consultant reviews your computers, network, cloud systems and security, tells you what to fix and in what order, and helps you plan and budget. Essetech also does the work, or manages your existing IT provider while they do it."),
        ("How much does IT consulting cost in Adelaide?", "Essetech charges $150 an hour + GST in business hours for consulting and IT support. For ongoing IT leadership, a fractional IT manager is $2,200 a month + GST for 2 days or $4,400 for 4 days, with extra days at $1,200 + GST. The first conversation is free."),
        ("Do we have to switch IT providers?", "No. Many businesses keep their existing provider for day-to-day support. We can advise alongside them or manage them on your behalf."),
        ("Can you review our current IT provider's work or a quote we've been given?", "Yes. We check what you are paying for against what you are getting, and tell you whether a quote is reasonable."),
        ("Will we get a written report?", "Yes. After the first look you get a short plain-English summary of what is putting you at risk, what to fix first and what it costs. It is yours to keep whether or not you hire us."),
        ("Which parts of Adelaide do you cover?", "We work across the Adelaide metro area from our base in Brooklyn Park, SA 5032, and remotely with businesses anywhere in Australia."),
    ],
    "cta": ("Talk to us about your IT", "Tell us where you're based, how many people work in your business and what's giving you trouble. The first conversation is free.", "Book a Free IT Audit"),
    "explore": pick("fractional", "support", "managed", "e8", "ai", "pricing"),
    "related": [("/blog/fractional-it-manager-vs-msp.html", "Fractional IT manager or MSP"),
                ("/blog/it-support-cost-adelaide-2027.html", "IT support costs in Adelaide"),
                ("/case-studies/deidentified-network-remediation/", "Network remediation case study"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})


# ------------------------------------------------------------------- build


# ---- Construction AI ------------------------------------------------------
PAGES.append({
    "file": "ai-for-construction-adelaide.html",
    "crumb": "AI for Construction",
    "title": "AI for Construction Companies Adelaide | Essetech",
    "description": "AI for Adelaide builders and contractors: tender reviews, scope checks, RFI and variation tracking. Start with a process map and a written build quote.",
    "contact_url": "/contact.html?service=ai&topic=construction#contactForm",
    "service": {
        "name": "AI automation for construction companies in Adelaide",
        "type": ["Construction workflow automation", "Tender document review", "RFI and variation tracking"],
        "description": "Process mapping and scoped AI automation for Adelaide builders, fit-out firms and specialist contractors. Tender and scope review first, followed by RFI and variation tracking and monthly care.",
        "offer": {"description": "Process mapping is a paid, fixed-scope engagement. Each build and its monthly care are quoted separately before work starts."},
    },
    "body": lambda: "".join([
        hero("Builders, fit-out firms and specialist contractors · Adelaide",
             'AI for construction companies <span class="gradient-text">in Adelaide</span>',
             ["Essetech helps Adelaide builders, fit-out firms and specialist contractors use AI around tenders, scope reviews, RFIs and variations. Start by mapping how a job moves from tender to closeout, then build the workflow that removes the most repeated admin.",
              "The first conversation is free. The process map, each automation and its monthly care are scoped and priced before you commit. You deal directly with Jonathon Battifuoco, Essetech's founder, with IT security and Microsoft 365 access considered from the start."],
             "Discuss Your Construction Workflow"),
        split("fit", 'For contractors with <span class="text-fire-500">documents piling up</span>',
              ["This is for owners, managing directors and operations teams whose estimators, project managers and office staff spend hours finding information, comparing documents and chasing updates.",
               "Bring one repeated problem: tender addenda that need comparing, scope exclusions that get missed, RFIs spread across inboxes, or variations waiting on supporting documents. We map the current process before choosing a tool."],
              "A useful first conversation covers",
              ["What your team repeats on every tender or job",
               "Where the information lives: Microsoft 365, shared folders, email or your project system",
               "Who checks the output and approves the next step",
               "How you would measure time saved or fewer missed follow-ups"]),
        cards("workflows", 'Three workflows worth <span class="text-fire-500">looking at first</span>',
              "These are examples of work we can scope, rather than a claim that every business needs all three.",
              [("Tender and bid package review", "Compare a tender pack, addenda and scope documents. Draft a checklist of requirements, exclusions and questions, with references back to the source documents for your estimator to check."),
               ("RFIs and submittals", "Bring questions, owners, due dates and responses into one view. Draft reminders and status summaries so the project team can see what is waiting and who needs to act."),
               ("Variation tracking", "Collect the emails, instructions and supporting records behind a potential variation. Draft a summary for the project manager to review before it goes into your existing approval process.")]),
        steps("delivery", 'Map it. Build one workflow. <span class="text-fire-500">Keep it useful.</span>',
              "Choose the first build from the evidence in your own process.",
              [("Free first conversation", "Tell us about the job, the people and the repeated admin. We check whether there is a practical fit before proposing paid work."),
               ("Paid process map", "Walk through tender to closeout with the people doing the work. Agree the bottleneck, information sources, access rules and success measure. You receive a written scope and price before a build."),
               ("One reviewed pilot", "Build and test one workflow on an agreed set of documents. Your team checks the source references and output before using it on a live job."),
               ("Monthly care", "Agree ongoing care for the build: keeping connections working, handling changes and helping the team use it. The build and recurring cost are stated separately in the quote.")], tint=True),
        prose("sample", 'See what a <span class="text-fire-500">scoped proposal</span> looks like',
              ['Our <a href="/scope/automation-sample-x7k2/" class="font-semibold text-fire-600 underline">sample builder automation proposal</a> shows how a workflow can be broken into a process map, staged builds and ongoing care. It is a sample proposal, not a completed client project or a promise of results.',
               'For a broader rollout of business AI, see <a href="/secure-ai-enablement-adelaide.html" class="font-semibold text-fire-600 underline">secure AI enablement</a> or <a href="/microsoft-copilot-consultant-adelaide.html" class="font-semibold text-fire-600 underline">Microsoft Copilot setup</a>.']),
        split("controls", 'Your team keeps <span class="text-fire-500">the decisions</span>',
              ["AI drafts and organises information. Your estimator or project manager checks it against the drawings, specifications and contract before relying on it.",
               "We agree who can access each source, what can go into the chosen AI service and which steps need a person's approval. Client accounts belong to you from the start."],
              "Agree these before the pilot",
              ["Approved source documents and who can read them",
               "References back to the source wherever practical",
               "Human approval before pricing, claims or external messages",
               "A test set and a clear measure for whether the workflow helps"], tint=True),
    ]),
    "faq_title": 'Construction AI <span class="text-fire-500">questions</span>',
    "faq_intro": "What to know before commissioning a construction automation.",
    "faq": [
        ("What construction businesses do you work with?", "Adelaide and South Australian builders, fit-out firms and specialist contractors with repeated tender or project administration. The fit depends on the workflow, the documents available and who will check the output."),
        ("How much does construction AI automation cost?", "The first conversation is free. Process mapping is paid work with an agreed scope. Each build and its monthly care are quoted separately after the workflow and systems are understood. General Copilot rollout prices are not a quote for a custom construction automation."),
        ("Can AI approve a tender or a variation?", "The proposed workflows draft checklists and summaries for your team to review. Your estimator or project manager remains responsible for commercial decisions, pricing, contract interpretation and approvals."),
        ("Do we need to replace our project management software?", "We start by looking at your existing systems. Whether an automation can connect to them depends on their APIs, export options, permissions and licences. We confirm that during scoping before promising an integration."),
        ("Can we start with one workflow?", "Yes. The process map helps choose one useful pilot, often tender package review or RFI and variation tracking. Further builds are a separate decision after the first one has been tested."),
    ],
    "cta": ("Bring one repeated admin problem", "Tell us what your estimators or project managers keep doing by hand, where the documents live and who needs to approve the result.", "Discuss Your Construction Workflow"),
    "explore": pick("ai", "enablement", "m365", "managed", "pricing"),
    "related": [("/it-for-trades-adelaide.html", "IT and AI support for trades"), ("/scope/automation-sample-x7k2/", "Sample builder automation proposal")],
})

# ---- AI agents for small business (answer page) ----------------------------
PAGES.append({
    "file": "ai-agents-small-business-adelaide.html",
    "crumb": "AI Agents for Small Business Adelaide",
    "title": "AI Agents for Small Business Adelaide | Essetech",
    "description": "What an AI agent does for a small business, what it costs and when not to use one. Set up in Adelaide from $750 + GST by Essetech, Brooklyn Park.",
    "service": {
        "name": "AI agents for small business in Adelaide",
        "alternateName": ["AI agents Adelaide", "AI agents for small business Adelaide"],
        "type": ["AI agents", "AI call answering", "AI enquiry replies", "Lead follow-up automation"],
        "description": "AI agents set up for small businesses in Adelaide: AI call answering, replies to new enquiries within 60 seconds and follow-up of old leads. Setup from $750 + GST, then from $199 a month + GST to run, month to month.",
        "offer": {"minPrice": 750, "description": "AI call answering setup from $990 + GST. 60-second enquiry replies from $750 + GST. Lead reactivation from $1,500 + GST per campaign. Running cost from $199 a month + GST after setup. Month to month, no lock-in."},
    },
    "body": lambda: "".join([
        hero("Based in Brooklyn Park, Adelaide",
             'AI agents for small business <span class="gradient-text">in Adelaide</span>',
             ["An AI agent is software that does one job for your business, like answering the phone or replying to a new enquiry, and hands over to a person when it matters. Essetech sets them up for Adelaide small businesses from our base in Brooklyn Park.",
              "Setup starts from $750 + GST. Running cost starts from $199 a month + GST. It is month to month, so you can stop any time."],
             "Get a Free AI Audit"),
        split("what-is", 'What an AI agent <span class="text-fire-500">actually is</span>',
              ["A chatbot answers questions in a chat window. An AI agent does a job: it answers a call, replies to a form, texts a customer back or follows up a lead who went quiet.",
               "For a small business the useful ones are narrow. Each one covers a single leak, such as a missed call or an enquiry that sat for hours. That keeps the first job small and the price clear."],
              "The jobs small businesses start with",
              ["Answer the phone after hours and on busy days, take the details and book the job.",
               "Reply to a new web enquiry within 60 seconds, ask the right questions and book a time.",
               "Message old leads who never got a follow-up, and book the ones who reply.",
               "Answer the same customer questions on your website, using only your own pricing and policies."]),
        table("agent-or-not", 'AI agent, Copilot or <span class="text-fire-500">plain automation?</span>',
              "Pick by the problem you have, not by the buzzword. We will tell you if the answer is none of these.",
              ["", "AI agent", "Copilot or Claude", "Plain automation"],
              [["Best when", "Calls, enquiries and leads are slipping through.", "Your staff spend the day in documents, email and spreadsheets.", "A job is the same fixed steps every time."],
               ["Example", "An enquiry arrives at 9pm and gets a reply in a minute.", "A quote or report is drafted from your own files.", "An invoice reminder goes out on day 7."],
               ["Who it helps", "Your customers, before they ring someone else.", "Your team, with their own work.", "Whoever does that task by hand today."],
               ["At Essetech", '<a href="/ai-growth-system-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI Growth System</a>, setup from $750 + GST.', '<a href="/secure-ai-enablement-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Secure AI Enablement</a>, from $2,500 + GST.', 'Scoped by our <a href="/ai-consultant-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI consultant</a> service.']],
              "Some businesses need two of these. A free 30-minute audit works out which one pays off first."),
        prices("pricing", 'What AI agents <span class="text-fire-500">cost</span>',
               "Starting prices for a simple setup, in Australian dollars. We confirm your price after the free audit and before any work starts. All prices exclude GST.",
               [("AI call answering", "Calls answered day, night and weekends", "From $990", "setup + GST"),
                ("60-second enquiry replies", "New enquiries get a reply within a minute", "From $750", "setup + GST"),
                ("Lead reactivation", "Old leads contacted again", "From $1,500", "per campaign + GST")],
               'After setup, running cost starts from $199 a month + GST. It is month to month with no lock-in. Custom agents are scoped and quoted after the free audit. The full list is on our <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Adelaide pricing page</a>.',
               tint=True),
        cards("not-for-everything", 'When you should <span class="text-fire-500">not</span> use an AI agent',
              "An agent is not always the right tool. These are the cases where we would tell you to skip it.",
              [("The job is the same steps every time", "Plain automation is cheaper and steadier. If a reminder goes out on day 7 every time, you do not need AI to send it."),
               ("A mistake would be costly or hard to undo", "Paying a supplier or promising a customer a price should stay with a person. An agent can prepare the next step and leave the decision to you."),
               ("The job happens once a quarter", "A checklist beats an agent for rare jobs. The setup is not worth it until the same task comes up every week.")]),
        steps("how-it-runs", 'How an AI agent gets <span class="text-fire-500">set up</span>',
              "Going live typically takes 2 to 4 weeks, counted from your free AI audit.",
              [("Free AI audit", "A 30-minute call to find where calls and enquiries are being lost, and what is worth fixing first. No obligation."),
               ("A plan and a fixed quote", "You get the jobs the agent will take on, what each one does and the price, in plain English, before any work starts."),
               ("We build, connect and train", "We connect it to your phone, website, calendar and tools, test it and train your team."),
               ("We run it for you", "We watch the results, adjust the setup and send a simple monthly report. It is month to month.")],
              tint=True),
        table("choose-provider", 'Five questions to ask any <span class="text-fire-500">AI agent provider</span>',
              "Ask these of every provider you shortlist in Adelaide, including us. Here is how Essetech answers each one.",
              ["Question", "Why it matters", "Essetech's answer"],
              [["Is the price fixed before work starts?", "Open-ended builds are how small projects blow out.", "Yes. You get a written plan and fixed quote after the free audit."],
               ["What does it cost to keep running?", "Setup is only part of the bill.", "From $199 a month + GST after setup."],
               ["Can I leave?", "Lock-in contracts hide poor results.", "It is month to month. You can cancel any time."],
               ["What happens when the agent is not sure?", "A confident wrong answer costs you a customer.", "The agent that answers customer questions uses your own information only, and hands over to a person when it matters."],
               ["Is someone local?", "You may want to talk to the person who built it.", "Essetech is based in Brooklyn Park. You deal with Jonathon Battifuoco, the founder."]]),
    ]),
    "faq_title": 'AI agents for small business in Adelaide: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Plain answers to what Adelaide business owners ask about AI agents.",
    "faq": [
        ("What is an AI agent for a small business?", "An AI agent is software that does a specific job for your business, such as answering the phone, replying to a new enquiry or following up an old lead, and hands over to a person when it matters. It does more than a chatbot, which only answers questions in a chat window."),
        ("How much do AI agents cost for a small business in Adelaide?", "At Essetech, AI call answering setup starts from $990 + GST and 60-second enquiry replies from $750 + GST. Lead reactivation starts from $1,500 + GST per campaign. After setup, running costs start from $199 a month + GST. We confirm your price after a free AI audit and before any work starts."),
        ("Do I need to be technical to use an AI agent?", "No. We do the setup, connect it to your phone, website, calendar and tools, and train your team in plain English. You do not need to replace the systems you already use."),
        ("How long does it take to set up an AI agent?", "Going live typically takes 2 to 4 weeks, counted from your free AI audit."),
        ("Is there a lock-in contract?", "No. After setup, the agents run month to month and you can cancel any time."),
        ("Can an AI agent answer the phone for a trade business?", "Yes. Our AI call answering picks up when nobody can, takes the details and books the job into your calendar, day, night and weekends. Setup starts from $990 + GST."),
        ("What is the difference between an AI agent and Microsoft Copilot?", 'An AI agent works for your customers, for example by answering calls and replying to enquiries. Microsoft Copilot works for your staff, by drafting and finding things inside Microsoft 365. Many businesses need one, a few need both. See <a href="/microsoft-copilot-consultant-adelaide.html" class="font-semibold text-fire-600 underline">Copilot setup in Adelaide</a>.'),
        ("Where is Essetech based?", WHERE),
    ],
    "cta": ("Find out which agent is worth it first", "Book a free 30-minute AI audit. We will show you where calls and enquiries are being lost, and tell you if an agent is not the answer.", "Get a Free AI Audit"),
    "explore": pick("growth", "ai", "enablement", "copilot", "pricing", "fractional"),
    "related": [("/ai-growth-system-adelaide.html", "AI Growth System: AI call answering, replies and follow-up"),
                ("/ai-consultant-adelaide.html", "AI consultant in Adelaide"),
                ("/ai-capability-pilot-alternative-sa.html", "SA AI Capability Pilot Program full? How to start AI now"),
                ("/ai-strategy-roadmap-adelaide.html", "AI strategy and roadmap in Adelaide: the AI Action Plan"),
                ("/ai-for-construction-adelaide.html", "AI for construction companies in Adelaide"),
                ("/ai-automation-consultant-australia.html", "AI automation across Australia")],
})

# ---- How to choose IT support (answer page) --------------------------------
PAGES.append({
    "file": "how-to-choose-it-support-adelaide.html",
    "crumb": "How to Choose IT Support in Adelaide",
    "title": "How to Choose IT Support in Adelaide | Essetech",
    "description": "Pay by the hour, a monthly plan per user or a part-time IT manager? What each costs in Adelaide and six questions to ask any IT provider.",
    "service": {
        "name": "IT support, managed IT and fractional IT manager in Adelaide",
        "alternateName": ["IT support Adelaide", "Managed IT Adelaide", "Fractional IT manager Adelaide"],
        "type": ["IT support", "Managed IT services", "Fractional IT manager"],
        "description": "A guide to the three ways Adelaide businesses buy IT support, with Essetech's published prices: $150 an hour, managed IT from $99 per user per month and a fractional IT manager from $2,200 a month. All prices exclude GST.",
        "offer": {"minPrice": 150, "unit": "hour", "description": "IT support $150 an hour + GST in business hours ($225 after hours). Managed IT $99 to $175 per user per month + GST. Fractional IT manager from $2,200 a month + GST."},
    },
    "body": lambda: "".join([
        hero("Based in Brooklyn Park, Adelaide",
             'How to choose IT support <span class="gradient-text">in Adelaide</span>',
             ["Adelaide businesses buy IT support in three ways: by the hour, as a monthly plan per user, or as a part-time IT manager. Which one fits depends on how many people you have and how much IT you lean on.",
              "This page explains each, what Essetech charges for it, and six questions to ask any provider you shortlist, including us."],
             "Talk to Jonathon"),
        table("three-ways", 'Three ways to buy <span class="text-fire-500">IT support</span>',
              "Prices are Essetech's published prices, in Australian dollars, excluding GST.",
              ["", "Pay by the hour", "Managed IT", "Fractional IT manager"],
              [["How you pay", "Only for the time spent.", "A monthly fee per user.", "A monthly fee for a set number of days."],
               ["Essetech price", "$150 an hour in business hours, $225 after hours.", "$99, $139 or $175 per user per month.", "$2,200 a month for 2 days, $4,400 for 4 days."],
               ["Best when", "You rarely need help, or you have only a few staff.", "You want one fixed bill and a help desk for your team.", "You need someone to own IT planning, vendors and security."],
               ["Contract", "None.", "No lock-in contract.", "Reviewed after three months."],
               ["Read more", '<a href="/adelaide-it-support.html" class="font-semibold text-fire-500 hover:text-fire-600">IT support in Adelaide</a>', '<a href="/adelaide-managed-it-services.html" class="font-semibold text-fire-500 hover:text-fire-600">Managed IT in Adelaide</a>', '<a href="/fractional-it-manager-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Fractional IT manager in Adelaide</a>']],
              'Remote support has a $75 minimum, and onsite visits in metro Adelaide carry a $50 call-out fee. The full list is on our <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">pricing page</a>.',
              tint=True),
        table("questions", 'Six questions to ask <span class="text-fire-500">any IT provider</span>',
              "Put these to every provider on your shortlist. Here is how Essetech answers each one.",
              ["Question", "What to look for", "Essetech's answer"],
              [["What is in the fee, and what costs extra?", "A clear list, in writing, with no surprises.", "Every price is published. Managed IT includes 24/7 monitoring. Remote support has a $75 minimum and onsite visits a $50 call-out fee."],
               ["How fast will you respond?", "A number, not \"as soon as possible\".", "We aim to respond within 30 minutes, and anything that stops your team working goes first."],
               ["Who will I actually deal with?", "A named person who knows your setup.", "Jonathon Battifuoco, the founder. You do not get passed to a faceless help desk."],
               ["Can someone come on site?", "Onsite attendance where you are.", "Yes, across metro Adelaide from our base in Brooklyn Park. Remote support is available across Australia."],
               ["Is there a lock-in contract?", "Short terms, or none.", "No lock-in contract for IT support or managed IT."],
               ["How do you handle security?", "A named standard, not just \"we take security seriously\".", 'We work to the ACSC Essential Eight. See <a href="/essential-eight-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Essential Eight help in Adelaide</a>.']]),
        split("fit", 'Where Essetech is a <span class="text-fire-500">good fit</span>, and where it is not',
              ["Essetech suits Adelaide small and medium businesses, clinics and trade businesses that want one person who knows their setup, published prices and no lock-in.",
               "Our help desk runs Monday to Friday, 8am to 6pm, with after-hours help for urgent problems at $225 an hour. If you need a staffed 24/7 service desk, or a contract that pays you credits when a response is missed, ask for that in writing from every provider you shortlist."],
              "Essetech suits you if",
              ["You have a small or medium team in metro Adelaide, or work remotely anywhere in Australia.",
               "You want to know the price before you ring.",
               "You want to deal with the same person each time.",
               "You are happy with a month-to-month arrangement."],
              tint=True),
        cards("next", 'Not sure which one <span class="text-fire-500">you need?</span>',
              "A short chat usually settles it. We will tell you if a different option is cheaper for you.",
              [("Few staff, occasional problems", "Pay by the hour. You only pay when something needs fixing, and there is no contract."),
               ("A team that needs a help desk", "Managed IT gives your staff one number to call, with one fixed bill that moves with your headcount."),
               ("Nobody owns IT decisions", 'A fractional IT manager plans, manages your vendors and reports to you. Your current provider can stay. See <a href="/blog/fractional-it-manager-vs-msp.html" class="font-semibold text-fire-500 hover:text-fire-600">fractional IT manager or MSP</a>.')]),
    ]),
    "faq_title": 'Choosing IT support in Adelaide: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Common questions from Adelaide business owners comparing IT providers.",
    "faq": [
        ("How much does IT support cost in Adelaide?", "At Essetech, IT support is $150 an hour + GST in business hours and $225 an hour + GST after hours. Managed IT is $99 to $175 per user per month + GST. A fractional IT manager is $2,200 a month + GST for 2 days or $4,400 a month + GST for 4 days."),
        ("What is the difference between managed IT and pay-by-the-hour support?", "Pay-by-the-hour support is reactive. You call when something breaks and pay for the time spent. Managed IT is a monthly fee per user that covers a help desk and ongoing monitoring, so the bill is predictable."),
        ("What is a fractional IT manager?", 'A fractional IT manager is an experienced IT manager you book for a set number of days each month. They plan your IT, manage your vendors, keep Microsoft 365 secure and report to your leadership team. See <a href="/fractional-it-manager-adelaide.html" class="font-semibold text-fire-600 underline">fractional IT manager in Adelaide</a>.'),
        ("Should I choose a local IT provider in Adelaide?", "If you need someone on site, a provider with an Adelaide base matters. Essetech works onsite across metro Adelaide from Brooklyn Park, and remotely for businesses anywhere in Australia."),
        ("Can my current IT provider stay if I hire a fractional IT manager?", "Yes. We manage them for you and check their work against what you pay for."),
        ("Do you work with clinics and trade businesses?", 'Yes. See <a href="/it-for-medical-clinics-adelaide.html" class="font-semibold text-fire-600 underline">IT for medical clinics</a> and <a href="/it-for-trades-adelaide.html" class="font-semibold text-fire-600 underline">IT for trades</a>.'),
        ("Where is Essetech based?", WHERE),
    ],
    "cta": ("Tell us what you have today", "Tell us how many people work in your business and what is giving you trouble. We will say which option fits, and what it costs, before you commit to anything.", "Talk to Jonathon"),
    "explore": pick("support", "managed", "fractional", "cyber", "pricing", "ai"),
    "related": [("/blog/it-support-cost-adelaide-2027.html", "IT support costs in Adelaide"),
                ("/blog/fractional-it-manager-vs-msp.html", "Fractional IT manager or MSP"),
                ("/blog/fractional-it-manager-cost-australia.html", "What a fractional IT manager costs in Australia"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})

# ---- Missed the SA AI Capability Pilot ---------------------------------------
# For businesses that missed a place in the SA Government's AI Capability Pilot
# Program (intake full, waitlist only, checked 13 Dec 2026). Names the program
# only to describe it; never implies Essetech is part of it. Keep the
# disclaimer and the fair comparison (the pilot is cheaper) if this is edited.
PAGES.append({
    "file": "ai-capability-pilot-alternative-sa.html",
    "crumb": "AI Capability Pilot Program alternative",
    "title": "AI Capability Pilot Program Full? Start Now | Essetech",
    "description": "SA AI Capability Pilot Program full? Adelaide businesses can start AI now: a free 30-minute briefing, then one AI job set up from $750 + GST.",
    "service": {
        "name": "AI help for South Australian businesses that missed the AI Capability Pilot",
        "alternateName": ["AI Capability Pilot Program alternative", "AI help for small business Adelaide", "AI training for small business South Australia", "AI support for South Australian businesses", "AI consultant for small business Adelaide"],
        "type": ["AI consulting", "AI automation", "AI training", "AI readiness audit"],
        "description": "For South Australian businesses waiting on the AI Capability Pilot Program: a free 30-minute AI readiness briefing, then one AI job set up and running, with staff training and a written AI use policy.",
        "areaServed": [{"@type": "State", "name": "South Australia"}, {"@type": "City", "name": "Adelaide"}],
        "offer": {"minPrice": 750, "description": "Starting prices: 60-second enquiry replies from $750 + GST, AI call answering setup from $990 + GST, AI use policy and training from $1,100 + GST, Copilot or Claude rollout from $2,500 + GST."},
    },
    "contact_url": "/contact.html?service=ai#contactForm",
    "body": lambda: "".join([
        hero("For South Australian businesses on the waitlist",
             'AI Capability Pilot Program full? <span class="gradient-text">Start this week.</span>',
             ["The South Australian Government's AI Capability Pilot Program helps small and family businesses get started with AI, and its current intake is full. If you're on the waitlist and the work you wanted AI to take on is still sitting there, you don't have to wait for the next round.",
              "Essetech is an Adelaide IT and AI business in Brooklyn Park. We set up one AI job in your business, train your team on it and put the safety rules in writing. Our prices are published, and the first conversation is free."],
             "Book a Free AI Readiness Briefing"),
        prose("quick-answer", 'The short <span class="text-fire-500">answer</span>',
              ["<strong>If the SA AI Capability Pilot Program is full, you have three options:</strong> join its waitlist and wait for the next intake, check whether another government-backed scheme fits your business, or pay a local AI provider to start now. Essetech is an Adelaide IT and AI business that does the third. We start with a free 30-minute briefing, then set up one AI job, from $750 + GST, train your team and write your AI use policy.",
               "Last checked 13 December 2026."]),
        prose("not-the-program", 'First, so it\'s <span class="text-fire-500">clear</span>',
              ['Essetech is not part of the AI Capability Pilot Program, and isn\'t endorsed by the Office for Small and Family Business or the program\'s delivery partner. We\'re a separate, paid option. If you can wait for a subsidised place, the program costs less.',
               'This page is for businesses that would rather start now. For the program itself, including when the next intake opens, see the official <a href="https://business.sa.gov.au/programs/ai-capability-pilot-program" rel="noopener" class="font-semibold text-fire-600 underline">AI Capability Pilot Program page</a> on business.sa.gov.au.']),
        table("compare", 'Waiting for a place vs <span class="text-fire-500">starting now</span>',
              "The program teaches you to build with AI. We build it with you and keep it running. Neither is wrong; it depends on whether you want to learn it or have it done.",
              ["", "AI Capability Pilot Program", "Essetech"],
              [["When you can start", "When the next intake opens. The current one is full.", "A free 30-minute briefing this week, then work starts once you approve the quote."],
               ["Cost", "A $150 co-contribution, subsidised by the SA Government.", "Published starting prices, from $750 + GST. You get a fixed quote before any work starts."],
               ["What you leave with", "A build day, coaching sessions and community access, so you learn to build your own.", "One AI job set up and running in your business, staff trained on it and a written AI use policy."],
               ["Who does the setup", "You, with coaching.", "We do, then show your team how to use it."],
               ["After it's set up", "Community and coaching access for a set period.", "Optional monthly care, month to month, no lock-in."],
               ["Who can take part", "Program eligibility rules apply, including staff numbers.", "Any business. We work across Adelaide in person and remotely anywhere in Australia."]],
              "Program details are as published on its page in December 2026 and may change. Check the program page for current eligibility.",
              tint=True),
        cards("sa-ai-support", 'AI support for South Australian <span class="text-fire-500">businesses</span>',
              "Where Adelaide and SA businesses can get help with AI, and who each option suits. Check each scheme's own page for current intakes and rules.",
              [("AI Capability Pilot Program", f'Run by the SA Government\'s Office for Small and Family Business for small and family businesses with fewer than 20 FTE. Mentoring, coaching and hands-on help. Current intake full, with a waitlist. See the {PROG}.'),
               ("Industrial AI SME Grant Program", 'Run by the Australian Institute for Machine Learning (AIML) at the University of Adelaide for SA small and medium businesses that want machine learning engineering help on a bigger project. See the <a href="https://adelaide.edu.au/research/australian-institute-for-machine-learning/our-key-initiatives/industrial-ai-program/program-3-industrial-ai-sme-grant-program/" rel="noopener" class="font-semibold text-fire-500 hover:text-fire-600">AIML program page</a>.'),
               ("A paid local provider", 'For businesses that want AI working this month without waiting for an intake. Essetech publishes its prices, does the setup and trains your team. <a href="/ai-consultant-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI consulting in Adelaide</a>.')],
              tint=True),
        cards("first-jobs", 'Good first jobs for <span class="text-fire-500">AI</span>',
              "Most businesses start with one of these. Pick the one that costs you the most time or money now.",
              [("Missed calls", 'AI answers the phone when you can\'t, takes the details and books the job. Part of the <a href="/ai-growth-system-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI Growth System</a>.'),
               ("Slow replies to enquiries", "Every new web or email enquiry gets a proper reply within 60 seconds, day or night, so you aren't beaten by whoever answers first."),
               ("Old leads nobody followed up", "A campaign that works back through past quotes and enquiries and books the people who are still interested."),
               ("Staff already using free AI tools", 'A written AI use policy and a proper <a href="/microsoft-copilot-consultant-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">Copilot</a> or Claude setup, so client details stay out of public tools.'),
               ("Quotes, tenders and paperwork", 'AI that reads long documents and drafts the first version. For builders and trades, see <a href="/ai-for-construction-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">AI for construction</a>.'),
               ("Not sure yet", "That's what the free briefing is for. We look at your week and tell you which job to start with, or tell you AI isn't worth it yet.")]),
        steps("how-it-runs", 'How it <span class="text-fire-500">works</span>',
              "Plain steps, plain prices. You know the cost before anything starts.",
              [("Free 30-minute briefing", "A call or visit. You tell us where the time goes. We tell you which AI job would pay off first, and what it would cost."),
               ("Fixed quote", "A written price and timeframe for that one job. No retainer, nothing to sign up to."),
               ("We set it up", "We connect it to the email, phone and systems you already use, and test it before your customers see it."),
               ("Train your team", "A practical session on your own work, plus a short written AI use policy so everyone knows the rules."),
               ("Keep it running, if you want", "Optional monthly care from $199/month + GST, month to month. You own the accounts either way.")],
              tint=True),
        prices("pricing", 'Starting <span class="text-fire-500">prices</span>',
               "Starting prices for a simple setup. We confirm the final price once we've scoped it with you. All prices exclude GST.",
               [("AI readiness briefing", "Where everything starts", "Free", "30 minutes"),
                ("60-second enquiry replies", "AI replies to every new enquiry", "From $750", "+ GST setup"),
                ("AI use policy and training", "Written rules and a staff session", "From $1,100", "+ GST")],
               'AI call answering setup is from $990 + GST and a Copilot or Claude rollout is from $2,500 + GST. Monthly running costs are from $199/month + GST. Every price is on our <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">pricing page</a>.'),
    ]),
    "faq_title": 'Missed the pilot: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Questions from businesses waiting on the AI Capability Pilot Program.",
    "faq": [
        ("Is Essetech part of the AI Capability Pilot Program?", "No. Essetech is a separate Adelaide IT and AI business. We aren't part of the program, and it isn't endorsed by the Office for Small and Family Business or the program's delivery partner."),
        ("Is the SA AI Capability Pilot Program full?", "As at 13 December 2026, the program's official page says the current intake is full and invites businesses to join a waitlist for a future intake. Check the official program page on business.sa.gov.au for the latest status."),
        ("Are there AI grants for small businesses in South Australia?", "Two government-backed options we know of: the SA Government's AI Capability Pilot Program for small and family businesses with fewer than 20 FTE, and the Industrial AI SME Grant Program run by AIML at the University of Adelaide for small and medium businesses with bigger machine learning projects. Eligibility and intakes change, so check each program's own page. Essetech is a paid option that isn't part of either."),
        ("Who runs the AI Capability Pilot Program?", "The Office for Small and Family Business, part of the SA Government, funds and runs it, with delivery through an appointed delivery partner. Essetech isn't that partner."),
        ("Can I stay on the program's waitlist and work with you?", "Working with us is separate from the program, and we don't ask you to leave its waitlist. Check the program's own rules on whether outside help affects your place."),
        ("How much does it cost to get started?", "The 30-minute AI readiness briefing is free. Setting up 60-second enquiry replies starts from $750 + GST, AI call answering from $990 + GST, and an AI use policy with staff training from $1,100 + GST. You get a fixed quote before any work starts."),
        ("Do you teach us to build it ourselves?", "We set it up and train your team to use it. If you'd rather learn to build your own automations from scratch, the program may suit you better, and we'll say so in the briefing."),
        ("Do we need Microsoft 365 or special software?", "No. We work with the email, phone and systems you already have. If you use Microsoft 365, Copilot may be the right fit, and we check your setup first."),
        ("Is our data safe?", "We set AI up on business accounts with access rules, and write an AI use policy so staff know what can and can't go into AI tools. We're an IT and cybersecurity business first."),
        ("Do you only work in Adelaide?", WHERE),
    ],
    "cta": ("Don't wait for the next intake", "Book a free 30-minute AI readiness briefing. We'll tell you which AI job would pay off first in your business and what it would cost.", "Book a Free AI Readiness Briefing"),
    "explore": pick("ai", "growth", "enablement", "copilot", "pricing", "support"),
    "related": [("/ai-strategy-roadmap-adelaide.html", "Bigger team? AI strategy and roadmap in two weeks"),
                ("/ai-for-construction-adelaide.html", "AI for construction teams in Adelaide"),
                ("/it-for-trades-adelaide.html", "IT and AI help for trades"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})


# ---- AI strategy and roadmap (the AI Action Plan) ----------------------------
# Search landing page for the AI Action Plan: "AI strategy Adelaide", "AI roadmap
# consultant". Same offer as on secure-ai-enablement-adelaide.html; don't add
# scope it doesn't have. AP_PRICE is the one place to put a number once it is
# published on pricing-adelaide.html.
AP_PRICE = "$2,950"
PAGES.append({
    "file": "ai-strategy-roadmap-adelaide.html",
    "crumb": "AI Strategy and Roadmap Adelaide",
    "title": "AI Strategy & Roadmap Adelaide | AI Action Plan | Essetech",
    "description": "AI strategy and roadmap for Adelaide businesses in two weeks: the five jobs AI should do first, costed, plus a data check. $2,950 + GST.",
    "service": {
        "name": "AI Strategy and Roadmap Adelaide (The AI Action Plan)",
        "alternateName": ["AI strategy Adelaide", "AI roadmap Adelaide", "AI strategy consultant Adelaide", "AI readiness audit Adelaide", "AI roadmap consultant South Australia"],
        "type": ["AI strategy", "AI roadmap", "AI readiness audit", "AI consulting"],
        "description": "A two-week AI strategy and roadmap for Adelaide businesses: a staff survey, a check on where client data goes, a Microsoft 365 and security readiness check, and the five jobs AI should take on first, each costed in hours and dollars. $2,950 + GST, credited to the rollout if the business goes ahead within 60 days.",
        "areaServed": [{"@type": "City", "name": "Adelaide"}, {"@type": "State", "name": "South Australia"}, {"@type": "Country", "name": "Australia"}],
        "offer": {"minPrice": 2950, "description": "The AI Action Plan: $2,950 + GST over two weeks, fully credited to a Copilot or Claude rollout (from $2,500 + GST) if the business goes ahead within 60 days. Starts with a free 30-minute AI readiness briefing."},
    },
    "contact_url": "/contact.html?service=ai#contactForm",
    "body": lambda: "".join([
        hero("Two weeks · $2,950 + GST · Credited to your rollout",
             'AI strategy and roadmap for <span class="gradient-text">Adelaide businesses</span>',
             ["Your board wants an AI plan. Your staff are already using AI, and nobody's sure where the client data is going. The AI Action Plan sorts both in two weeks.",
              "You get the five jobs AI should take on first in your business, each costed in hours and dollars, plus a plain list of what has to be fixed before anything is switched on. It's $2,950 + GST, and the full fee comes off the rollout if you go ahead within 60 days."],
             "Book a Free AI Readiness Briefing"),
        prose("quick-answer", 'The short <span class="text-fire-500">answer</span>',
              ["<strong>An AI strategy for an Adelaide business doesn't need to take months.</strong> Essetech's AI Action Plan takes two weeks. We survey your staff, check where your client data goes and how your Microsoft 365 is set up, then hand leadership the five jobs AI should do first, each costed in hours and dollars, in the order to do them. It costs $2,950 + GST, credited in full to the rollout if you go ahead within 60 days, and it starts with a free 30-minute briefing.",
               "Other firms call this an AI readiness audit or an AI roadmap. We named it after what you get."]),
        split("what-you-get", 'What your AI roadmap <span class="text-fire-500">contains</span>',
              ["A roadmap is only useful if someone can act on it the following Monday. Every item in ours has a cost, an owner and a reason.",
               "We're an IT and cybersecurity business first, so the plan also covers the part strategy decks usually skip: whether your accounts, file sharing and licences are ready for AI at all."],
              "In the AI Action Plan:",
              ["The five jobs AI should take on first, each costed in hours saved and dollars.",
               "What your staff already use AI for, in their own words, and where client data is going now.",
               "A Microsoft 365 and security readiness check: file sharing, sign-in security and licences.",
               "A recommendation on Microsoft Copilot, Claude or neither, including whether the licences you already pay for are enough.",
               "A phased plan: first steps in detail, later steps kept flexible on purpose.",
               "A walkthrough with your leadership team, with a decision and an owner for each step."],
              tint=True),
        steps("how-it-runs", 'How the two weeks <span class="text-fire-500">run</span>',
              "Light on your team's time. Most of the work is ours.",
              [("Free 30-minute briefing", "With your leadership. Where AI fits your business, what the risks are and what comparable firms are doing. Useful whether or not you go ahead."),
               ("Staff survey and interviews", "A short survey and a few conversations. What slows people down, and which AI tools they're already using."),
               ("Data and systems check", "We look at where client data goes, how files are shared in Microsoft 365 and what licences you have."),
               ("Cost the opportunities", "Each candidate job gets hours saved, dollars, effort and risk. The top five make the plan."),
               ("Leadership walkthrough", "We present the plan, agree the order and name an owner for each step. You keep the plan either way.")]),
        table("after-the-plan", 'What happens after the <span class="text-fire-500">plan</span>',
              "The plan is yours to keep. These are the usual next steps, and none of them is required.",
              ["Option", "What it is", "Price"],
              [["Stop here", "Use the plan in-house or with another provider.", "Nothing more to pay"],
               ["Secure rollout", 'Microsoft Copilot or Claude, set up with access rules, a written policy and staff training. See <a href="/secure-ai-enablement-adelaide.html" class="font-semibold text-fire-600 underline">Secure AI Enablement</a>.', "From $2,500 + GST over 4 to 6 weeks, with the Action Plan fee credited if you go ahead within 60 days"],
               ["AI agents for customers", 'Missed calls, 60-second enquiry replies and old-lead follow-up. See the <a href="/ai-growth-system-adelaide.html" class="font-semibold text-fire-600 underline">AI Growth System</a>.', "Setup from $750 + GST"],
               ["We run it", "Ongoing AI support for your staff, updates and a quarterly review.", "Month to month, no lock-in"]],
              tint=True),
        prices("pricing", 'AI strategy <span class="text-fire-500">pricing</span>',
               "All prices exclude GST. Rollout prices are starting prices, confirmed once we've scoped the work with you.",
               [("AI readiness briefing", "Where every engagement starts", "Free", "30 minutes"),
                ("The AI Action Plan", "Your AI strategy and roadmap", AP_PRICE, "+ GST, two weeks, credited to your rollout"),
                ("Copilot or Claude rollout", "Access rules, policy and training", "From $2,500", "+ GST, over 4 to 6 weeks")],
               'Go ahead with a rollout within 60 days and the full Action Plan fee comes off it. Every price is on our <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">pricing page</a>.'),
        split("questions-to-ask", 'Questions to ask any AI strategy <span class="text-fire-500">consultant</span>',
              ["AI strategy work ranges from a workshop and a slide deck to a full program. These questions sort providers quickly. Ask us the same ones."],
              "Ask them:",
              ["What does it cost, and how long does it take? Can we see that in writing before the first meeting?",
               "Will the plan say what each step saves, in hours and dollars?",
               "Do you check our file sharing and security before recommending a tool?",
               "Do the people who write the plan also build it?",
               "Can you show us something you've built that's running now?",
               "What happens to the fee if we go ahead with you?"],
              tint=True),
    ]),
    "faq_title": 'AI strategy in Adelaide: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Common questions about getting an AI strategy and roadmap.",
    "faq": [
        ("How much does an AI strategy cost in Adelaide?", "Essetech's AI strategy and roadmap, the AI Action Plan, costs $2,950 + GST over two weeks, and the full fee comes off a Copilot or Claude rollout if you go ahead within 60 days. Rollouts start from $2,500 + GST. It starts with a free 30-minute AI readiness briefing."),
        ("How long does an AI roadmap take?", "Two weeks for the AI Action Plan. A rollout after that typically takes 4 to 6 weeks."),
        ("What is an AI roadmap?", "A plan that says which jobs AI should take on first in your business, what each one saves, what has to be in place before you start, and in what order to do them. Ours names an owner for each step."),
        ("Is the AI Action Plan the same as an AI readiness audit?", "Yes. Other firms call it an AI readiness audit or an AI strategy. We named it after what you get: the five jobs AI should do first, costed."),
        ("Can we present the roadmap to our board?", "Yes. It's written for leadership: what to start, what to defer, what it costs and saves, and who owns each step."),
        ("Do we have to use Essetech for the rollout?", "No. The plan is yours to keep. If you do go ahead with us within 60 days, the full Action Plan fee comes off the rollout."),
        ("Microsoft Copilot or Claude?", "It depends on where your work lives. Businesses that live in Outlook, Teams and SharePoint usually start with Copilot; long documents, research and writing often suit Claude. The plan recommends one, both or neither."),
        ("Do you only work in Adelaide?", WHERE),
    ],
    "cta": ("Get your AI plan in two weeks", "Start with a free 30-minute AI readiness briefing. We'll tell you where AI fits your business and whether the $2,950 AI Action Plan is the right next step.", "Book a Free AI Readiness Briefing"),
    "explore": pick("enablement", "ai", "copilot", "growth", "consulting", "pricing"),
    "related": [("/ai-capability-pilot-alternative-sa.html", "Smaller team? SA AI Capability Pilot Program full? How to start now"),
                ("/ai-for-construction-adelaide.html", "AI for construction teams in Adelaide"),
                ("/blog/ai-for-accounting-firms.html", "AI for accounting firms: an example AI command centre"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})


# Managed AI Employees (15 Dec 2026). Strategy: diagnose -> send the fix first (free teardown)
# -> 30-day fix, half up front / half when live -> rent out managed AI employees monthly
# -> fractional AI officer. Source and reasoning: essetech-offer/ai-agency-playbook-2027.md.
PAGES.append({
    "file": "managed-ai-employees-adelaide.html",
    "crumb": "Managed AI Employees Adelaide",
    "title": "Managed AI Employees Adelaide | Run by an IT Firm | Essetech",
    "description": "AI employees for Adelaide businesses, set up and run by an IT and cybersecurity firm. Free teardown first, a 30-day fix, then month to month.",
    "service": {
        "name": "Managed AI Employees Adelaide",
        "alternateName": ["Managed AI agents Adelaide", "AI employees Adelaide", "AI agent management", "Fractional AI officer Adelaide", "AI agent security"],
        "type": ["Managed AI agents", "AI employees", "AI agent security", "AI implementation"],
        "description": "Essetech finds the one bottleneck holding a business back, fixes it in 30 days, then sets up and runs AI employees across the business month to month: their accounts, access, security, spend and results.",
        "areaServed": [{"@type": "City", "name": "Adelaide"}, {"@type": "State", "name": "South Australia"}, {"@type": "Country", "name": "Australia"}],
        "offer": {"description": "Free teardown first. The 30-day fix is a fixed price agreed before work starts, half up front and half when it is live. Managed AI employees are month to month with no lock-in."},
    },
    "contact_url": "/contact.html?service=ai#contactForm",
    "body": lambda: "".join([
        hero("Free teardown · 30-day fix · Month to month",
             'AI employees, run by your <span class="gradient-text">IT team</span>',
             ["We don't sell AI. We find the one thing holding your business back, fix it in 30 days, then run the AI employees that keep it fixed.",
              "Essetech is an IT and cybersecurity business, so every AI employee we run gets its own account, only the access it needs, a spending limit and an off switch. You own the accounts from day one."],
             "Request a Free Teardown"),
        prose("quick-answer", 'The short <span class="text-fire-500">answer</span>',
              ["<strong>A managed AI employee is an AI agent that does one job in your business every day, and that someone qualified looks after.</strong> We pick the job, set it up on your systems, check its work, keep it secure and report what it did each month. If it stops earning its keep, we change it or switch it off.",
               "Most businesses don't need a chatbot on their website. They need old quotes followed up, the inbox sorted and the Monday numbers in one place. Those are the jobs we start with."]),
        steps("how-it-works", 'How it <span class="text-fire-500">works</span>',
              "We show you the fix before we ask for anything.",
              [("Free teardown", "We look at your business from the outside: your website, reviews, how fast enquiries get answered and what your competitors are advertising. You get a short screen recording showing the biggest bottleneck and the first part of the fix, already built. No meeting needed."),
               ("The 30-day fix", "One bottleneck, one fixed price, agreed before we start. Half up front, half when it's live and working. You keep everything we build."),
               ("AI employees, managed monthly", "Once the bottleneck is fixed, we put AI employees on the next jobs worth taking over. We run them, check their work, keep them secure and send you a monthly report of what they did."),
               ("A standing AI seat", "For larger teams, we sit in as your part-time IT and AI manager: we plan which jobs go to AI next, look after every AI employee and keep leadership informed.")]),
        cards("ai-employees", 'AI employees we <span class="text-fire-500">run</span>',
              "Each one does one named job. We start with the job that's costing you the most.",
              [("Follow-up department", "Works through old quotes, lapsed customers and enquiries nobody got back to. Drafts the message, follows up on a schedule and hands warm replies to your team."),
               ("Quote and tender reader", "Reads tender packs and long specs, pulls out scope, dates, risks and the questions to ask, and drafts the response for a person to check."),
               ("Monday report", "Pulls the numbers from your systems every week into a one-page report: work won, work owed, jobs at risk and who needs a call."),
               ("Inbox sorter", "Sorts the shared inbox, drafts replies in your tone and flags what needs a human. Nothing is sent without the rules you set."),
               ("Company brain", "Your prices, policies, how-tos and past jobs in one place your staff can ask questions of, with sources. New starters get answers on day one."),
               ("Old-tool replacement", "If you rent an outdated tool that does one job, we can build you your own version on systems you already pay for, and move your data across.")],
              tint=True),
        split("it-for-agents", 'Why your IT firm should run your <span class="text-fire-500">AI employees</span>',
              ["An AI employee can read your email, open your files and send messages. That makes it a security question first and an AI question second.",
               "We already manage accounts, access and security for businesses across Adelaide and Australia. Every AI employee we run is set up the same way we'd set up a new staff member, with tighter limits."],
              "Every AI employee we run gets:",
              ["Its own account, never a shared login or your personal one.",
               "Only the access its job needs, reviewed each month.",
               "A spending limit on AI usage, so there are no surprise bills.",
               "A record of what it did, which you can read.",
               "Human sign-off on anything it sends to customers, until you decide otherwise.",
               "An off switch you can use yourself, any time.",
               "Accounts in your business's name from day one. If you leave, everything stays with you."]),
        prices("pricing", 'How we <span class="text-fire-500">charge</span>',
               "All prices exclude GST. We agree a fixed price for the fix before any work starts.",
               [("Teardown", "Your bottleneck and the first part of the fix", "Free", "No meeting needed"),
                ("The 30-day fix", "One bottleneck, fixed", "Fixed price", "Half up front, half when it's live"),
                ("Managed AI employees", "Run, checked and secured for you", "Monthly", "Month to month, no lock-in")],
               'Need ongoing IT leadership as well? Our <a href="/fractional-it-manager-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">fractional IT manager</a> service covers both. Every published price is on our <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">pricing page</a>.',
               tint=True),
    ]),
    "faq_title": 'Managed AI employees: <span class="text-fire-500">FAQs</span>',
    "faq_intro": "Common questions about having AI employees set up and run for you.",
    "faq": [
        ("What is an AI employee?", "An AI agent that does one defined job in your business every day, such as following up old quotes, sorting the shared inbox or writing the weekly report. It works inside the systems you already use, with its own account and limited access."),
        ("What is the free teardown?", "We look at your business from the outside and send you a short screen recording that shows the biggest thing holding you back and the first part of the fix, already built. There's no meeting and no obligation."),
        ("How does the 30-day fix work?", "We pick one bottleneck with you and agree a fixed price before we start. Half is paid up front and half when it's live and working. You keep everything we build."),
        ("Why not just set up the AI tools ourselves?", "You can. Most businesses find the hard part isn't switching a tool on. It's choosing the right job, giving the agent safe access, checking its work and keeping it running as the tools change every few months. That's the part we do."),
        ("Is it safe to give an AI agent access to our systems?", "Only if it's set up properly. Each AI employee gets its own account, only the access its job needs, a spending limit and a log of what it did. Anything that goes to customers needs a person's sign-off until you decide otherwise."),
        ("Do you sell AI receptionists or website chatbots?", 'We do set up AI call answering through the <a href="/ai-growth-system-adelaide.html">AI Growth System</a>, but for most businesses it isn\'t the first job to fix. The teardown tells you which job is.'),
        ("Is there a lock-in contract?", "No. Managed AI employees are month to month. The accounts are in your business's name from day one, so if you stop, everything stays with you."),
        ("Do you only work in Adelaide?", WHERE),
    ],
    "cta": ("See the fix before you pay for it", "Tell us your business and website. We'll send you a short video showing the biggest bottleneck we can see and the first part of the fix.", "Request a Free Teardown"),
    "explore": pick("enablement", "growth", "ai", "fractional", "cyber", "pricing"),
    "related": [("/ai-strategy-roadmap-adelaide.html", "Prefer a full plan first? The AI Action Plan"),
                ("/ai-for-construction-adelaide.html", "AI for construction teams in Adelaide"),
                ("/how-remote-delivery-works.html", "How we work with clients")],
})


def attr(text):
    return html.escape(text, quote=True)


def head(page):
    url = f"{BASE}/{page['file']}"
    service = page["service"]
    offer = service["offer"]
    spec = {"@type": "UnitPriceSpecification", "priceCurrency": "AUD", **({"minPrice": offer["minPrice"]} if "minPrice" in offer else {}),
            "valueAddedTaxIncluded": False, "description": offer["description"]}
    if offer.get("unit"):
        spec["unitText"] = offer["unit"]
    blocks = [
        {"@context": "https://schema.org", "@type": ["LocalBusiness", "ProfessionalService"], "@id": BASE + "/#business", "name": "Essetech"},
        {"@context": "https://schema.org", "@type": "Service", "name": service["name"], "url": url,
         "provider": {"@type": "LocalBusiness", "@id": BASE + "/#business", "name": "Essetech", "url": BASE + "/"},
         "areaServed": service.get("areaServed", [{"@type": "City", "name": "Adelaide"}, {"@type": "Country", "name": "Australia"}]),
         "description": service["description"], "serviceType": service["type"],
         **({"alternateName": service["alternateName"]} if "alternateName" in service else {}),
         "offers": {"@type": "Offer", "priceCurrency": "AUD", "availability": "https://schema.org/InStock", "priceSpecification": spec}},
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in page["faq"]]},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": page["crumb"], "item": url}]},
    ]
    if "minPrice" not in offer:
        blocks[1]["offers"] = {"@type": "Offer", "url": url, "description": offer["description"]}
    ld = "\n".join('    <script type="application/ld+json">%s</script>' % json.dumps(b, ensure_ascii=False, separators=(",", ":")) for b in blocks)
    title, desc = attr(page["title"]), attr(page["description"])
    return f'''<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    <meta name="description" content="{desc}">
    <meta name="robots" content="index, follow">
    <meta name="author" content="Essetech">
    <meta name="geo.region" content="AU-SA">
    <meta name="geo.placename" content="Adelaide">
    <link rel="canonical" href="{url}">
    <meta property="og:title" content="{title}">
    <meta property="og:description" content="{desc}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{BASE}/og-image.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:locale" content="en_AU">
    <meta property="og:site_name" content="Essetech">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{title}">
    <meta name="twitter:description" content="{desc}">
    <meta name="twitter:image" content="{BASE}/og-image.png">

{ld}

'''


def main():
    shell = open(SHELL, encoding="utf-8").read()
    styles = shell[shell.index('    <link rel="stylesheet" href="/tailwind.css">'):shell.index("<main")]
    tail = shell[shell.index("    </main>"):]
    for page in PAGES:
        if len(page["title"]) > 60 or len(page["description"]) > 158:
            print("  !! title/description too long on", page["file"], len(page["title"]), len(page["description"]))
        body = page["body"]()
        cta_h2, cta_text, cta_button = page["cta"]
        out = (head(page) + styles + '<main id="main">\n' + body
               + faq(page["faq_title"], page["faq_intro"], page["faq"])
               + cta(cta_h2, cta_text, cta_button)
               + explore(page["explore"]) + related(page["related"]) + "\n" + tail)
        if page["file"] in ["ai-consultant-adelaide.html", "microsoft-copilot-consultant-adelaide.html", "ai-agents-small-business-adelaide.html"]:
            out = out.replace("https://www.essetech.com.au/#contact", "/contact.html?service=ai#contactForm")
        if page.get("contact_url"):
            out = out.replace("https://www.essetech.com.au/#contact", html.escape(page["contact_url"], quote=True))
        open(page["file"], "w", encoding="utf-8").write(out)
        words = len(re.findall(r"\w+", re.sub(r"<[^>]+>", " ", body)))
        print("built %-46s title %d, description %d, about %d words in the body" % (page["file"], len(page["title"]), len(page["description"]), words))

    national = Path("ai-automation-consultant-australia.html")
    content = national.read_text(encoding="utf-8")
    component = ai_fit_check()
    if "<!-- AI FIT CHECK START -->" in content:
        content = re.sub(r"<!-- AI FIT CHECK START -->.*?<!-- AI FIT CHECK END -->", lambda _: component.strip(), content, flags=re.S)
    else:
        content = content.replace('    <section id="what-to-automate-first"', component + '\n    <section id="what-to-automate-first"', 1)
    national.write_text(content, encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
