"""Words and tools for the nine scene pages. Built by scene_pages.py.

House rules: plain words, short sentences, no invented numbers, every outside fact has a source in "sources".
Say "Adelaide businesses". The compliance pages never give legal, broking or AML advice.
"""

UPDATED = "2026-12-28"
CHECKED = "Facts checked 28 December 2026."
ONLY = ["Do you only work in Adelaide?", "No. We work in person across metro Adelaide from Brooklyn Park, and remotely anywhere in Australia."]
WHERE = ["Where", "Brooklyn Park, Adelaide", "On site across metro Adelaide, and remote anywhere in Australia."]
ASD = "https://www.cyber.gov.au/sites/default/files/2026-10/Annual%20Cyber%20Threat%20Report%202025-26.pdf"

PAGES = {}

# ------------------------------------------------------------------ cyber insurance
PAGES["cyber"] = {
    "slug": "cyber-insurance-readiness-adelaide",
    "tone": "dark",
    "title": "Cyber Insurance Readiness Adelaide | Essetech",
    "og": "Cyber insurance readiness in Adelaide: have the proof before it pours",
    "desc": "Cyber insurance renewal in Adelaide? We check MFA, backups, EDR and email security, fix the gaps and build a dated evidence pack for your broker.",
    "service": ["Cyber insurance readiness", "Security evidence packs", "SMB1001 readiness"],
    "card": ["Cyber insurance readiness", "The controls and the proof, ready for renewal"],
    "cta": ["Book a free outside check", "/contact.html"],
    "hero": {
        "kw": "Cyber insurance readiness in Adelaide",
        "hook": ["Have the proof", "before it pours."],
        "lede": "Your insurer will ask what you have in place. We check it, fix the gaps and hand you dated proof to give your broker.",
        "alt": "A clear umbrella with an orange handle standing in the rain on a flooded salt lake, keeping a tied stack of papers dry",
        "cut": True, "fx": "rain", "tint": "0.80,0.86,0.95",
        "vars": {"sky": "#42556c", "ms": ".86", "px": ".8", "hd": "7.3vw"},
    },
    "answer": {
        "q": "What do you need for a cyber insurance renewal?",
        "a": "Most cyber insurance forms ask about multi-factor login, backups nobody can tamper with, threat detection on every computer, staff phishing tests and email security. You need those controls working, and dated proof that they are. Essetech checks each one for Adelaide businesses, fixes the gaps and builds the evidence pack.",
        "more": ["Your answers have to match your systems. Say the form claims every login has a second step, and one old admin account doesn’t. You want to find that before you sign. We do the technical work. Your broker places the policy."],
    },
    "tool": """<section class="band ink" id="tool"><canvas class="fx" data-fx="rain" data-tint="0.72,0.80,0.95" aria-hidden="true"></canvas><div class="wrap tool tri" data-tool="evidence"><div class="h"><h2 class="rv">What could you prove today?</h2><p class="sub rv" style="--d:1">Tick what you could show with a dated screenshot or report. Tick all eight and the rain stops. Nothing you tick leaves this page.</p>
</div>
<div class="panel rv w"><ul class="ticks">
<li><label><input type="checkbox" data-name="multi-factor login"><i></i>Every login needs a second step, admins included</label></li>
<li><label><input type="checkbox" data-name="protected backups"><i></i>Backups can’t be changed or deleted by a daily account</label></li>
<li><label><input type="checkbox" data-name="a tested restore"><i></i>We have restored from backup and written down the date</label></li>
<li><label><input type="checkbox" data-name="threat detection (EDR)"><i></i>Every computer runs threat detection (EDR) that reports in</label></li>
<li><label><input type="checkbox" data-name="phishing tests"><i></i>Staff have had a phishing test, with results</label></li>
<li><label><input type="checkbox" data-name="software updates"><i></i>Security updates go on quickly, and we can show it</label></li>
<li><label><input type="checkbox" data-name="email spoofing protection"><i></i>Inboxes are asked to refuse fake email from our domain</label></li>
<li><label><input type="checkbox" data-name="a response plan"><i></i>There is a written plan for the day something goes wrong</label></li>
</ul></div>
<div class="d"><p class="num" style="margin:38px 0 0"><span data-n>0</span><span style="opacity:.5"> of 8</span></p><p class="sub" data-msg aria-live="polite" style="margin-top:16px;min-height:4.8em"></p>
<div class="acts"><a class="b b-fire" data-mail href="mailto:support@essetech.com.au"><span>Send us your gaps</span></a></div><p class="fine">Opens a draft in your own email. You choose whether to send it.</p></div>
</div></section>""",
    "focus": {
        "h": "The six things we check",
        "items": [
            ["Multi-factor login", "Staff, admin and remote accounts should all ask for a second step. We test every group, because one forgotten account is enough."],
            ["Protected backups", "Could the account that runs your day delete your backups too? We check, then test that a restore works."],
            ["Threat detection", "Endpoint detection and response (EDR) watches each computer for trouble. It has to be installed, reporting and on every machine people use."],
            ["Phishing tests", "We run a test or review the ones you have, so you can show your staff have been tested and when."],
            ["Email security", "We check SPF, DKIM and <a href=\"/dmarc-email-security-adelaide\">DMARC</a>, the three records that make your domain hard to fake."],
            ["The evidence pack", "Screenshots, exports and notes, each with a date, so your broker can see what was true on the day we checked."],
        ],
    },
    "moment": {"h": "Keep your papers dry.", "p": "Every item in your pack carries a date, where it came from and a plain note about what it shows.", "alt": "Rain running off a clear umbrella above a dry, tied stack of papers"},
    "steps": {"h": "From renewal letter to ready", "items": [
        ["We look from outside, free", "We check what anyone can see: whether your domain can be faked, and which services are open to the internet."],
        ["We check inside", "Send us your insurer’s form. We match each technical question to a control and list every gap."],
        ["We fix it and date it", "We close the gaps we can, write down what is left, and build the pack for you and your broker."],
    ]},
    "facts": [
        ["Average reported cost", "$93,500", f"What Australian businesses said each cybercrime report cost them in 2025–26, up 16 per cent. <a href=\"{ASD}\" rel=\"noopener\">Australian Signals Directorate</a>."],
        ["SMB1001", "Free to use from 1 January 2027", "A cyber security standard with levels. The standard is free. Certification is separate and has a fee."],
        ["Our part", "Controls and evidence", "Your broker places the policy. Your lawyer handles legal questions."],
        WHERE,
    ],
    "faq_sub": "What Adelaide businesses ask us before a renewal.",
    "faqs": [
        ["What does a cyber insurance form ask?", "It varies by insurer. Chubb Australia’s form for businesses with $50 million to $700 million in revenue asks about multi-factor login on email and admin access, offline or immutable backups, how many computers run EDR, phishing training and SPF. Yours may differ, so ask your broker for the exact form."],
        ["Can you work from our insurer’s questionnaire?", "Yes. Send it to us. We match each technical question to a control and tell you what evidence we can produce."],
        ["Do you sell the insurance?", "No. We do the technical work and the evidence. Your broker places the policy and talks to the insurer."],
        ["Is SMB1001 certification free from January 2027?", "The standard is. Dynamic Standards International says SMB1001 becomes free to use from 1 January 2027. Certification is run separately by CyberCert and still has a listed fee."],
        ["Is the Essential Eight still current?", "Yes, though it now has a successor. In October 2026 the Australian Signals Directorate released the Essentials series, which grew out of the Essential Eight. It says earlier work carries forward, but old maturity ratings don’t convert automatically."],
        ["What does the free outside check cover?", "What the public can see: whether your domain can be faked, and which services are open to the internet. It is a starting point. The full check happens inside your systems."],
        ["How long should we allow before renewal?", "Start as soon as you have the date. Turning on multi-factor login can be quick. Replacing backups or rolling out EDR takes longer, and we tell you which is which after the first check."],
        ["Is this legal advice?", "No. This is technical work and evidence. A lawyer should answer legal questions about your policy."],
        ONLY,
    ],
    "call": {"h": "Renewal coming up?", "p": "Tell us the date and send the form if you have it. We’ll tell you plainly what we can see from outside, then talk through the rest."},
    "see_h": "Close the next gap",
    "see": ["dmarc", "m365", "aml", "app17"],
    "also": [["Cybersecurity in Adelaide", "/cybersecurity-adelaide.html"], ["Essential Eight", "/essential-eight-adelaide.html"], ["ASD Essentials and Microsoft 365", "/asd-essentials-microsoft-365-adelaide.html"], ["Fractional IT manager", "/fractional-it-manager-adelaide.html"]],
    "sources": [["Australian Signals Directorate: Annual Cyber Threat Report 2025–26", ASD], ["Australian Signals Directorate: Essentials series questions", "https://www.cyber.gov.au/sites/default/files/2026-10/ASD%20Essentials%20overview%20-%20Frequently%20asked%20questions.pdf"], ["Dynamic Standards International: SMB1001", "https://dsi.org/mission"], ["Chubb Australia: cyber proposal form", "https://www.chubb.com/content/dam/chubb-sites/chubb-com/au-en/business/cyber-insurance/documents/pdf/cyber-erm-standard-proposal-form.pdf"]],
    "checked": CHECKED + " Insurer forms differ, so confirm the current questions with your broker.",
}

# ------------------------------------------------------------------ AML
PAGES["aml"] = {
    "slug": "aml-tranche-2-it-setup-adelaide",
    "tone": "light",
    "title": "AML Tranche 2 IT Setup for Adelaide Firms | Essetech",
    "og": "AML Tranche 2 IT setup in Adelaide: locked away, easy to find",
    "desc": "AML Tranche 2 IT setup for Adelaide agents, conveyancers, lawyers, accountants and jewellers. Safe ID intake, locked records and 7-year keep dates.",
    "service": ["AML Tranche 2 IT setup", "Secure client ID intake", "Microsoft Purview retention"],
    "card": ["AML Tranche 2 IT setup", "Client IDs locked away and easy to find"],
    "cta": ["Book a free readiness call", "/contact.html"],
    "hero": {
        "kw": "AML Tranche 2 IT setup in Adelaide",
        "hook": ["Locked away.", "Easy to find."],
        "lede": "Client IDs don’t belong in an inbox. We give them a safe way in, a locked home in Microsoft 365 and a date to keep them until.",
        "alt": "A tall steel cabinet of locked drawers standing between vineyard rows at dawn, with one drawer open and glowing orange",
        "fx": "mist", "tint": "0.90,0.90,0.94",
        "vars": {"sky": "#8d9db9", "ms": "1", "px": ".85", "hd": "8.3vw", "hm": "13.2vw"},
    },
    "answer": {
        "q": "What IT do you need for AML Tranche 2?",
        "a": "You need a safe way to collect identity details, a locked place for customer records, the right keep-until date on each one, and a quick way to hand them over if AUSTRAC asks. Essetech sets that up in Microsoft 365 for Adelaide agents, conveyancers, lawyers, accountants and jewellers.",
        "more": ["The rules have applied to newly covered businesses since 1 July 2026. We do the technical side only. Your AML adviser or lawyer owns the program and decides what the rules ask of you."],
    },
    "tool": """<section class="band ink" id="tool"><div class="wrap tool tri" data-tool="drawers"><div class="h"><h2 class="rv">When does the seven years start?</h2><p class="sub rv" style="--d:1">It depends on the record. Open a drawer.</p>
</div>
<div class="w"><div class="wall rv" role="group" aria-label="Record types">
<button type="button" aria-pressed="true" data-t="Customer checks" data-d="Keep them for seven years from the day the relationship ends, or from the day a one-off job is finished.">Customer checks</button>
<button type="button" aria-pressed="false" data-t="Transaction records" data-d="Seven years from the day the record is created.">Transaction records</button>
<button type="button" aria-pressed="false" data-t="Papers a client gives you" data-d="For documents about a transaction, seven years from the day you receive them.">Papers a client gives you</button>
<button type="button" aria-pressed="false" data-t="Your AML program" data-d="Seven years from when a record stops being relevant to showing you followed the rules.">Your AML program</button>
<button type="button" aria-pressed="false" data-t="Copies of passports" data-d="The AML/CTF Act doesn’t ask you to keep copies. It asks for a record of what you checked and the details you were given. Talk to your adviser before you change what you keep.">Copies of passports</button>
<button type="button" aria-pressed="false" data-t="Reports to AUSTRAC" data-d="Suspicious matters are due within 3 business days, or 24 hours if terrorism financing is suspected. Cash of $10,000 or more is due within 10 business days.">Reports to AUSTRAC</button>
</div>
<p class="sub" data-drawer aria-live="polite" style="min-height:8.2em;color:#fff"><b>Customer checks</b> Keep them for seven years from the day the relationship ends, or from the day a one-off job is finished.</p></div>
<div class="d"><label class="fld" for="ended" style="margin-top:26px">When did the relationship or job end?</label><input class="inp" id="ended" type="date" value="2026-12-18" style="max-width:300px"><p class="sub" style="margin-top:22px">Keep the customer checks until</p><p class="num" data-until aria-live="polite" style="font-size:clamp(2rem,4vw,3.6rem);margin:8px 0 0">18 December 2033</p>
<p class="fine">A guide from AUSTRAC’s general rule. Your adviser confirms the date for each file.</p></div>
</div></section>""",
    "focus": {
        "h": "What we set up",
        "items": [
            ["A safe way in", "Clients upload ID through one controlled link. Nobody has to email a passport photo again."],
            ["A locked library", "SharePoint, set so only the people handling the file can open it, with a named owner."],
            ["Inbox clean-up", "We find identity documents already sitting in mailboxes and move them somewhere locked."],
            ["Keep-until dates", "Microsoft Purview can hold each record from the right starting day. A flat seven years from upload could delete a customer check too early."],
            ["A quick handover", "Pull one customer’s file, with its dates, without digging through email. We test it before you need it."],
            ["Upkeep", "People leave and folders fill up. We check that the way in, the locks and the dates still work."],
        ],
    },
    "moment": {"h": "One key. One drawer.<br>One file.", "p": "When somebody asks for a record from three years ago, you open one place and it’s there.", "alt": "A steel drawer with a key in its lock, open to show a row of orange record cards"},
    "steps": {"h": "How we get you there", "items": [
        ["A free readiness call", "Tell us who collects ID today, where it lands and who can open it. We say plainly where the IT gaps are."],
        ["We lock the way in", "We build the upload path and the library, move ID out of email, and limit who can see it."],
        ["We set the dates and test", "We set the keep-until rules your adviser confirms, test a handover, and keep it all working."],
    ]},
    "facts": [
        ["In force since", "1 July 2026", "When the rules began for newly covered businesses. <a href=\"https://www.austrac.gov.au/news-and-media/article/new-reporting-regime-now-force\" rel=\"noopener\">AUSTRAC</a>."],
        ["Enrol within", "28 days", "Counted from when you first provide a covered service."],
        ["Our part", "The technical setup", "We don’t write your AML/CTF program or do your customer checks."],
        WHERE,
    ],
    "faq_sub": "What Adelaide firms ask about the IT side.",
    "faqs": [
        ["When did AML Tranche 2 start?", "The rules began on 1 July 2026 for newly covered businesses. AUSTRAC says you enrol within 28 days of first providing a covered service."],
        ["Who does Tranche 2 cover?", "AUSTRAC lists real estate professionals including buyer’s agents and property developers, plus lawyers, conveyancers, accountants, trust and company service providers, and dealers in precious metals and stones. It is the service that counts, so confirm yours with AUSTRAC or your adviser."],
        ["Must we keep copies of passports and licences?", "Not under the AML/CTF Act. AUSTRAC says you keep a record of what you did to identify the customer and the details they gave you, such as the passport details. Another law may still require copies, so ask your adviser first."],
        ["When does the seven years start?", "It depends on the record. Customer checks run seven years from the end of the relationship, or from finishing a one-off transaction. Transaction records run from the day they’re created. Documents a customer gives you about a transaction run from the day you receive them."],
        ["Is every jeweller covered?", "No. AUSTRAC covers sales or purchases of precious metals, stones or products worth $10,000 or more when that amount is paid in physical cash, virtual assets or both, including linked payments. A sale paid only by card or bank transfer isn’t covered."],
        ["Why get IDs out of email?", "Email is easy to forward and hard to lock down. If someone breaks into one mailbox, every passport photo in it goes with them. One locked library is easier to protect and to search."],
        ["What does Microsoft Purview do?", "Purview is the part of Microsoft 365 that labels records and controls how long they’re kept. We use it so access and dates are settings, and nobody has to remember them."],
        ["Do you write our AML/CTF program?", "No. Your AML adviser or lawyer owns the program and your customer checks. We build and look after the IT around the records."],
        ["Is this legal or compliance advice?", "No. This is technical IT and record-keeping setup only."],
        ONLY,
    ],
    "call": {"h": "Where do your client IDs live today?", "p": "Tell us your profession and how clients send ID now. We’ll say plainly what the IT setup would involve."},
    "see_h": "Lock down the rest",
    "see": ["m365", "app17", "dmarc", "cyber"],
    "also": [["Microsoft 365 support", "/microsoft-365-support-adelaide.html"], ["Cybersecurity in Adelaide", "/cybersecurity-adelaide.html"], ["IT consulting", "/it-consulting-adelaide.html"], ["Fractional IT manager", "/fractional-it-manager-adelaide.html"]],
    "sources": [["AUSTRAC: new reporting regime now in force", "https://www.austrac.gov.au/news-and-media/article/new-reporting-regime-now-force"], ["AUSTRAC: record keeping", "https://www.austrac.gov.au/industry-and-business/obligations-and-guidance/your-amlctf-program/develop-your-amlctf-programs/record-keeping/record-keeping-overview"], ["AUSTRAC: Tranche 2 obligations factsheet", "https://www.austrac.gov.au/sites/default/files/2025-07/AMLCTF_obligations_factsheet_for_tranche_2_REs.pdf"], ["AUSTRAC: precious metals, stones and products", "https://www.austrac.gov.au/new-austrac/designated-services-newly-regulated-entities/precious-metals-stones-and-products-designated-services"]],
    "checked": CHECKED + " Confirm your duties with AUSTRAC’s guidance and your AML adviser.",
}

# ------------------------------------------------------------------ Microsoft 365
PAGES["m365"] = {
    "slug": "microsoft-365-licence-and-sharepoint-audit-adelaide",
    "tone": "light",
    "title": "Microsoft 365 Licence Audit Adelaide | Essetech",
    "og": "Microsoft 365 licence audit in Adelaide: stop paying for empty chairs",
    "desc": "Microsoft 365 licence and SharePoint audit for Adelaide firms with 15 to 80 staff. Find unused licences and files shared too widely. Free renewal check.",
    "service": ["Microsoft 365 licence audit", "SharePoint permissions audit", "Copilot readiness"],
    "card": ["Microsoft 365 licence audit", "Stop paying for empty chairs"],
    "cta": ["Book a free renewal check", "/contact.html"],
    "hero": {
        "kw": "Microsoft 365 licence and SharePoint audit in Adelaide",
        "hook": ["Stop paying for", "empty chairs."],
        "lede": "We find the licences nobody uses and the files too many people can open. Then we fix both.",
        "alt": "Hundreds of empty black office chairs in rows across a dry salt lake at dawn, with one orange chair among them",
        "center": True, "fx": "dust", "tint": "0.98,0.93,0.88",
        "vars": {"sky": "#728daf", "ms": "1", "px": ".6", "py": "1", "hd": "7.4vw", "hm": "11.4vw"},
    },
    "answer": {
        "q": "How do you cut a Microsoft 365 bill?",
        "a": "Start with licences nobody uses: people who left, duplicate accounts and plans bigger than the job. Then check who can open what in SharePoint, because Copilot can show a person any file they already have access to. Essetech does both for Adelaide businesses with 15 to 80 staff.",
        "more": ["Microsoft raised the list price of many plans on 1 July 2026. You pay the new price from your first renewal after that date, so renewal is the time to count the chairs."],
    },
    "tool": """<section class="band ink" id="tool"><div class="wrap" data-tool="chairs"><div class="tool"><div><h2 class="rv">Count your empty chairs</h2><p class="sub rv" style="--d:1">Use the figures from your own invoice. The orange chairs are the ones you pay for and nobody sits in.</p>
<p class="num" data-total aria-live="off" style="margin:34px 0 0;color:#ff7d5f">$0</p><p class="sub" style="margin-top:10px">a year for licences nobody uses</p></div>
<div class="panel rv"><div class="lab"><label for="seats">Licences you pay for</label><output data-seats>40</output></div><input type="range" id="seats" name="seats" min="10" max="100" value="40">
<div class="lab" style="margin-top:18px"><label for="idle">Sitting empty</label><output data-idle>5</output></div><input type="range" id="idle" name="idle" min="0" max="20" value="5">
<label class="fld" for="price" style="margin-top:22px">Price for each licence, each month ($)</label><input class="inp" id="price" name="price" type="number" inputmode="decimal" min="0" max="200" step="0.5" value="20"><p class="fine">The numbers shown are an example. Your invoice has the real ones.</p></div></div>
<div class="chairs" aria-hidden="true"></div></div></section>""",
    "focus": {
        "h": "Where the waste and the risk hide",
        "items": [
            ["People who left", "The person went. Their licence often stayed. We check last sign-in against your licence list."],
            ["Plans too big for the job", "A shared mailbox on a full licence, or a top plan for someone who only reads email."],
            ["Your renewal date", "We line the clean-up up with your renewal, so the new price only applies to the seats you keep."],
            ["Files shared with everyone", "Old project sites, open links and guests who finished months ago. We list them and close them."],
            ["Copilot and Shadow AI", "Copilot can surface any file a person can already open. We fix the access first, then look at the public AI tools your staff already use."],
        ],
    },
    "moment": {"h": "Somebody left. The bill didn’t.", "p": "You get a plain list: keep, drop or change. Nothing in your system moves until you say yes.", "alt": "One orange office chair in front of rows of empty black chairs on a dry lake bed"},
    "steps": {"h": "Three steps to a smaller bill", "items": [
        ["A free renewal check", "Tell us your renewal date, how many staff you have, and whether anyone uses Copilot or other AI tools."],
        ["We audit licences and sharing", "We list every licence, when it was last used, and which SharePoint sites are open to too many people."],
        ["You approve, we fix", "We drop or change the licences you pick, close the sharing, and set a simple check so it stays tidy."],
    ]},
    "facts": [
        ["Prices changed", "1 July 2026", "You pay the new price from your first renewal after that date. <a href=\"https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates\" rel=\"noopener\">Microsoft</a>."],
        ["Who it’s for", "15 to 80 staff", "Big enough to have spare licences and old sharing links."],
        ["What you get", "Keep, drop or change", "One written list, before anyone touches your system."],
        WHERE,
    ],
    "table": {"h": "What went up on 1 July 2026", "sub": "Microsoft’s US list prices, per person per month, for plans that include Teams. Australian prices differ, so check your own quote.",
        "head": ["Plan", "Before (US$)", "From 1 July 2026 (US$)"],
        "rows": [["Business Basic", "6.00", "7.00"], ["Business Standard", "12.50", "14.00"], ["Business Premium", "22.00", "22.00, no change"], ["Apps for Business", "8.25", "10.00"], ["Microsoft 365 E3", "36.00", "39.00"], ["Microsoft 365 E5", "57.00", "60.00"]]},
    "faq_sub": "What people ask before a Microsoft 365 renewal.",
    "faqs": [
        ["Did Business Premium go up?", "No. Microsoft’s July 2026 list keeps Business Premium at US$22 per person a month. Business Basic went from US$6 to US$7 and Business Standard from US$12.50 to US$14. These are US list prices, so check your Australian quote."],
        ["When do we start paying more?", "At your first renewal after 1 July 2026. Microsoft says that applies to monthly and annual billing. If you have already renewed since then, you’re on the new price now."],
        ["What do we get for the higher price?", "Microsoft lists an extra 50 GB of email storage, link checking at the moment someone clicks, and Copilot Chat improvements for Business Basic and Business Standard. Paid Copilot licences weren’t part of the price change."],
        ["Will the saving pay for the clean-up?", "It may. It depends how many licences are sitting unused, and we can only tell you once we have looked. We won’t guess a figure first."],
        ["What is Shadow AI?", "Staff using AI tools the business hasn’t approved, often with real business files. We find out what is in use and help you set simple rules."],
        ["Why does SharePoint sharing matter for Copilot?", "Copilot uses the files a person can already open. If the payroll folder is shared with everyone, Copilot can show it to everyone. So we fix access first."],
        ["What does the free renewal check cover?", "Your renewal date, licence count, obvious unused licences, and whether sharing or AI tools need a closer look."],
        ["Do you change anything without asking?", "No. You get the written list first, and we only act on what you approve."],
        ONLY,
    ],
    "call": {"h": "When do you renew?", "p": "Send us the date and your staff numbers. We’ll tell you what a licence and sharing audit would cover."},
    "see_h": "While you’re in there",
    "see": ["dmarc", "aml", "cyber", "app17"],
    "also": [["Microsoft Copilot setup", "/microsoft-copilot-consultant-adelaide.html"], ["Microsoft 365 support", "/microsoft-365-support-adelaide.html"], ["AI consultant", "/ai-consultant-adelaide.html"], ["Fractional IT manager", "/fractional-it-manager-adelaide.html"]],
    "sources": [["Microsoft: 2026 pricing and packaging updates", "https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates"], ["Microsoft: pricing questions and answers", "https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates-faq"]],
    "checked": CHECKED + " Microsoft prices vary by plan, country and agreement. Your invoice or reseller has your real price.",
}

# ------------------------------------------------------------------ DMARC
PAGES["dmarc"] = {
    "slug": "dmarc-email-security-adelaide",
    "tone": "light",
    "title": "DMARC Email Security Adelaide | Essetech",
    "og": "DMARC in Adelaide: nobody else posts as you",
    "desc": "Can someone send fake invoices from your domain? Check yours free in seconds, then let Essetech set up DMARC, SPF and DKIM without losing real mail.",
    "service": ["Managed DMARC", "SPF and DKIM setup", "BIMI setup"],
    "card": ["DMARC email security", "Stop fake email in your name"],
    "cta": ["Get my domain locked", "/contact.html"],
    "hero": {
        "kw": "DMARC email security in Adelaide",
        "hook": ["Nobody else", "posts as you."],
        "lede": "Anyone can type your address on a fake invoice. We set your domain up so inboxes can spot the fake, and your real mail still gets through.",
        "alt": "An old rusted letterbox in a misty paddock at dawn holding one cream envelope sealed with orange wax",
        "cta": ["Check my domain now", "#tool"],
        "cut": True, "fx": "mist", "tint": "0.93,0.92,0.92",
        "vars": {"sky": "#aeb5c5", "ms": ".92", "px": ".85", "hd": "8vw", "hm": "13vw"},
    },
    "answer": {
        "q": "What does DMARC do?",
        "a": "DMARC tells other inboxes what to do with email that claims to come from your domain but can’t prove it. Set properly, it asks them to refuse the fakes. Essetech sets it up for Adelaide businesses in stages, so your own invoices, bookings and newsletters keep arriving.",
        "more": ["It covers mail that uses your exact domain. It can’t stop a lookalike name, or a real mailbox someone has broken into. Those need staff checks and strong logins, and we can help with both."],
    },
    "tool": """<section class="band ink" id="tool"><div class="wrap tool" data-tool="dns"><div><h2 class="rv">Can someone post as you?</h2><p class="sub rv" style="--d:1">Type your domain. We read its public records live and tell you what they say.</p>
<form class="rv" style="--d:2;margin-top:32px" novalidate><label class="fld" for="domain">Your domain</label><div class="row"><input class="inp" id="domain" name="domain" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="yourbusiness.com.au"><button class="b b-fire" type="submit"><span>Check it</span></button></div></form>
<p class="fine">This looks up public records through Cloudflare’s DNS service. We don’t save the domain you type.</p></div>
<div class="panel rv" data-out aria-live="polite" style="min-height:330px"><p class="verdict" style="margin-top:0">Three records decide it.</p><ul class="res"><li><span class="st" style="background:#33415f">1</span><b>SPF</b><span class="t">The list of services allowed to send your mail.</span></li><li style="--i:1"><span class="st" style="background:#33415f">2</span><b>DKIM</b><span class="t">A signature that shows the message is yours.</span></li><li style="--i:2"><span class="st" style="background:#33415f">3</span><b>DMARC</b><span class="t">What inboxes should do when neither one matches.</span></li></ul></div></div></section>""",
    "focus": {
        "h": "How we lock it without losing mail",
        "items": [
            ["Find every sender", "Microsoft 365, your accounting software, bookings, newsletters. We list everything that sends as you."],
            ["Fix SPF and DKIM", "Each real sender gets set up properly, so it passes before we tighten anything."],
            ["Watch first", "We start with p=none and a reporting address. You see who is sending, and nothing gets blocked."],
            ["Tighten in stages", "Then quarantine, then reject where it suits how you use email. We check your real mail at each step."],
            ["Your logo in the inbox", "Once DMARC is enforced, BIMI can show your logo in some inboxes. Gmail also needs a paid certificate."],
            ["Read the reports", "New tools turn up all the time. We read the reports, so a new payroll system doesn’t vanish into junk."],
        ],
    },
    "moment": {"h": "Sealed means it’s from you.", "p": "A fake can copy your logo, your wording and your bank detail layout. It can’t copy your signature key.", "alt": "A cream envelope sealed with orange wax resting on the lid of a rusted letterbox"},
    "steps": {"h": "From open door to sealed", "items": [
        ["Check your domain, free", "Use the checker on this page, or send us the domain and we’ll read it with you."],
        ["We line up your real senders", "We fix SPF and DKIM for Microsoft 365 and everything else that sends as you."],
        ["We tighten, then keep watch", "We move the policy up in stages, confirm your mail still arrives, and keep reading the reports."],
    ]},
    "facts": [
        ["Big senders must have it", "Over 5,000 a day", "Gmail and Outlook both ask for SPF, DKIM and DMARC at that volume. <a href=\"https://support.google.com/mail/answer/81126?hl=en\" rel=\"noopener\">Google</a>."],
        ["Allow at least", "Two months", "The current standard suggests a month watching, then as long on quarantine, before reject."],
        ["Lookalike domains", "More than 400", f"Used in one campaign copying Australian construction companies. <a href=\"{ASD}\" rel=\"noopener\">ASD report</a>."],
        WHERE,
    ],
    "table": {"h": "What your setting means", "sub": "Your DMARC record has a part that starts with p=. This is what each one asks for.",
        "head": ["Your record says", "What inboxes are asked to do", "What that means for you"],
        "rows": [["No DMARC record", "Nothing. Each inbox decides alone.", "The door is open"], ["p=none", "Deliver as normal. Send reports, if you gave an address.", "You can see fakes, and they still arrive"], ["p=quarantine", "Treat failing mail as suspicious.", "Fakes should land in junk"], ["p=reject", "Refuse failing mail.", "Fakes should be turned away, though each inbox has the final say"]]},
    "faq_sub": "DMARC without the jargon.",
    "faqs": [
        ["Will DMARC stop every fake invoice?", "No. It covers mail that uses your own domain. It doesn’t stop a lookalike domain, or mail from a real mailbox someone has broken into. Always confirm new bank details by phone, on a number you already had."],
        ["What makes an email fail DMARC?", "It fails when neither SPF nor DKIM passes for your domain. One matching pass is enough. That is why we set up both: if one breaks when mail is forwarded, the other can still carry it."],
        ["What is the difference between no DMARC and p=none?", "With no record, there is no policy at all. With p=none you ask inboxes to deliver mail as normal, and you get reports if the record includes a reporting address. Neither one asks anyone to stop a fake."],
        ["Why not go straight to p=reject?", "If a real sender isn’t set up yet, you could block your own invoices or bookings. The current standard also advises care where staff post to mailing lists. So we watch first and tighten in stages."],
        ["How long does it take?", "Allow at least two months as a guide. The current DMARC standard suggests at least a month at p=none, then as long at p=quarantine, before p=reject."],
        ["Do we need a trademark to show our logo with BIMI?", "Not always. Gmail needs DMARC set to quarantine or reject, plus a mark certificate. A Verified Mark Certificate needs a registered trademark and adds a tick in Gmail. A Common Mark Certificate can suit a logo that isn’t trademarked."],
        ["Will our Microsoft 365 mail still arrive?", "That is the point of doing it in stages. We set up Microsoft 365 and your other senders first, then check real mail at each step."],
        ["Do you keep watching afterwards?", "Yes, if you’d like us to. New tools that send email turn up often, and the reports show them before they become a problem."],
        ONLY,
    ],
    "call": {"h": "Close the door properly.", "p": "Send us the domain. We’ll tell you what we see and what a safe move would involve."},
    "see_h": "The other doors",
    "see": ["cyber", "m365", "aml", "app17"],
    "also": [["Cybersecurity in Adelaide", "/cybersecurity-adelaide.html"], ["Essential Eight", "/essential-eight-adelaide.html"], ["Microsoft 365 support", "/microsoft-365-support-adelaide.html"], ["IT consulting", "/it-consulting-adelaide.html"]],
    "sources": [["RFC 9989: the current DMARC standard, May 2026", "https://www.rfc-editor.org/rfc/rfc9989.txt"], ["Google: email sender guidelines", "https://support.google.com/mail/answer/81126?hl=en"], ["Microsoft: Outlook’s rules for high-volume senders", "https://techcommunity.microsoft.com/blog/microsoftthreatprotectionblog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730"], ["Google: set up BIMI", "https://knowledge.workspace.google.com/admin/security/set-up-bimi?hl=en"], ["Australian Signals Directorate: Annual Cyber Threat Report 2025–26", ASD]],
    "checked": CHECKED + " The checker reads live public records. It can’t see every DKIM name or tell whether a sender list is complete.",
}

# ------------------------------------------------------------------ APP 1.7
def _q(i, text):
    return (f'<fieldset class="yn"><legend>{text}</legend><div class="o">'
            + "".join(f'<label><input type="radio" name="q{i}" value="{v}"><span>{t}</span></label>' for v, t in (("yes", "Yes"), ("no", "No"), ("unsure", "Not sure")))
            + "</div></fieldset>")


PAGES["app17"] = {
    "slug": "automated-decision-transparency-adelaide",
    "tone": "dark",
    "title": "APP 1.7 Decision Transparency Adelaide | Essetech",
    "og": "APP 1.7 in Adelaide: open the black box",
    "desc": "APP 1.7 has applied since 10 December 2026. We find the software that helps decide things about people and keep the list current. Adelaide based.",
    "service": ["Automated decision transparency", "APP 1.7 software inventory", "AI register upkeep"],
    "card": ["Automated decision transparency", "Open the black box before someone asks"],
    "cta": ["Check one tool free", "/contact.html"],
    "hero": {
        "kw": "Automated decision transparency in Adelaide (APP 1.7)",
        "hook": ["Open the", "black box."],
        "lede": "If software helps decide things about people, your privacy policy may now have to say so. We find it and write it down.",
        "alt": "A clear glass cube on a sea cliff showing the brass gears inside, with one orange gear",
        "veil": True, "fx": "mist", "tint": "0.80,0.86,0.93",
        "vars": {"sky": "#a6bdd6", "ms": ".84", "px": ".85", "hd": "9.4vw", "hm": "16.4vw"},
    },
    "answer": {
        "q": "What does APP&nbsp;1.7 ask you to do?",
        "a": "Since 10 December 2026, your privacy policy may need to explain when software makes, or plays a direct part in, a decision that could significantly affect someone, using their personal information. Essetech finds that software for Adelaide organisations and keeps the list current. Your lawyer approves the wording.",
        "more": ["It covers organisations bound by the Privacy Act, and decisions made from that date, even if the system is older. The law’s own test is whether a program makes the decision, or does something “substantially and directly related” to making it."],
    },
    "tool": f"""<section class="band ink" id="tool"><div class="wrap tool" data-tool="box"><div><h2 class="rv">Open one box</h2><p class="sub rv" style="--d:1">Think of one tool you use. Four answers and you can see inside.</p>
<div class="swap rv" style="--d:2;margin-top:34px"><img src="/scenes/img/app17-scene-1440.webp" width="1440" height="960" alt="" loading="lazy"><img class="top" src="/scenes/img/app17-black-1440.webp" width="1440" height="960" alt="" loading="lazy"></div></div>
<form class="panel rv">{_q(1, "Does the Privacy Act apply to your organisation?")}{_q(2, "Does the tool make a decision, or do something directly tied to making it?")}{_q(3, "Could that decision seriously affect someone’s rights or interests?")}{_q(4, "Does the tool use that person’s personal information?")}<p class="verdict" data-out aria-live="polite" style="font-size:clamp(1.2rem,1.7vw,1.5rem);line-height:1.25;min-height:5em">4 more to answer.</p><p class="fine">A sorting aid. It isn’t legal advice, and your answers stay on this page.</p></form></div></section>""",
    "focus": {
        "h": "What we do, and keep doing",
        "items": [
            ["Find the software", "Microsoft 365, your CRM, your website, hiring tools, AI. We list what is in use and what it touches."],
            ["Ask what it decides", "Does it approve, rank, price or refuse? Does a person really check the result? We write down the answer."],
            ["Keep the register", "One working list: the tool, the kind of decision, the personal information it uses and who owns it."],
            ["Update the policy", "Your lawyer approves the words. We put them in the privacy policy on your website."],
            ["Check every month", "Tools change quietly. We look again each month and update the list when something moves."],
        ],
    },
    "moment": {"h": "Know which gear turns.", "p": "Somebody will ask why the computer said no. You’ll have the name of the tool, what it looked at and who is responsible for it.", "alt": "Close view of brass and steel gears behind glass, with one bright orange gear in the middle"},
    "steps": {"h": "Start with one tool", "items": [
        ["A free check of one tool", "Pick one. We look at what it does and tell you plainly whether it needs a closer look."],
        ["We build the register", "We work through the rest and write a list your lawyer can review."],
        ["We keep it current", "After sign-off we update your privacy policy page, then check each month for changes."],
    ]},
    "facts": [
        ["In force since", "10 December 2026", "It covers decisions made from that date, even by older systems."],
        ["What the policy covers", "Kinds, not a list of apps", "The kinds of information used and the kinds of decisions made."],
        ["Our part", "The technical facts", "Your lawyer decides whether the rule applies and approves the words."],
        WHERE,
    ],
    "faq_sub": "The rule in plain English.",
    "faqs": [
        ["What must the privacy policy say?", "If the rule applies, three things: the kinds of personal information the programs use, the kinds of decisions made only by programs, and the kinds of decisions where a program does something substantially and directly related to the decision. It goes in the privacy policy itself."],
        ["Does it count if a person makes the final call?", "It can. The privacy regulator says a program that recommends or guides a decision is caught when it is a key factor in the person’s decision. Its example is software that ranks scholarship applications for a panel. Writing up a decision in a word processor isn’t caught."],
        ["Is it only about AI?", "No. The regulator’s guidance includes rule-based programs as well as AI and chatbots. A simple scoring formula can count if the other parts of the test are met."],
        ["We turn over less than $3 million. Are we exempt?", "Often, but not always. The Privacy Act treats a business with annual turnover of $3 million or less as a small business. Exceptions include health service providers holding health information and businesses that trade in personal information. AML/CTF reporting entities are covered for those activities. Ask your lawyer."],
        ["What happens if we ignore it?", "Breaching APP 1.7 can lead to a civil penalty, an infringement notice or a compliance notice. Your lawyer can tell you what that means for you."],
        ["Which tools do you look at?", "Microsoft 365, websites, CRMs, hiring and booking tools, AI tools, and any other system that decides or helps decide something about a person."],
        ["What does the free check cover?", "One tool you choose. We look at what it does with personal information and whether it seems to play a direct part in a decision. It is a technical check."],
        ["Is this legal advice?", "No. We find the software, write down the facts and keep the list current. Your lawyer decides whether the rule applies and approves the wording."],
        ONLY,
    ],
    "call": {"h": "Which tool would you open first?", "p": "Tell us its name and who looks after it. We’ll say plainly what we find."},
    "see_h": "Also worth opening up",
    "see": ["aml", "m365", "cyber", "dmarc"],
    "also": [["Free AI system register template", "/kits/free/ai-system-register-template/"], ["Do it yourself: the Privacy Act ADM kit", "/kits/au-privacy-act-adm-kit/"], ["ISO 42001 AI governance", "/iso-42001-ai-governance-adelaide.html"], ["AI consultant", "/ai-consultant-adelaide.html"], ["Secure AI enablement", "/secure-ai-enablement-adelaide.html"], ["Microsoft Copilot setup", "/microsoft-copilot-consultant-adelaide.html"]],
    "sources": [["Privacy Act 1988, Schedule 1 (APP 1.7 to 1.9)", "https://www.legislation.gov.au/C2004A03712/latest/text"], ["OAIC: APP 1 guidelines", "https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-1-app-1-open-and-transparent-management-of-personal-information"], ["Privacy and Other Legislation Amendment Act 2024", "https://www.legislation.gov.au/C2024A00128/asmade/text"]],
    "checked": CHECKED + " Confirm the current rule with the OAIC and your lawyer before you publish.",
}

# ------------------------------------------------------------------ social ads
FIRST = ["Get my first scene free", "/first-scene"]
AGENCY = ["Ad agency Adelaide", "/ad-agency-adelaide"]
REPORT = "https://datareportal.com/reports/digital-2027-australia"
TIKTOK_AI = "https://ads.tiktok.com/resources/help/article/about-ad-disclaimers-in-tiktok-ads-manager"
FREE = ["What exactly is free?", "One ad scene of about 10 seconds, starring your business. You don’t have to buy anything afterwards."]

PAGES["social"] = {
    "slug": "social-media-ads-adelaide",
    "tone": "dark",
    "title": "Social Media Ads Adelaide | Reels and TikTok | Essetech",
    "og": "Social media ads in Adelaide: too big to scroll past",
    "desc": "Social media ads for Adelaide businesses: Reels, Facebook, TikTok and YouTube Shorts made from your own footage. Your first 10 second scene is free.",
    "service": ["Social media advertising", "Short-form video ads", "Instagram Reels and TikTok ads"],
    "card": ["Social media ads", "Too big to scroll past"],
    "cta": FIRST,
    "hero": {
        "kw": "Social media ads in Adelaide",
        "hook": ["Too big to", "scroll past."],
        "lede": "Short ads for Reels, TikTok, Facebook and Shorts, made from footage you already have. Your first scene is free.",
        "alt": "A phone as tall as a building standing in a field at blue hour, its screen lighting the grass orange",
        "slot": '<div class="slot glass" style="--l:62.96%;--t:10.2%;--w:23.57%;--h:75.6%;--ml:30.4%;--mt:32.75%;--mw:38.8%;--mh:53.8%"><video data-src="/scenes/img/phone-ad.mp4" poster="/scenes/img/phone-ad.webp" muted loop playsinline preload="none" aria-label="One of our own ads playing on the giant phone"></video></div>',
        "fx": "mist", "tint": "0.62,0.70,0.90",
        "vars": {"sky": "#092042", "ms": ".84", "px": ".85", "hd": "8.6vw", "hm": "14.6vw"},
    },
    "answer": {
        "q": "Who makes social media ads in Adelaide?",
        "a": "Essetech does. We’re an ad agency in Brooklyn Park, and we make short vertical ads for Instagram Reels, Facebook, TikTok and YouTube Shorts from your own phone or job footage. We can run them for you too. Your first scene, about 10 seconds, is free.",
        "more": ["AI does a lot of the editing and motion. People come up with the idea and check every cut. If you like the free scene, you get a written price for the rest before any paid work starts."],
    },
    "tool": """<section class="band ink" id="tool"><div class="wrap tool" data-tool="ad"><div><h2 class="rv">Put your name on it</h2><p class="sub rv" style="--d:1">Type your business name and pick what you sell. This is an example, so you can feel how short a good ad is.</p>
<label class="fld rv" for="biz" style="--d:2;margin-top:34px">Your business name</label><input class="inp" id="biz" type="text" maxlength="40" autocomplete="organization" placeholder="Your business">
<p class="fld" id="kind" style="margin-top:26px">What do you sell?</p><div class="chips on-dark" role="group" aria-labelledby="kind"><button type="button" aria-pressed="true" data-hook="Twelve weeks ago, this was dirt." data-go="Get a quote" data-img="/scenes/img/adpic-trade.webp">Homes and trades</button><button type="button" aria-pressed="false" data-hook="Friday. Seven o’clock. This table." data-go="Book a table" data-img="/scenes/img/adpic-venue.webp">Food and venues</button><button type="button" aria-pressed="false" data-hook="Walk through it before you build it." data-go="Book a call" data-img="/scenes/img/adpic-firm.webp">Professional firms</button></div>
<p class="fine" style="margin-top:26px">The name you type stays on this page.</p><div class="acts"><a class="b b-fire" href="/first-scene"><span>Get a real one, free</span></a></div></div>
<div class="phone rv"><div class="scr"><div class="ad"><span class="bar"></span><img src="/scenes/img/adpic-trade.webp" width="540" height="960" alt="" loading="lazy"><p class="hk">Twelve weeks ago, this was dirt.</p><div><p class="nm">Your business</p><span class="go">Get a quote</span></div></div></div></div></div></section>""",
    "focus": {
        "h": "What we make",
        "items": [
            ["Reels and Facebook", "Vertical 9:16 cuts for Reels, and square cuts where you need them, with your offer and one clear next step."],
            ["TikTok and Shorts", "The same idea, cut for each app, with the hook in the first few seconds."],
            ["Ads from your phone clips", "Job videos, site walk-throughs, a busy Friday night. Send what you have and we build around it."],
            ["The paid ads, run for you", "We can put money behind the good ones. The ad account stays in your business’s name."],
        ],
    },
    "moment": {"h": "First, make them stop.", "p": "TikTok’s own advice is to get your point across in the first three seconds. We build every ad from that end.", "alt": "Orange light spilling from the base of a giant phone across wet grass at dusk"},
    "steps": {"h": "Watch before you pay", "items": [
        ["Tell us what you sell", "Fill in <a href=\"/first-scene\">one short form</a>. Add any phone clips or photos you’d like used."],
        ["Watch your free scene", "We make about 10 seconds starring your business and send it to you."],
        ["Then decide", "Like it? You get a written price for the full ads. Don’t? That’s the end of it."],
    ]},
    "facts": [
        ["First scene", "Free", "About 10 seconds, starring your business."],
        ["TikTok’s ad reach", "11.7 million adults", f"Australians aged 18 and over in late 2026. <a href=\"{REPORT}\" rel=\"noopener\">DataReportal</a>."],
        ["Your ad account", "Stays yours", "You pay the platforms directly for the ad space."],
        WHERE,
    ],
    "faq_sub": "Before you send us your footage.",
    "faqs": [
        ["Do we need a film crew or a studio?", "No. We start with footage you already have, or clips you shoot on a phone. If we need more, we tell you before any paid work starts."],
        ["What shape should a Reels or TikTok ad be?", "Vertical, 9:16, so it fills the phone. Keep words and logos away from where the app puts its buttons. For Reels, Meta says to leave the bottom 35 per cent clear of text and logos."],
        ["Should the ad work with the sound off?", "Plan for both. Meta says to build Reels ads for sound on, and TikTok recommends sound plus captions or on-screen text. We check that your offer still makes sense on a muted phone."],
        ["How many different ads do we need?", "TikTok suggests three to five different ads in each group, and fresh ones when results keep falling. That is general guidance, so we agree the number with you before we price it."],
        ["Do we have to say an ad was made with AI?", "Sometimes. TikTok requires a label when an ad is fully AI-made or real footage is significantly changed by AI. Other platforms have their own rules. Where a label is needed, we add it."],
        ["How much do social media ads cost?", "It depends on how many ads, which apps and whether we run them. The first scene is free, and you get a written price before any paid work starts."],
        ["Will you run the ads as well?", "Yes, if you want us to. Running Facebook, Instagram, TikTok and YouTube ads is quoted separately, and the accounts stay in your name."],
        FREE,
        ONLY,
    ],
    "call": {"h": "See yourself on it.", "p": "Tell us about your business and we’ll make about 10 seconds of it. You don’t have to buy anything after that."},
    "see_h": "Where the ad goes next",
    "see": ["video", "ads", "aeo", "m365"],
    "also": [AGENCY, ["Get your first scene free", "/first-scene"], ["Managed AI employees for follow-up", "/managed-ai-employees-adelaide.html"], ["Web design", "/web-design-adelaide.html"], ["Real estate websites", "/real-estate-website-adelaide"], ["Cafe websites", "/cafe-website-adelaide"], ["Final Cut Pro rough-cut kit", "/kits/fcp-ai-rough-cut-kit/"], ["Remove silence in Final Cut Pro", "/kits/free/remove-silence-final-cut-pro/"]],
    "sources": [["Meta: Reels ads", "https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/reels-ads"], ["TikTok: creative best practices", "https://ads.tiktok.com/resources/help/article/creative-best-practices"], ["TikTok: AI labels on ads", TIKTOK_AI], ["DataReportal: Digital 2027 Australia", REPORT]],
    "checked": CHECKED + " Reach figures are the platforms’ own advertising estimates.",
}

# ------------------------------------------------------------------ Meta and Google
PAGES["ads"] = {
    "slug": "meta-google-ads-adelaide",
    "tone": "dark",
    "title": "Meta and Google Ads Adelaide | Facebook Ads | Essetech",
    "og": "Meta and Google Ads in Adelaide: two ways in, one front door",
    "desc": "Facebook, Instagram and Google Ads for Adelaide businesses, set up and run by Essetech. Your account stays in your name, with plain-English reports.",
    "service": ["Google Ads management", "Facebook Ads management", "Instagram Ads management"],
    "card": ["Meta and Google Ads", "Two ways in, one front door"],
    "cta": FIRST,
    "hero": {
        "kw": "Meta and Google Ads in Adelaide",
        "hook": ["Two ways in.", "One front door."],
        "lede": "Google finds people already looking. Facebook and Instagram find people who aren’t yet. We run both, and we fix the page they land on.",
        "alt": "A small shop with an orange awning alone on a plain at dusk, with two glowing paths curving to its front door",
        "center": True, "fx": "mist", "tint": "0.62,0.68,0.88",
        "vars": {"sky": "#10244a", "ms": "1", "px": ".5", "py": "1", "hd": "7.4vw", "hm": "12.2vw"},
    },
    "answer": {
        "q": "Who can run Google and Facebook ads in Adelaide?",
        "a": "Essetech can. We set up and run Google Ads, and Meta ads on Facebook and Instagram, for Adelaide businesses. The accounts stay in your name and you pay Google or Meta directly for the ad space. Our fee is quoted in writing before any work starts.",
        "more": ["We can make the ads as well, and your first scene is free. Then we look at what happens after the click, because a good ad is wasted on a slow page or an enquiry nobody answers."],
    },
    "tool": """<section class="band ink" id="tool"><div class="wrap tool" data-tool="route"><div><h2 class="rv">Where should you start?</h2><p class="sub rv" style="--d:1">Pick the line that sounds most like your customers.</p>
<div class="chips on-dark stack rv" style="--d:2;margin-top:32px" role="group" aria-label="How your customers buy">
<button type="button" aria-pressed="true" data-g="80" data-v="Start with Google." data-d="When the hot water goes, people search. Be there for the search, and answer the phone.">They search when they need it</button>
<button type="button" aria-pressed="false" data-g="20" data-v="Start with Facebook and Instagram." data-d="Nobody searches for something they’ve never seen. Show them the work first.">They don’t know it exists yet</button>
<button type="button" aria-pressed="false" data-g="50" data-v="Run both." data-d="Google catches the search. Facebook and Instagram keep you in mind while they decide.">They think about it for weeks</button>
<button type="button" aria-pressed="false" data-g="70" data-v="Start with your own name on Google." data-d="They heard about you from a friend. Make sure they find you, and a page that backs the friend up.">They hear about us from friends</button></div></div>
<div class="panel rv"><div data-out aria-live="polite" style="min-height:9.5em"></div><div class="pick"><p style="margin:0;font-weight:650">A first split to test</p><div class="bars"><div>Google<i style="--w:80%;--c:var(--navy)"></i></div><div>Facebook and Instagram<i style="--w:20%;--c:var(--fire)"></i></div></div><p class="fine">A starting point only. Your own results decide what happens next.</p></div></div></div></section>""",
    "focus": {
        "h": "What running your ads includes",
        "items": [
            ["Accounts in your name", "We set up or tidy your Google and Meta accounts, with the right people able to see them. If we part ways, you keep everything."],
            ["Ads worth running", "Use ads you already have, or let us make them. See <a href=\"/ai-video-ads-adelaide\">AI video ads</a> and <a href=\"/social-media-ads-adelaide\">social media ads</a>."],
            ["Day to day care", "We watch the spend, pause what isn’t working and put the money behind what is."],
            ["The page after the click", "We build and look after websites too, so a broken form or slow page gets fixed by the same people."],
            ["Someone to answer", "Leads go cold. <a href=\"/managed-ai-employees-adelaide.html\">Managed AI employees</a> can reply while you’re on the tools."],
        ],
    },
    "moment": {"h": "Leave the light on.", "p": "The ad only gets them to the door. What they find there decides whether they call.", "alt": "The lit front door of a small shop with an orange awning, with two glowing paths meeting at the step"},
    "steps": {"h": "How it goes", "items": [
        ["Tell us what you sell", "Who buys it, where they are, and whether you already have ad accounts."],
        ["Agree the offer", "We settle what the ads should say and give you a written price for setup and running."],
        ["Run, report, adjust", "Your ads go live in your accounts. We tell you in plain words what ran, what it cost and what we’d change."],
    ]},
    "facts": [
        ["Facebook ad reach", "17.8 million", f"Users in Australia in Meta’s own ad tools, late 2026. <a href=\"{REPORT}\" rel=\"noopener\">DataReportal</a>."],
        ["Instagram ad reach", "15.7 million", "Same source. You only pay to reach the part you serve."],
        ["Who owns the account", "You do", "You pay Google or Meta directly for the ad space."],
        WHERE,
    ],
    "table": {"h": "Ask any ad agency these six", "sub": "Including us. Here is what we’d say.",
        "head": ["Ask this", "Our answer"],
        "rows": [["Whose name is the ad account in?", "Yours. Always."], ["Who pays for the ad space?", "You pay Google or Meta directly, from your own account."], ["What does your fee cover?", "Setup and running, in writing, before work starts."], ["What will the report look like?", "Plain English: what ran, what it cost, what we’d change."], ["Who fixes the page people land on?", "We can. We look after websites and IT as well."], ["Can you guarantee leads?", "No. We won’t invent a result to win the job."]]},
    "faq_sub": "Money, access and what to expect.",
    "faqs": [
        ["Should we start with Google or Facebook?", "Start with Google if people search for what you sell when they need it. Start with Facebook and Instagram if they need to see it first. Many businesses end up using both, and we’d test before spending much on either."],
        ["Do we pay Essetech or Google for the ads?", "Both, separately. You pay Google or Meta directly for the ad space. Our fee for setting up and running the ads is quoted in writing before we start."],
        ["Do we have to hand over our password?", "No. We work through proper access to accounts that stay in your name, and you can remove us at any time."],
        ["How many Australians can Facebook and Instagram ads reach?", "Meta’s ad tools showed about 17.8 million Facebook users and 15.7 million Instagram users in Australia in late 2026, according to DataReportal. Those are advertising estimates. Most local businesses need only the people in the area they serve."],
        ["Do Google ads made with AI need a label?", "Not always. Google has a setting that adds an AI note to an ad’s information panel. Labels on the ad itself show for campaigns aimed at places such as the European Union, India and New York. Google says using the setting doesn’t guarantee you meet local law."],
        ["Can you guarantee leads or sales?", "No. We control the ads, the audience and the page. Customers decide whether to call."],
        ["How much should we spend?", "You choose what you pay Google or Meta, and you can change it. We’d rather start with an amount you’re comfortable testing than guess big."],
        ["Can you make the ads too?", "Yes. We make video ads and can turn job photos into ads. The first scene is free."],
        ONLY,
    ],
    "call": {"h": "Let’s fill the front room.", "p": "See a free 10 second scene starring your business first, or call and ask us anything about running ads."},
    "see_h": "Something to put in the window",
    "see": ["video", "social", "aeo", "dmarc"],
    "also": [AGENCY, ["Get your first scene free", "/first-scene"], ["Web design", "/web-design-adelaide.html"], ["Show up in ChatGPT", "/show-up-in-chatgpt.html"], ["Real estate websites", "/real-estate-website-adelaide"], ["Cafe websites", "/cafe-website-adelaide"]],
    "sources": [["DataReportal: Digital 2027 Australia", REPORT], ["Google Ads: AI labels", "https://support.google.com/google-ads/answer/17140115?hl=en"], ["Google Ads policy: AI-made content", "https://support.google.com/adspolicy/answer/17257106?hl=en"]],
    "checked": CHECKED + " Reach figures are the platforms’ own advertising estimates.",
}

# ------------------------------------------------------------------ AI video ads
PAGES["video"] = {
    "slug": "ai-video-ads-adelaide",
    "tone": "dark",
    "title": "AI Video Ads Adelaide | Short Business Films | Essetech",
    "og": "AI video ads in Adelaide: your business, on the big screen",
    "desc": "AI video ads for Adelaide businesses. Short films starring your business, your logo and your best jobs. Your first 10-second scene is free to watch.",
    "service": ["AI video ads", "Short commercial films", "Job photo ads"],
    "card": ["AI video ads", "Your business, on the big screen"],
    "cta": FIRST,
    "hero": {
        "kw": "AI video ads in Adelaide",
        "hook": ["Your business,", "on the big", "screen."],
        "lede": "We write the idea and make a short film starring your business. The first scene is free.",
        "alt": "A film projector with an orange reel lighting a white screen strung between two gum trees in the bush at night",
        "slot": '<div class="slot sheet" style="--l:48.83%;--t:27.25%;--w:41.8%;--h:34.57%;--ml:16.02%;--mt:43.36%;--mw:68.07%;--mh:24.54%"><video data-src="/scenes/img/cinema.mp4" poster="/scenes/img/cinema.webp" muted loop playsinline preload="none" aria-label="One of our own ads playing on the outdoor screen"></video></div>',
        "cls": "split", "fx": "mist", "tint": "0.66,0.74,0.88",
        "vars": {"sky": "#101b22", "ms": ".8", "px": ".9", "hd": "5.7vw", "hm": "12vw"},
    },
    "answer": {
        "q": "What is an AI video ad?",
        "a": "It’s a short film made with AI tools in place of a full film shoot. People still write the idea, steer it and check every shot. Essetech makes them for Adelaide businesses, using your logo, colours and photos. Your first scene, about 10 seconds, is free.",
        "more": ["It suits ideas that would be too big, too odd or too expensive to film. If your best material is the work itself, we can turn job photos and clips into ads as well."],
    },
    "tool": """<section class="band ink" id="tool"><div class="wrap tool" data-tool="film"><div><h2 class="rv">Watch one work</h2><p class="sub rv" style="--d:1">This is our own ad. Tap a moment to jump to it.</p>
<ol class="beats rv" style="--d:2">
<li><button type="button" data-t="0"><time>0:00</time><b>The hook</b><span>One word. You’re already doing it.</span></button></li>
<li><button type="button" data-t="1.5"><time>0:01</time><b>The stop</b><span>The logo lands and everything else gets out of the way.</span></button></li>
<li><button type="button" data-t="8.7"><time>0:08</time><b>The star</b><span>A character with your name on the front.</span></button></li>
<li><button type="button" data-t="13.6"><time>0:13</time><b>The offer</b><span>What’s for sale, in a few words.</span></button></li>
<li><button type="button" data-t="20"><time>0:20</time><b>The next step</b><span>One thing to do, up long enough to read.</span></button></li></ol></div>
<div class="rv"><div class="film"><video data-src="/scenes/img/film.mp4" poster="/scenes/img/film.webp" muted loop playsinline preload="none" aria-label="Essetech’s 25 second ad for the free first scene offer"></video></div><p style="text-align:center;margin:20px 0 0"><button type="button" class="b b-line" data-sound aria-pressed="false">Turn the sound on</button></p></div></div></section>""",
    "focus": {
        "h": "What we can make",
        "items": [
            ["A short film", "Your business, your colours and the thing you’re known for, with a story that fits in half a minute."],
            ["Ads from job photos", "Finished a job you’re proud of? Send the photos or clips and we’ll build an ad that shows the work you want more of."],
            ["A character of your own", "A mascot people remember, with your logo on it. Ours is the one on the screen."],
            ["Every size you need", "Tall for phones, wide for YouTube and TV, square for feeds. One idea, cut properly for each."],
        ],
    },
    "moment": {"h": "Lights down. You’re on.", "p": "The logo you send is the logo we use. AI does the heavy lifting, and a person signs off every shot.", "alt": "An old film projector with an orange reel throwing a beam of light through a misty forest"},
    "steps": {"h": "From idea to opening night", "items": [
        ["Tell us about the business", "Fill in <a href=\"/first-scene\">one short form</a>: what you sell, who buys it, and any photos you want used."],
        ["Watch your free scene", "We make about 10 seconds starring your business and send it to you."],
        ["Decide on the full film", "You get a written price for the film and the sizes you need. If it’s not for you, that’s the end of it."],
    ]},
    "facts": [
        ["First scene", "Free", "About 10 seconds, starring your business."],
        ["Full film", "Written price first", "It depends on length, scenes and sizes."],
        ["AI labels", "Handled", f"Some platforms require one. TikTok does for fully AI-made ads. <a href=\"{TIKTOK_AI}\" rel=\"noopener\">TikTok</a>."],
        WHERE,
    ],
    "table": {"h": "Phone, film crew or us?", "sub": "All three have their place.",
        "head": ["", "Film it yourself", "Hire a film crew", "Essetech"],
        "rows": [["Best for", "Quick updates and behind the scenes", "Real people and places on camera", "Ideas too big, odd or expensive to film"], ["What you bring", "Your time and a phone", "A location, people and a shoot day", "Your logo, photos and what you sell"], ["When you see it", "Once you’ve made it", "After the shoot", "A free scene of about 10 seconds first"], ["The price", "Your time", "Quoted by the crew", "In writing, before any paid work"]]},
    "faq_sub": "About AI, your logo and the price.",
    "faqs": [
        FREE,
        ["How much does a full AI video ad cost?", "It depends on the length, the number of scenes and the sizes you need. You get a written price before any paid work starts."],
        ["Do we have to say an ad was made with AI?", "It depends on the platform. TikTok requires a label when an ad is fully AI-made or real footage is significantly changed by AI. Google has a label setting, and Meta labels ads made with its own AI tools. We tell you which rules apply before the ad runs."],
        ["Can we be in the ad ourselves?", "Yes, if everyone who appears agrees. Jonathon, who runs Essetech, is in ours. If AI makes someone appear to do or say something they didn’t, the ad may need a label."],
        ["Can AI make me say something I didn’t say?", "Only with your agreement, and expect to label it. Google doesn’t allow AI likenesses that falsely suggest a real person endorses a product, even with a label."],
        ["Can you use our job photos and videos?", "Yes. Send what you have. We turn photos and clips of finished work into ads."],
        ["Will AI change our logo?", "No. We place the logo file you send. We don’t ask AI to redraw it."],
        ["Will you run the ads as well?", "Yes, if you’d like. <a href=\"/meta-google-ads-adelaide\">Running Google, Facebook and Instagram ads</a> is a separate service, and the accounts stay in your name."],
        ONLY,
    ],
    "call": {"h": "Your scene is waiting.", "p": "Tell us about your business and we’ll make about 10 seconds of it. You don’t have to buy anything after that."},
    "see_h": "Now get it seen",
    "see": ["social", "ads", "aeo", "app17"],
    "also": [AGENCY, ["Get your first scene free", "/first-scene"], ["Show up in ChatGPT", "/show-up-in-chatgpt.html"], ["Web design", "/web-design-adelaide.html"], ["Real estate websites", "/real-estate-website-adelaide"], ["Cafe websites", "/cafe-website-adelaide"]],
    "sources": [["TikTok: AI labels on ads", TIKTOK_AI], ["TikTok: misleading and false content policy", "https://ads.tiktok.com/resources/help/article/tiktok-ads-policy-misleading-and-false-content"], ["Google Ads: AI labels", "https://support.google.com/google-ads/answer/17140115?hl=en"], ["Meta: AI transparency in its ads products", "https://about.fb.com/news/2025/02/gen-ai-transparency-metas-ads-products/"]],
    "checked": CHECKED + " Platforms change their AI rules often, so we check again before an ad runs.",
}

# ------------------------------------------------------------------ AEO
GOOGLE_AI = "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide"
OPENAI_BOTS = "https://developers.openai.com/api/docs/bots"
PAGES["aeo"] = {
    "slug": "aeo-chatgpt-visibility-adelaide",
    "tone": "light",
    "title": "ChatGPT Visibility Adelaide | SEO and AI Search | Essetech",
    "og": "ChatGPT visibility in Adelaide: when they ask, be the answer",
    "desc": "Google SEO and ChatGPT visibility for Adelaide businesses. We fix what stops AI reading your site and write pages that answer real questions.",
    "service": ["Search engine optimisation", "Answer engine optimisation", "ChatGPT visibility"],
    "card": ["ChatGPT and AI search", "When they ask, be the answer"],
    "cta": ["See what AI says about us", "/contact.html"],
    "hero": {
        "kw": "ChatGPT and AI search visibility in Adelaide",
        "hook": ["When they ask,", "be the answer."],
        "lede": "People now ask ChatGPT and Google whole questions, like who to call. We help your website give them a clear answer to use.",
        "alt": "A dew-covered beige 1980s computer on a mossy rock in a misty Adelaide Hills paddock, with one orange key",
        "slot": """<div class="slot crt" aria-hidden="true" style="--l:60%;--t:20.2%;--w:22.7%;--h:27%;--ml:28.6%;--mt:44.9%;--mw:38.8%;--mh:20.9%" data-type='[["who should i call to renovate a kitchen in unley?","Is your name in here?"],["best place for dinner near the market?","Does it say yours?"],["good conveyancer in norwood?","Or someone else’s?"]]'><div class="tq">who should i call to renovate a kitchen in unley?</div><div class="ta on">Is your name in here?</div></div>""",
        "fx": "mist", "tint": "0.90,0.90,0.92",
        "vars": {"sky": "#9ea1aa", "ms": ".92", "px": ".85", "hd": "6.5vw", "hm": "11.8vw"},
    },
    "answer": {
        "q": "How do you show up in ChatGPT?",
        "a": "Let its search crawler read your site, answer the questions your customers really ask, and keep your business details the same everywhere. Nobody can guarantee a mention. Essetech does this work for Adelaide businesses, alongside normal Google SEO, because it is mostly the same work.",
        "more": ["Google says optimising for its AI answers is still SEO. So we start with the basics: can your site be read, does it say plainly what you do and where, and is there something on it worth quoting?"],
    },
    "tool": """<section class="band ink" id="tool"><div class="wrap tool" data-tool="ask"><div><h2 class="rv">Ask what your customers ask</h2><p class="sub rv" style="--d:1">Fill in two words, then open the question in a real AI tool and see who it names.</p>
<div class="row rv" style="--d:2;margin-top:32px"><div style="flex:1"><label class="fld" for="trade">What you do</label><input class="inp" id="trade" name="trade" type="text" maxlength="40" value="kitchen renovator" autocomplete="off"></div><div style="flex:1"><label class="fld" for="place">Where</label><input class="inp" id="place" name="place" type="text" maxlength="40" value="Adelaide" autocomplete="off"></div></div>
<p class="fine">The links open in a new tab with your question filled in. Answers change from day to day and person to person, so ask more than once.</p></div>
<div class="panel rv"><p class="fld">Your question</p><p class="verdict" data-q style="margin-top:0;min-height:4.4em">Who is a good kitchen renovator in Adelaide? Name three and say why.</p><div class="acts"><a class="b b-fire" data-to="https://chatgpt.com/?q=" href="https://chatgpt.com/" target="_blank" rel="noopener"><span>Ask ChatGPT</span></a><a class="b b-dark" data-to="https://www.google.com/search?q=" href="https://www.google.com/" target="_blank" rel="noopener"><span>Ask Google</span></a><a class="b b-dark" data-to="https://www.perplexity.ai/search?q=" href="https://www.perplexity.ai/" target="_blank" rel="noopener"><span>Ask Perplexity</span></a></div><p class="fine" style="margin-top:22px">Were you named? If you weren’t, look at who was, and what their website says that yours doesn’t.</p></div></div></section>""",
    "focus": {
        "h": "The work, in plain words",
        "items": [
            ["Let the crawlers in", "Sites sometimes block AI search without knowing. We check the settings for Google, ChatGPT and Perplexity first."],
            ["Answer real questions", "What you do, where, what it costs, how long it takes. We write it the way you’d say it to a customer."],
            ["Match your details", "Name, phone, suburb and hours should be the same on your website, Google Business Profile and every listing."],
            ["Show your proof", "Real jobs, real photos and the name of a real person. First-hand detail is hard to copy."],
            ["Keep an eye on it", "If you’d like, we ask the same questions each week, note who gets named and suggest one improvement."],
        ],
    },
    "moment": {"h": "Press the key yourself.", "p": "Ask the question a customer would ask. It takes a minute, and it tells you more than any sales pitch.", "alt": "A dew-covered old keyboard on mossy rock with one bright orange key"},
    "steps": {"h": "Ask, fix, check again", "items": [
        ["We ask first", "We put your customers’ questions to Google and ChatGPT and write down who gets named."],
        ["We fix what’s in the way", "Blocked crawlers, missing pages, details that don’t match, a site too slow to read."],
        ["We write, you approve", "Clear pages in your words. Nothing goes live until you say yes, and then we ask again."],
    ]},
    "facts": [
        ["ChatGPT’s search crawler", "OAI-SearchBot", f"Block it and you won’t show in ChatGPT’s search answers, though a plain link may. <a href=\"{OPENAI_BOTS}\" rel=\"noopener\">OpenAI</a>."],
        ["Google’s own view", "It’s still SEO", f"No special file or code is needed for its AI features. <a href=\"{GOOGLE_AI}\" rel=\"noopener\">Google</a>."],
        ["What we won’t say", "Guaranteed", "Google and ChatGPT decide what they show."],
        WHERE,
    ],
    "table": {"h": "Ask anyone selling AI search these five", "sub": "Including us. Here is what we’d say.",
        "head": ["Ask this", "Our answer"],
        "rows": [["Can you guarantee we’ll be named?", "No. Nobody can."], ["Is this separate from SEO?", "Mostly the same work. Be careful paying for it twice."], ["What will you change?", "Crawler settings, your pages, your business details and your Google profile."], ["Who approves the words?", "You do, before anything goes live."], ["What will it cost?", "We look first, then give you a written price."]]},
    "faq_sub": "AI search without the hype.",
    "faqs": [
        ["Can you guarantee we’ll show up in ChatGPT or Google?", "No, and nobody can. Google and ChatGPT decide what they show. We remove what stops them reading your site and give them clear pages to use."],
        ["Should we block AI crawlers?", "Not all of them, if you want to appear in ChatGPT’s search. OpenAI uses OAI-SearchBot for search and GPTBot for content that may be used in training. You can allow the first and block the second. Perplexity uses PerplexityBot for its search results."],
        ["Do we need an llms.txt file or special code?", "Not for Google. It says it ignores llms.txt and needs no special structured data for its AI features. Normal structured data is still worth having, because it can help your ordinary search results."],
        ["How fast does unblocking a crawler work?", "OpenAI says its search can take about 24 hours to pick up a change to robots.txt. Perplexity says up to 24 hours. That covers permission to read your site. Neither promises when you’ll be mentioned."],
        ["Is this different from normal SEO?", "Mostly it’s the same work: a site that can be read, clear first-hand pages and a good name elsewhere. Google says so too."],
        ["Can we pay ChatGPT to recommend us?", "You can’t buy a place inside the answer. OpenAI sells labelled ads, and says they are kept separate from the answers."],
        ["Can we do this ourselves?", "Yes, a lot of it. Our free guide, <a href=\"/show-up-in-chatgpt.html\">how to show up in ChatGPT</a>, has seven plain-English steps. Call us if you’d rather hand it over."],
        ["How much does it cost?", "It depends how many pages you need and what shape your website is in. We look first, then give you a written price before we start."],
        ONLY,
    ],
    "call": {"h": "Who does it name today?", "p": "Tell us what you do and where. We’ll ask the questions your customers would and show you who gets named."},
    "see_h": "More ways to be found",
    "see": ["ads", "social", "video", "cyber"],
    "also": [["Free AEO audit checklist", "/kits/free/aeo-audit-checklist/"], ["Free llms.txt generator", "/kits/free/llms-txt-generator/"], ["Free robots.txt builder for AI crawlers", "/kits/free/robots-txt-for-ai-crawlers/"], ["Do it yourself: Claude SEO and AEO skills", "/kits/claude-seo-aeo-skills-pack/"], ["How to show up in ChatGPT, free guide", "/show-up-in-chatgpt.html"], AGENCY, ["Web design", "/web-design-adelaide.html"], ["Real estate websites", "/real-estate-website-adelaide"], ["Cafe websites", "/cafe-website-adelaide"], ["Managed AI employees", "/managed-ai-employees-adelaide.html"]],
    "sources": [["Google: optimising for AI features in Search", GOOGLE_AI], ["OpenAI: crawlers and bots", OPENAI_BOTS], ["Perplexity: crawlers", "https://docs.perplexity.ai/docs/resources/perplexity-crawlers"], ["OpenAI: ads in ChatGPT", "https://openai.com/index/expanding-access-to-ai-with-chatgpt-ads/"]],
    "checked": CHECKED + " AI tools change quickly, and their answers differ from one person to the next.",
}
