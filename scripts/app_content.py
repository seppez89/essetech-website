"""Words for /app-development/ and its guides. Built by scripts/app_pages.py.

House rules: plain English, Australian spelling, no dashes as punctuation, every number sourced and dated.
Prices: Essetech has NOT set a price for apps. Don't add one here until Jonathon gives it.
"""
from html import escape

UPDATED = "2027-01-01"
CHECKED = "1 January 2027"
LEVELUP = "https://apps.apple.com/au/app/level-up-japanese/id6853313842"
FIREPRICE = "https://apps.apple.com/au/app/fireprice-card-price-tracker/id6853039405"

# Sources used on more than one page
S_REVIEW = ("Apple: App Review", "https://developer.apple.com/distribute/app-review/")
S_RULES = ("Apple: App Review Guidelines", "https://developer.apple.com/app-store/review/guidelines/")
S_ENROLL = ("Apple: joining the Developer Program", "https://developer.apple.com/programs/enroll/")
S_DUNS = ("Apple: D-U-N-S Numbers", "https://developer.apple.com/help/account/membership/D-U-N-S/")
S_SBP = ("Apple: Small Business Program", "https://developer.apple.com/app-store/small-business-program/")
S_SDK = ("Apple: upcoming requirements", "https://developer.apple.com/news/upcoming-requirements/")
S_TF = ("Apple: TestFlight", "https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/")
S_TRANS = ("Apple: 2025 App Store Transparency Report", "https://www.apple.com/legal/app-store/transparency/2025/")
S_WAIVER = ("Apple: fee waivers", "https://developer.apple.com/help/account/membership/fee-waivers/")
S_CUSTOM = ("Apple: custom apps", "https://developer.apple.com/custom-apps/")
S_UNLISTED = ("Apple: unlisted apps", "https://developer.apple.com/support/unlisted-app-distribution/")
S_ENT = ("Apple: Enterprise Program", "https://developer.apple.com/programs/enterprise/")
S_GFEE = ("Google: Play Console registration", "https://support.google.com/googleplay/android-developer/answer/6112435?hl=en")
S_GCUT = ("Google: Play service fees", "https://support.google.com/googleplay/android-developer/answer/112622?hl=en")
S_GTEST = ("Google: testing rules for new personal accounts", "https://support.google.com/googleplay/android-developer/answer/14151465?hl=en")
S_GREV = ("Google: publishing and review times", "https://support.google.com/googleplay/android-developer/answer/9859751?hl=en")
S_GTARGET = ("Google: target API rules", "https://support.google.com/googleplay/android-developer/answer/11926878?hl=en")
S_GPRIV = ("Google: private apps", "https://support.google.com/googleplay/work/answer/6145139?hl=en")
S_PUSH = ("WebKit: alerts for web apps on iPhone", "https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/")
S_WA = ("WebAlive: app costs in Australia", "https://www.webalive.com.au/how-much-does-it-cost-to-build-app/")
S_D8 = ("Digital8: app costs in Australia", "https://digital8.com.au/how-much-does-it-cost-to-develop-an-app-in-australia/")
S_EM = ("Elegant Media: app costs in Australia", "https://www.elegantmedia.com.au/blog/?p=7019")
S_DS = ("Dotsquares: app costs in Melbourne", "https://www.dotsquares.com/press-and-events/tech/app-development-cost-melbourne")
S_ACT = ("Copyright Act 1968, sections 35 and 196", "https://www.legislation.gov.au/C1968A00063/latest/text")
S_BGOV = ("business.gov.au: copyright", "https://business.gov.au/planning/protect-your-brand-idea-or-creation/copyright")
S_LU = ("Level Up Japanese on the App Store", LEVELUP)
S_FP = ("FirePrice on the App Store", FIREPRICE)


def table(head, rows, caption=""):
    th = "".join(f'<th scope="col">{h}</th>' for h in head)
    tr = "".join("<tr>" + f'<th scope="row">{r[0]}</th>' + "".join(f'<td data-l="{escape(h)}">{c}</td>' for h, c in zip(head[1:], r[1:])) + "</tr>" for r in rows)
    cap = f"<caption>{caption}</caption>" if caption else ""
    return f'<div class="tb stack" tabindex="0" role="region" aria-label="{escape(caption or head[0])}"><table>{cap}<thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'


def checklist(key, h, p, items):
    li = "".join(f'<li><label><input type="checkbox"><span><b>{a}</b>{b}</span></label></li>' for a, b in items)
    return f"""<div class="tool" data-check="{key}" id="checklist"><h2>{h}</h2><p>{p}</p><div class="meter" aria-hidden="true"><i></i></div><p class="say" role="status">0 of {len(items)} done</p><ul class="ck">{li}</ul><div class="acts"><button type="button" class="btn ink" data-copy>Copy the list</button><button type="button" class="btn line" data-print>Print it</button></div><p class="fine">Your ticks are saved on this device only.</p></div>"""


def rows(*items):
    return "".join(f'<div class="r" style="--i:{i}"><span>{a}</span><b{" class=g" if g else ""}>{b}</b></div>' for i, (a, b, g) in enumerate(items))


HUB = {
    "title": "App Development Adelaide | iPhone & Business Apps | Essetech",
    "desc": "Custom iPhone, web and staff apps for businesses, built in Adelaide. Two of our own apps are live on the App Store now. Written price before work starts.",
    "og": "See your business as an app",
    "answer": [
        "Essetech designs, builds and publishes apps for businesses from Brooklyn Park, Adelaide, and works with clients across Australia. We build iPhone apps, web apps that open on any phone, and private apps only your staff can see. You get a written price before work starts, and the app sits in your own Apple account.",
        "We also look after IT, security and Microsoft 365, so the same people can connect your app to the systems you already run and keep both safe.",
    ],
    "jobs": [
        ("site", "Site checks and sign-ins", "Pre-starts, photos and sign-offs done on the phone, in a shed with no signal, and sent when it comes back. Suits builders, civil crews and maintenance teams."),
        ("stock", "Stock counts by camera", "Point the phone at a shelf and count what's there. FirePrice already does this with cards: one photo, several items, each one priced."),
        ("training", "Staff training that gets finished", "Five-minute lessons, a quick quiz and a sign-off, with a record for the office. Level Up Japanese runs on the same idea."),
        ("orders", "Orders and rewards", "Regulars reorder in two taps, see their points and get told when it's ready. You stop paying a marketplace for your own customers."),
        ("portal", "Client portals", "Documents, approvals, bookings and messages in one place with one sign-in. Good for property, finance and professional services."),
        ("quote", "Price books and quoting", "Your real prices on every phone, updated once by the office. Nobody quotes off last year's spreadsheet."),
    ],
    "nos": [
        ("Customers visit once a year", "They won't keep it on their phone. A fast website that takes the booking will earn more."),
        ("An app you can buy already does it", "If $30 a month solves the problem, buy that. We'll set it up and move on."),
        ("Nobody owns it inside the business", "An app needs one person who answers feedback and decides what's next. Without them it goes stale."),
    ],
    "steps": [
        ("Tell us the job", "A free 15-minute call. Bring one job your team or customers do every week, and what goes wrong with it."),
        ("Get a written price", "We write down what the first version does, what it leaves out and what it costs. Nothing starts until you say yes."),
        ("Try it on your own phone", "You get early versions through Apple's TestFlight, so you're tapping the real thing while it can still change."),
        ("We send it to Apple", "We do the account, the store page, the privacy answers and the review notes. Apple says it reviews 90% of submissions in under 48 hours."),
        ("We keep it working", "Apple and Google change their rules every year. We agree on who looks after updates before launch."),
    ],
    "facts": [
        ("Price", "In writing, first", "Quoted per app after a free call."),
        ("Who owns it", "You do", "Your accounts, your code, your customer list."),
        ("Where we work", "Adelaide and Australia", "On site across metro Adelaide, remote everywhere else."),
        ("Proof", "Two live apps", "Both passed Apple's review the first time."),
    ],
    "kinds": table(
        ["Type", "Best for", "Store review", "Works with no signal"],
        [
            ["Website", "People who visit now and then", "None", "No"],
            ["Web app", "Weekly use on any phone or computer", "None", "Partly"],
            ["App Store app", "Cameras, alerts, widgets and being found in the store", "Apple or Google checks each version", "Yes, if it's built that way"],
            ["Private staff app", "Your own team, or a few partner businesses", "Usually, but the public can't see it", "Yes, if it's built that way"],
        ],
        "Which kind of app do you need?",
    ),
    "faqs": [
        ("How much does it cost to build an app?", 'We price each app after a free call, in writing, before any work starts. As a guide to the market, Australian agencies we checked publish starting points between $15,000 and $30,000 for a simple app and $100,000 or more for a complex one. Our <a href="/app-development/app-development-cost-australia/">app cost guide</a> lists who says what, plus the yearly costs people forget.'),
        ("Do you build Android apps too?", "Both of our published apps are iPhone apps, built with tools that can package the same code for Android. We haven't listed one on Google Play yet, so we'd price that as its own piece of work and allow time for Google's testing rules. If you need every phone on day one, a web app is often the better first step."),
        ("How long does it take?", 'Plan in months for most business apps. The store review is the quick part: Level Up Japanese went to Apple on 29 December 2026 and was on sale the next day. Our <a href="/app-development/how-long-does-it-take-to-build-an-app/">timeline guide</a> has a planner that works back from your launch date.'),
        ("Who owns the app when it's finished?", 'You do. It goes in your own Apple and Google accounts under your business name, and the agreement puts the code in your name too. That last part has to be in writing in Australia, and our <a href="/app-development/app-development-agreement/">agreement checklist</a> explains why.'),
        ("Can an app connect to the systems we already use?", "Often, yes. Microsoft 365, accounting packages and most booking systems have a proper way in. We check yours before we quote, because one stubborn system can change the price."),
        ("Can you take over an app someone else built?", "Usually. We need the code, the store accounts and access to wherever it's hosted. We look at it first and tell you whether it's worth keeping."),
        ("Do you use AI to write the code?", 'Yes, and it makes us faster. People still decide what the app does, check the work and test it on real phones. We wrote down <a href="/app-development/build-an-app-with-ai/">what AI got right and wrong on our own apps</a>.'),
        ("Do you only work with Adelaide businesses?", "No. We meet in person across metro Adelaide and work remotely with businesses anywhere in Australia."),
    ],
    "sources": [S_LU, S_FP, S_REVIEW, S_ENROLL, S_WA, S_EM, S_D8, S_DS],
}

GUIDES = [
    {
        "slug": "app-development-cost-australia",
        "title": "App Development Cost Australia: 2027 Price Guide",
        "desc": "What Australian agencies charge to build an app, what Apple and Google take, and the yearly costs people forget. Includes a free calculator.",
        "h1": "How much does it cost to build an app in Australia?",
        "card": ("What an app costs", "Published Australian prices side by side, and a calculator for what the stores take."),
        "short": "Australian agencies we checked publish starting prices of $15,000 to $30,000 for a simple app, $40,000 to $80,000 for a mid-sized business app and $100,000 or more for a complex one. After launch, allow 15% to 25% of the build price each year for upkeep, plus US$99 a year for Apple.",
        "screen": '<div class="ms"><p class="t">First year</p>' + rows(("Apple account", "US$99", 0), ("Google account", "US$25 once", 0), ("Cut on a real product", "0%", 1), ("Cut on a subscription", "15%", 0), ("Upkeep", "15 to 25%", 0)) + "</div>",
        "toc": [("published", "What agencies publish"), ("drives", "What moves the price"), ("stores", "What the stores take"), ("calculator", "Work out your numbers"), ("upkeep", "The yearly bill"), ("less", "How to spend less")],
        "body": f"""
<h2 id="published">What Australian agencies publish</h2>
<p>We read four Australian price guides on {CHECKED}. They disagree by a lot, which tells you how loose the word "app" is.</p>
{table(["Agency", "Simple app", "Mid-sized app", "Complex app"], [
    ['<a href="https://www.webalive.com.au/how-much-does-it-cost-to-build-app/" rel="noopener">WebAlive</a>', "$15,000 to $50,000", "$50,000 to $150,000", "$150,000 to $500,000+"],
    ['<a href="https://www.elegantmedia.com.au/blog/?p=7019" rel="noopener">Elegant Media</a>', "$20,000 to $40,000", "$40,000 to $100,000", "$100,000+"],
    ['<a href="https://digital8.com.au/how-much-does-it-cost-to-develop-an-app-in-australia/" rel="noopener">Digital8</a>', "$30,000 to $80,000", "$80,000 to $150,000", "$200,000+"],
    ['<a href="https://www.dotsquares.com/press-and-events/tech/app-development-cost-melbourne" rel="noopener">Dotsquares</a>', "$30,000 to $80,000", "$80,000 to $200,000", "$200,000 to $400,000"],
], "Published prices in Australian dollars")}
<p>These are marketing pages, so treat them as rough brackets. None of them is a quote, and none of them is ours. We price each app in writing after a free call.</p>
<h2 id="drives">What moves the price</h2>
<p>Two apps with the same number of screens can be miles apart on cost. These are the parts that take the time.</p>
{table(["If your app needs", "Why it adds work"], [
    ["Sign-ins and accounts", "Passwords, resets, permissions and, on Apple, a way to delete the account inside the app."],
    ["Payments or subscriptions", "Buying, cancelling, refunds, failed cards and restoring a purchase on a new phone all need testing."],
    ["To work with no signal", "Changes saved on two phones have to be joined up later without losing anything."],
    ["To talk to another system", "You depend on how good that system's connection is, and how much it changes."],
    ["iPhone and Android", "Shared code helps, but you still test, list and support it twice."],
    ["Health or financial details", "More security, more paperwork and a slower sign-off."],
])}
<h2 id="stores">What Apple and Google take</h2>
<ul>
<li><b>Joining Apple:</b> US$99 a year, billed in local currency. Ours came to A$149 in December 2026. Nonprofits, schools and government bodies can ask Apple to waive it.</li>
<li><b>Joining Google Play:</b> US$25, once.</li>
<li><b>Digital sales:</b> Apple takes 15% from businesses in its Small Business Program, which covers new developers and anyone who earned up to US$1 million the year before. You have to apply. Google says 99% of the developers who pay its fee qualify for 15% or less, and its rates were changing by country when we checked.</li>
<li><b>Real goods and services:</b> Apple takes nothing. Its rules say you must use something else, such as Apple Pay or a card form, for things people use outside the app. A plumber's callout, a coffee and a pair of boots all count.</li>
</ul>
<div class="tool" id="cost-tool"><h2 id="calculator">Work out what you'd keep</h2><form>
<div class="row"><label>Price per customer, per month (A$)<input name="price" type="number" inputmode="decimal" min="0" value="15"></label><label>Paying customers<input name="people" type="number" inputmode="numeric" min="0" value="400"></label></div>
<div class="row"><label>What you sell<select name="sells"><option value="digital">Something digital, used in the app</option><option value="real">Real goods or services</option></select></label><label>Which stores<select name="stores"><option value="apple">Apple only</option><option value="both">Apple and Google</option></select></label></div>
<div class="row"><label>Build price you've been quoted (A$)<input name="build" type="number" inputmode="numeric" min="0" step="1000" value="40000"></label></div></form>
<div class="out" aria-live="polite"><dl><div><dt>Sales in a year</dt><dd data-o="sales">$72,000</dd></div><div><dt>The store's cut</dt><dd data-o="cut">$10,800</dd></div><div><dt>Upkeep to allow</dt><dd data-o="up">$6,000 to $10,000</dd></div><div><dt>Account fees</dt><dd data-o="fees">US$99 a year</dd></div><div><dt>Left each year, before account fees</dt><dd data-o="left">$51,200 to $55,200</dd></div></dl><p data-o="why" style="margin-top:16px"></p></div>
<p class="fine">The starting numbers are made up. This uses a 15% store cut and leaves out GST, tax, hosting, card fees and the build itself.</p></div>
<h2 id="upkeep">The yearly bill people forget</h2>
<p>An app left alone stops being accepted. Since 28 April 2026 Apple only takes uploads made with its iOS 26 tools or newer. Since 31 August 2026 Google wants new apps and updates to target Android 16. Both move the line each year, so even an app you never change needs work.</p>
<p>Elegant Media suggests allowing 15% to 25% of the build price each year. Ask for that number in the first quote, along with who pays for hosting.</p>
<h2 id="less">How to spend less</h2>
<ol>
<li><b>Build one job.</b> Pick the task people do every week. Everything else goes on a list for later.</li>
<li><b>Start as a web app.</b> FirePrice was a public web app first, and the iPhone version reused most of it. You learn what people use before you pay for the store version.</li>
<li><b>Use what you already pay for.</b> If your team is on Microsoft 365, their sign-in and file storage are sorted.</li>
<li><b>Say what's out.</b> A written list of things the first version won't do protects your budget better than a long list of things it will.</li>
</ol>""",
        "faqs": [
            ("How much does a simple app cost in Australia?", "The four Australian agencies we checked on 1 January 2027 publish starting prices of $15,000 to $30,000 for a simple app, with top ends of $40,000 to $80,000."),
            ("How much does it cost to keep an app on the App Store?", "Apple charges US$99 a year for the account. On top of that, allow for hosting and for updates, because Apple raises its minimum tools each year. One Australian agency suggests 15% to 25% of the build price a year."),
            ("Does Apple take a cut of everything I sell?", "No. Apple takes a cut of digital goods and subscriptions, at 15% for businesses in its Small Business Program. Real goods and services used outside the app are paid by card, and Apple takes nothing."),
            ("What does Essetech charge for an app?", "We price each app in writing after a free 15-minute call. You'll know the full price and what's included before any work starts."),
        ],
        "sources": [S_WA, S_EM, S_D8, S_DS, S_ENROLL, S_WAIVER, S_SBP, S_RULES, S_GFEE, S_GCUT, S_SDK, S_GTARGET],
        "next": ["web-app-vs-mobile-app", "how-long-does-it-take-to-build-an-app", "app-development-agreement"],
    },
    {
        "slug": "web-app-vs-mobile-app",
        "title": "Web App vs Mobile App: Which Does Your Business Need?",
        "desc": "Five yes or no questions that tell you whether your business needs a website, a web app, an App Store app or a private staff app.",
        "h1": "Web app vs mobile app: which does your business need?",
        "card": ("Web app or mobile app?", "Five yes or no questions, then a straight answer."),
        "short": "Choose a web app if people will use it weekly and mostly have signal. It opens from a link on any phone and needs no store review. Choose a mobile app if it has to work with no signal, lean on the camera or sensors, or be found in the App Store. If people only visit now and then, a good website is enough.",
        "screen": '<div class="ms"><p class="t">Do you need it to…</p>' + rows(("Open every week?", "Yes", 1), ("Work with no signal?", "Yes", 1), ("Use the camera?", "Yes", 1), ("Be found in the store?", "No", 0)) + '<span class="stamp">Mobile app</span></div>',
        "toc": [("chooser", "Answer five questions"), ("side", "Side by side"), ("web", "When a web app wins"), ("mobile", "When a mobile app wins"), ("both", "Doing both")],
        "body": f"""
<div class="tool" id="pick-tool"><h2 id="chooser">Answer five questions</h2><form>
{"".join(f'<fieldset><legend>{q}</legend><div class="yn"><label><input type="radio" name="{n}" value="y"><span>Yes</span></label><label><input type="radio" name="{n}" value="n"><span>No</span></label></div></fieldset>' for n, q in [("often", "Will people open it at least once a week?"), ("signal", "Does it have to work with no signal?"), ("phone", "Does it need the camera, widgets, Bluetooth or location in the background?"), ("staff", "Is it only for your own staff or partners?"), ("search", "Do people need to find it by searching the App Store?")])}
</form><div class="out" aria-live="polite"><h3>5 answers to go</h3><p>Your answer shows up here. Nothing you tap is sent to us.</p><p class="lk"></p></div></div>
<h2 id="side">Side by side</h2>
{table(["", "Website", "Web app", "Mobile app"], [
    ["How people get it", "A link or a search", "A link, then saved to the home screen if they like", "The App Store or Google Play"],
    ["Works on", "Anything with a browser", "Anything with a browser", "The phones you build it for"],
    ["With no signal", "No", "Partly, with extra work", "Yes, if it's built for it"],
    ["Phone alerts", "Rarely worth it", "Yes. On iPhone only after it's saved to the home screen", "Yes"],
    ["Camera and sensors", "Basic", "Camera works, other sensors are patchy", "Full access, with permission"],
    ["Changes go live", "Straight away", "Straight away", "After a store review"],
    ["Store's cut of digital sales", "None", "None", "15% for most small businesses on Apple"],
    ["Yearly account fee", "None", "None", "US$99 to Apple"],
])}
<h2 id="web">When a web app wins</h2>
<p>Your team or customers use it every week, mostly with signal, on a mix of iPhones, Androids and office computers. One version covers the lot. When you spot a mistake at 9 am it's fixed for everyone by 9:05, with nobody asked to update anything.</p>
<p>Alerts used to be the deal breaker. Since iOS 16.4, an iPhone can get alerts from a web app, as long as the person has added it to their home screen first. That extra step is fine for staff. Plenty of customers won't do it.</p>
<h2 id="mobile">When a mobile app wins</h2>
<p>The phone is doing the work. Scanning a shelf, reading a barcode in a basement, showing a number on the lock screen, checking someone's pronunciation without sending their voice anywhere. Those jobs feel slow or broken in a browser.</p>
<p>Store apps also get found. If people already search the App Store for what you do, that's a reason on its own.</p>
<div class="ours"><h3>What we did with our own two</h3><p>FirePrice went public as a web app on 25 December 2026 and reached the App Store on 1 January 2027. The website still does prices and search for anyone with a link. The iPhone app adds widgets, Apple payments and keeps working with no signal.</p><p>Level Up Japanese is split on purpose. The website has the free lessons. The iPhone app has those plus the rest of the course, and it's the one that works on a plane.</p></div>
<h2 id="both">Doing both without paying twice</h2>
<p>You can build the web app first, then wrap the same screens for the store and add the phone-only parts. Both of our apps were made that way. Apple does reject apps that are only a website in a box, so the store version has to do something the website can't.</p>""",
        "faqs": [
            ("Is a web app cheaper than a mobile app?", "Usually, because one version covers every phone and computer and there's no store listing to prepare or review to pass. The gap closes if your web app has to work offline."),
            ("Can a web app send alerts to an iPhone?", "Yes, since iOS 16.4. The person has to add the web app to their home screen and agree to alerts first."),
            ("Can I turn my website into an app?", "You can reuse much of it, but Apple's rules say an app should go beyond a repackaged website. Add something the phone does better, such as offline use, scanning or widgets."),
            ("Do I need an app if I already have a website?", "Only if people come back often. If most customers visit once or twice a year, put the money into the website."),
        ],
        "sources": [S_PUSH, S_RULES, S_ENROLL, S_SBP, S_LU, S_FP],
        "next": ["app-development-cost-australia", "business-app-ideas", "private-staff-app"],
    },
    {
        "slug": "put-an-app-on-the-app-store",
        "title": "How to Put an App on the App Store: Business Guide",
        "desc": "The eight steps to get a business app on the App Store in Australia, what each one needs from you, and what happened when we did it twice.",
        "h1": "How to put your business's app on the App Store",
        "card": ("Getting on the App Store", "The eight steps, and the one that holds most companies up."),
        "short": "To put a business app on the App Store you need a registered company, a free D-U-N-S number, an Apple Developer account at US$99 a year, a finished app, a store page with privacy answers, and a pass from Apple's review. Apple says it reviews half of submissions within 24 hours and 90% within 48.",
        "screen": '<div class="ms"><p class="t">App Store</p>' + rows(("D-U-N-S number", "Done", 1), ("Apple account", "Done", 1), ("Store page", "Done", 1), ("In review", "1 day", 0)) + '<span class="stamp">Approved</span></div>',
        "toc": [("account", "Set up the account"), ("steps", "The eight steps"), ("page", "The store page"), ("free", "Can you do it for free?"), ("ours", "What happened with ours")],
        "body": f"""
<h2 id="account">Start with the account, today</h2>
<p>This is the step that surprises people. Apple checks that your business is real before it lets you in, and some of that is out of your hands. Start it the day you decide to build.</p>
<p>Use the company's details, with a company email address. If a developer puts your app in their account, their name shows as the seller and they control the listing.</p>
<h2 id="steps">The eight steps</h2>
<ol>
<li><b>Check your legal name.</b> Apple wants a registered legal entity. It won't take a trading name, so "Smith Plumbing" has to be enrolled as the company behind it.</li>
<li><b>Get a D-U-N-S number.</b> It's a free nine-digit business number from Dun &amp; Bradstreet. Look yours up first, because you may already have one. We did. A new one takes up to 5 business days, then allow 2 more for Apple to see it.</li>
<li><b>Join the Apple Developer Program.</b> US$99 a year. Keep the renewal date somewhere safe, because if it lapses your app comes off the store.</li>
<li><b>Sign the paid apps agreement</b> if you'll sell anything digital. It needs bank and tax details. Apply for the Small Business Program at the same time to pay 15%.</li>
<li><b>Test it on real phones.</b> Apple's TestFlight lets you invite up to 10,000 people outside your business. Each test version lasts 90 days.</li>
<li><b>Fill in the store page.</b> Name, description, screenshots, age rating, support link and privacy answers.</li>
<li><b>Write the review notes.</b> Tell the reviewer what the app does and how to reach every part. If it has a login, give them one that works.</li>
<li><b>Send it in.</b> Choose whether it goes live the moment it's approved or waits for you to press the button.</li>
</ol>
<h2 id="page">What the store page needs from you</h2>
{table(["Item", "Who usually has it"], [
    ["App name and one-line subtitle", "You, with help on what people search for"],
    ["Screenshots", "Your developer, from the finished app"],
    ["Privacy policy on a public web page", "You. Apple requires a link in the listing and inside the app"],
    ["Privacy answers", "Both of you. They must match what the app does, including anything added by outside tools"],
    ["Support page with a way to contact you", "You"],
    ["Selling in the European Union", "You. If you sell there as a trader, Apple publishes your address, phone and email on the page"],
])}
<p>That last row catches people who run a company from home. You can leave the EU countries off your list until you have a business address you're happy to show.</p>
<h2 id="free">Can you put an app on the App Store for free?</h2>
<p>Only if Apple waives the fee. Nonprofits, accredited schools and government bodies can ask, as long as they don't sell paid apps or digital extras. Everyone else pays the US$99. Google Play charges US$25 once.</p>
<div class="ours" id="ours"><h3>What happened when we did it twice</h3><p>We joined as Essetech Pty Ltd on 28 December 2026. The company already had a D-U-N-S number, so Apple accepted us and the account was active the same day.</p><p>Both apps went to Apple on 29 December. Level Up Japanese was on sale the next day. FirePrice was approved and released on 1 January 2027. Neither was knocked back.</p><p>Two apps is a small sample, and that was over the holidays. Plan for a week so a question from Apple doesn't wreck your launch.</p></div>
<h2>And Google Play?</h2>
<p>Much the same, with one trap. If you open a <em>personal</em> Google account made after 13 November 2023, Google wants 12 testers using your app for 14 days in a row before it can go public. Google says reviews can take up to seven days, or longer in exceptional cases. Open a business account instead, which needs the same D-U-N-S number.</p>""",
        "faqs": [
            ("How much does it cost to put an app on the App Store?", "Apple charges US$99 a year, billed in local currency. Ours came to A$149 in December 2026. There's no extra fee per app."),
            ("How long does Apple take to approve an app?", "Apple says it reviews at least half of submissions in under 24 hours and 90% in under 48 hours. Ours took about a day, and about two and a half days."),
            ("Do I need an ABN or a company to publish an app?", "You can enrol as a person, and your own name shows as the seller. To show a business name, Apple needs a registered legal entity and a D-U-N-S number. It doesn't accept trading names."),
            ("Should the app go in my developer's account or mine?", "Yours. The account holder controls the listing, the reviews and the payments. Add your developer as a user and remove them when the job ends."),
        ],
        "sources": [S_ENROLL, S_DUNS, S_REVIEW, S_TF, S_SBP, S_WAIVER, S_RULES, ("Apple: EU trader rules", "https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/"), S_GFEE, S_GTEST, S_GREV, S_LU, S_FP],
        "next": ["app-store-rejection-reasons", "how-long-does-it-take-to-build-an-app", "app-development-agreement"],
    },
    {
        "slug": "app-store-rejection-reasons",
        "title": "App Store Rejection Reasons, in Apple's Own Numbers",
        "desc": "Apple knocked back 2.09 million of 9.1 million submissions in 2025. See the reasons by count, and the 12 checks we run before sending an app in.",
        "h1": "Why Apple rejects apps, and how to pass first time",
        "card": ("Why Apple says no", "Apple's own rejection numbers, and the 12 checks we do before we press send."),
        "short": "Apple rejected 2,093,244 of the 9,100,620 app submissions it reviewed in 2025, about 23%. The biggest group by far was Performance: crashes, bugs, missing information and unfinished apps. Most of those are avoidable with a proper test on real phones and clear notes for the reviewer.",
        "screen": '<div class="ms"><p class="t">2025 rejections</p>' + rows(("Performance", "1.35m", 0), ("Legal", "496k", 0), ("Design", "416k", 0), ("Business", "284k", 0)) + '<span class="stamp">Ours passed</span></div>',
        "toc": [("numbers", "The numbers"), ("common", "The ones that catch businesses"), ("checklist", "12 checks before you send"), ("no", "If Apple says no")],
        "body": f"""
<h2 id="numbers">The numbers, from Apple</h2>
<p>Apple publishes these each year and hardly anyone reads them. One app can be knocked back for more than one reason, so the percentages add up to more than 100.</p>
{table(["Section of Apple's rules", "Rejected in 2025", "Share of rejections", "What's in it"], [
    ["Performance", "1,354,418", "65%", "Crashes, bugs, placeholder text, missing login details, misleading screenshots"],
    ["Legal", "495,673", "24%", "Privacy, permissions, using someone else's brand or pictures"],
    ["Design", "415,532", "20%", "Copycats, spam, and apps that are only a website in a box"],
    ["Business", "283,820", "14%", "Payments and subscriptions set up the wrong way"],
    ["Safety", "151,159", "7%", "Harmful content, no way to report users, no contact details"],
])}
<p>It's rarely the end. In the same year, 387,087 submissions were approved after an earlier rejection.</p>
<h2 id="common">The ones that catch businesses</h2>
<h3>It looks like your website</h3><p>Rule 4.2 asks for more than a repackaged website. Give the app at least one job a browser does badly: offline use, scanning, widgets, alerts people want.</p>
<h3>The reviewer can't get in</h3><p>Rule 2.1. If there's a login, supply a demo account that works, and leave your servers running. A reviewer stuck at the first screen has nothing to approve.</p>
<h3>People can make an account but can't delete it</h3><p>Rule 5.1.1(v). If someone can sign up in the app, they must be able to start deleting the account in the app. "Email us" doesn't pass.</p>
<h3>You make people sign in for no reason</h3><p>Same rule. If the app doesn't need accounts to work, let people use it without one.</p>
<h3>Digital goods sold by card</h3><p>Rule 3.1.1. Unlocking something inside the app goes through Apple's own payments in most countries. Real goods and services are the other way around: rule 3.1.3(e) says you must use a card or Apple Pay.</p>
<h3>Only Google or Facebook sign-in</h3><p>Rule 4.8. Offer one of those and you generally need a private option beside it, such as Sign in with Apple. Apps that only use your company's own logins are treated differently.</p>
<h3>A template with your logo on it</h3><p>Rule 4.2.6. Apps made from a template or an app generator get rejected unless the business behind the content submits them itself. It's another reason to own your Apple account.</p>
{checklist("reject", "12 checks before you press send", "This is the list we work from. Tick them off as you go.", [
    ("Nothing says 'coming soon'", "No blank screens, sample text or dead buttons."),
    ("It's been used on real phones", "The smallest iPhone you support, the biggest, and an old one."),
    ("It copes with no signal", "Turn on flight mode halfway through a job and see what happens."),
    ("The demo login works", "Sign out, then sign in with exactly what you gave Apple."),
    ("The servers will stay up", "Including over a weekend while you wait."),
    ("Every link opens", "Support, privacy and terms, from inside the app and on the store page."),
    ("Buying, cancelling and restoring all work", "Then delete the app, put it back and restore again."),
    ("The price is clear before people pay", "How much, how often, and how to cancel."),
    ("Permissions explain themselves", "Say why you want the camera in plain words, and keep working if the answer is no."),
    ("Privacy answers match the app", "Include what outside tools collect."),
    ("You have the rights to every picture and name", "Logos, photos, fonts and music too."),
    ("The review notes tell the whole story", "What it does, who it's for and how to reach each part."),
])}
<h2 id="no">If Apple says no</h2>
<ol><li><b>Read the rule number.</b> The message names it. Look it up and read the whole rule.</li><li><b>Reply if they've misread it.</b> You can answer the reviewer in App Store Connect with a short video or steps.</li><li><b>Fix it and send it again</b> if they're right. Say what changed in the notes.</li><li><b>Appeal</b> if you still disagree. Keep it polite and stick to the rule.</li></ol>
<div class="ours"><h3>How ours went</h3><p>Both of our apps passed on the first try in the last week of December 2026. Each had its support, privacy and terms pages live first, and notes for the reviewer. On FirePrice we bought the paid plan, cancelled it, refunded it and restored it before we pressed send. Two apps isn't proof of a method. It's still the list we'd use on yours.</p></div>""",
        "faqs": [
            ("What is the App Store rejection rate?", "About 23% in 2025. Apple reviewed 9,100,620 submissions and rejected 2,093,244, according to its 2025 transparency report. That counts submissions, so one app can appear more than once."),
            ("What is the most common reason Apple rejects an app?", "Performance, which covers crashes, bugs, unfinished apps and missing information. It was behind 1,354,418 rejections in 2025."),
            ("Can I appeal an App Store rejection?", "Yes. You can reply to the reviewer in App Store Connect, and lodge an appeal if you think the rule was applied wrongly. If the reviewer is right, fixing it and sending it again is usually quicker."),
            ("Can Apple reject an app for being spam?", "Yes, under rule 4.3. Sending in many near-identical apps, such as one per suburb, is the example Apple gives."),
        ],
        "sources": [S_TRANS, S_RULES, S_REVIEW, ("Apple: account deletion", "https://developer.apple.com/support/offering-account-deletion-in-your-app/"), S_LU, S_FP],
        "next": ["put-an-app-on-the-app-store", "build-an-app-with-ai", "web-app-vs-mobile-app"],
    },
    {
        "slug": "how-long-does-it-take-to-build-an-app",
        "title": "How Long Does It Take to Build an App? Real Dates",
        "desc": "Typical build times from Australian agencies, the real dates for two live apps, and a planner that works back from your launch date.",
        "h1": "How long does it take to build an app?",
        "card": ("How long it takes", "Real dates from our two apps, and a planner that works back from your launch."),
        "short": "Australian agencies we checked allow one to three months for a simple app, two to six months for a mid-sized business app and five months to a year or more for a complex one. Apple's review is usually the short part, at under 48 hours for 90% of submissions.",
        "screen": '<div class="ms"><p class="t">Launch plan</p>' + rows(("Account", "2 weeks", 0), ("Build", "8 weeks", 0), ("Test", "2 weeks", 0), ("Apple", "1 week", 0)) + '<span class="stamp">Live</span></div>',
        "toc": [("typical", "Typical build times"), ("planner", "Plan back from your launch"), ("real", "Two real timelines"), ("slow", "What slows it down"), ("ai", "Does AI make it faster?")],
        "body": f"""
<h2 id="typical">Typical build times</h2>
{table(["Agency", "Simple", "Mid-sized", "Complex"], [
    ['<a href="https://www.webalive.com.au/how-much-does-it-cost-to-build-app/" rel="noopener">WebAlive</a>', "1 to 3 months", "3 to 6 months", "6 to 12+ months"],
    ['<a href="https://digital8.com.au/how-much-does-it-cost-to-develop-an-app-in-australia/" rel="noopener">Digital8</a>', "1 to 2 months", "2 to 4 months", "6+ months"],
    ['<a href="https://www.dotsquares.com/press-and-events/tech/app-development-cost-melbourne" rel="noopener">Dotsquares</a>', "6 to 10 weeks", "3 to 5 months", "5 to 9 months"],
], f"Published by Australian agencies, read on {CHECKED}")}
<div class="tool" id="plan-tool"><h2 id="planner">Plan back from your launch date</h2><form>
<div class="row"><label>When do you want it live?<input type="date" name="date"></label><label>Size of the first version<select name="size"><option value="6">Small: one job, about 6 weeks</option><option value="14" selected>Medium: a few jobs, about 14 weeks</option><option value="26">Large: many parts, about 26 weeks</option></select></label></div>
<div class="row"><label>Does your company have a D-U-N-S number?<select name="duns"><option value="n">No, or not sure</option><option value="y">Yes</option></select></label><label>Android as well?<select name="android"><option value="no">iPhone only</option><option value="business">Yes, with a business account</option><option value="personal">Yes, with a new personal account</option></select></label></div></form>
<div class="out" aria-live="polite"><p>Work back from your launch date and these are the days that matter.</p><ol></ol></div>
<p class="fine">Build weeks are middle-of-the-road guesses from the table above. Your quote will have the real ones. Two weeks of testing and a week for Apple are our allowances.</p></div>
<h2 id="real">Two real timelines</h2>
<p>These are our own apps, with the dates as they happened.</p>
{table(["", "Level Up Japanese", "FirePrice"], [
    ["What came first", "A lessons website, worked on over several months", "A web app, public on 25 December 2026"],
    ["iPhone version", "Redesigned and rebuilt for iPhone in late December 2026", "Added on 28 December 2026"],
    ["Sent to Apple", "29 December 2026", "29 December 2026"],
    ["On the App Store", "30 December 2026", "1 January 2027"],
])}
<p>Those last weeks were quick because the thinking had been done, the web versions existed and the same person made every decision. A business app with six people signing off on each screen won't move like that, and that's fine. Plan for the business you've got.</p>
<h2 id="slow">What slows an app down</h2>
<ul><li><b>Waiting on decisions.</b> Pick one person who can say yes.</li><li><b>Waiting on access.</b> Logins to the booking or accounting system often take longer than the code that uses them.</li><li><b>The company paperwork.</b> A new D-U-N-S number takes up to 5 business days, then up to 2 more to reach Apple.</li><li><b>Adding one more thing.</b> Put it on the list for version two.</li><li><b>Google's testing rule.</b> New personal accounts need 12 testers for 14 days straight.</li></ul>
<h2 id="ai">Does AI make it faster?</h2>
<p>Writing code, yes. We use it every day and it's a big part of how those December dates were possible. It doesn't speed up the meetings, the testing, the paperwork or Apple. Our guide to <a href="/app-development/build-an-app-with-ai/">building an app with AI</a> covers where it helps and where it caused us trouble.</p>""",
        "faqs": [
            ("How long does it take to build a simple app?", "Three Australian agencies we checked on 1 January 2027 publish between one and three months for a simple app."),
            ("How long does it take to build an app with AI?", "A rough working version can take days. Getting it ready for paying customers still takes weeks, because testing, payments, privacy and the store paperwork don't shrink much."),
            ("How long does App Store approval take?", "Apple says it reviews at least half of submissions in under 24 hours and 90% in under 48 hours. Allow a week in your plan in case it's knocked back once."),
            ("Can an app be ready for an event or a busy season?", "Often, if the first version does one job. Put the date in the planner on this page and it shows when the work has to start."),
        ],
        "sources": [S_WA, S_D8, S_DS, S_REVIEW, S_DUNS, S_GTEST, S_LU, S_FP],
        "next": ["app-development-cost-australia", "put-an-app-on-the-app-store", "build-an-app-with-ai"],
    },
    {
        "slug": "private-staff-app",
        "title": "Custom Apps for Staff: How to Keep an App Private",
        "desc": "Five ways to give staff an app the public can't see: web apps, Apple custom apps, unlisted links, managed Google Play and Apple's Enterprise Program.",
        "h1": "How to give your staff an app the public can't see",
        "card": ("Private apps for staff", "Five ways to hand out an app without putting it on public show."),
        "short": "The simplest private staff app is a web app behind your Microsoft 365 sign-in. If it needs the phone's camera or has to work offline, use an Apple custom app, which only appears for the organisations you name, and a managed Google Play private app for Android. Apple's Enterprise Program is only for organisations with 100 or more employees.",
        "screen": '<div class="ms"><p class="t">Work apps</p>' + rows(("Site checks", "Installed", 1), ("Stock count", "Installed", 1), ("Leave and rosters", "Installed", 1), ("Visible to public", "No", 0)) + '<span class="stamp">Staff only</span></div>',
        "toc": [("options", "Your five options"), ("pick", "Which one to pick"), ("leave", "When someone leaves"), ("security", "Before you build")],
        "body": f"""
<h2 id="options">Your five options</h2>
{table(["Option", "Who can get it", "Store review", "Good to know"], [
    ["Web app with a work sign-in", "Anyone you give an account", "None", "Works on every phone and computer. Changes go live straight away."],
    ["Apple custom app", "Only the organisations you name, through Apple Business", "Yes, by Apple", "Made for one business or a few. Apple wants sample data and a login for the review."],
    ["Apple unlisted app", "Anyone who has the link", "Yes, by Apple", "Hidden from search and charts. Handy for contractors and franchisees on their own phones. A link can be passed on, so keep a sign-in."],
    ["Managed Google Play private app", "Only the organisations you choose", "Google's own checks", "Android. Once an app is private it can't be made public later without starting a new listing."],
    ["Apple Enterprise Program", "Your employees only", "No App Store review", "Needs 100 or more employees and a check by Apple. Apple points most businesses to custom apps first."],
])}
<p>TestFlight isn't on the list on purpose. It's for testing, and each version stops working after 90 days.</p>
<h2 id="pick">Which one to pick</h2>
<ul><li><b>Office and field staff with signal:</b> start with the web app. If you're on Microsoft 365, people use the login they already have.</li><li><b>Sheds, basements and remote sites:</b> an Apple custom app, plus a managed Google Play app if anyone carries an Android.</li><li><b>Contractors, agents and franchisees on their own phones:</b> an unlisted app with a sign-in.</li><li><b>Hundreds of staff on company phones:</b> custom apps pushed out by your device management, such as Microsoft Intune, so nobody has to install anything.</li></ul>
<h2 id="leave">What happens when someone leaves</h2>
<p>Ask this before you ask about colours. If the app uses your Microsoft 365 logins, turning off the person's account shuts them out of the app as well. If it has its own list of usernames, somebody has to remember, and one day they won't.</p>
<p>Work out what stays on the phone too. An app that works offline keeps some data on the device. On company phones, device management can wipe it. On personal phones, keep as little as you can.</p>
{checklist("staff", "Eight things to settle before you build", "Take this into the first meeting with whoever builds it.", [
    ("The one job it does", "Written in a sentence a new starter would understand."),
    ("Who uses it, and on whose phone", "Company phones, personal phones or a shared tablet."),
    ("How they sign in", "The same work login as email, with two-step sign-in on."),
    ("Who can see what", "Staff, supervisors, office and outside contractors."),
    ("What has to work with no signal", "And what can wait until they're back in range."),
    ("Where the data lives", "Which country, who backs it up and how long you keep it."),
    ("How a leaver loses access", "One switch, tested before launch."),
    ("Who looks after it", "A name in your business and a name at your developer."),
])}
<h2 id="security">Before you build</h2>
<p>Check you aren't already paying for it. Microsoft 365 includes forms, lists and approvals that cover plenty of simple staff jobs, and we'll say so if that's the answer. When it isn't, the app, the logins and the phones should be planned together. We do all three: see <a href="/microsoft-365-support-adelaide.html">Microsoft 365 support</a> and <a href="/adelaide-managed-it-services.html">managed IT</a>.</p>""",
        "faqs": [
            ("Can I make an iPhone app just for my staff?", "Yes. Apple custom apps only appear for the organisations you name, through Apple Business. Unlisted apps are hidden from search and open from a link. A web app behind a work login is often simpler than either."),
            ("Does a private app still go through Apple's review?", "Custom and unlisted apps do. Apps in Apple's Enterprise Program don't go through App Store review, but that program needs 100 or more employees and Apple has to approve you."),
            ("What is an Apple custom app?", "An app made for a particular organisation. You pick who can see it, and it shows up for them in Apple Business, where their IT team can send it to staff phones."),
            ("Can we use TestFlight to give staff an app for good?", "No. Each TestFlight version can be tested for up to 90 days, so it would stop working. Use a custom app, an unlisted app or a web app."),
        ],
        "sources": [S_CUSTOM, S_UNLISTED, S_ENT, S_GPRIV, S_TF, ("Microsoft: adding apps to Intune", "https://learn.microsoft.com/en-us/intune/intune-service/apps/apps-add")],
        "next": ["web-app-vs-mobile-app", "business-app-ideas", "app-development-cost-australia"],
    },
    {
        "slug": "build-an-app-with-ai",
        "title": "Can You Build a Business App With AI? What We Found",
        "desc": "We used AI to help build two apps now live on the App Store. Here's what it did well, the faults it left behind, and when to call a person.",
        "h1": "Can you build a business app with AI?",
        "card": ("Building an app with AI", "What it did well on our two apps, and the faults it left behind."),
        "short": "Yes, up to a point. AI tools can write most of the code for a working app, and a first version you can show people can take days. They won't tell you when a refund doesn't switch off a subscription, or when two phones overwrite each other. Use AI to build it, and people to decide, test and answer for it.",
        "screen": '<div class="ms dk"><p class="t">Build a stock app</p>' + "".join(f'<code style="--i:{i}"{c}>{t}</code>' for i, (t, c) in enumerate([("&gt; screens made", ""), ("&gt; camera added", ""), ("&gt; payments added", ""), ("&gt; all tests pass", ""), ("! refund leaves plan on", " class=b"), ("! two phones clash", " class=b"), ("&gt; fixed and retested", "")])) + "</div>",
        "toc": [("good", "What it's good at"), ("wrong", "What went wrong for us"), ("risk", "The security problem"), ("you", "Doing it yourself"), ("help", "When to get help")],
        "body": f"""
<h2 id="good">What it's good at</h2>
<p>We build with AI coding tools every day, mainly Claude, and both of our App Store apps were made that way. It earns its place on these jobs.</p>
<ul><li><b>Getting to something you can tap.</b> You learn more from ten minutes with a rough app than from a month of meetings about one.</li><li><b>The dull parts.</b> Forms, lists, settings, and the fifth version of a screen.</li><li><b>Writing tests.</b> It will happily write hundreds of checks a person would skip.</li><li><b>Explaining old code.</b> Useful when you take over something nobody remembers.</li></ul>
<div class="ours" id="wrong"><h2>What went wrong on ours</h2><p>These all looked fine on screen. We found them by trying to break our own app in the week before the iPhone version went on sale.</p><ul><li><b>A paid plan stayed on after a refund.</b> The money went back and the customer kept the extras.</li><li><b>Two phones could overwrite each other.</b> With one backup shared between devices, a card added on one could vanish because of the other. We rewrote that part, then ran about 4,100 made-up two-phone situations until every card was accounted for.</li><li><b>A page spun forever with no signal.</b> No error, no way out.</li></ul><p>A demo would never have shown you any of them.</p></div>
<h2 id="risk">The security problem</h2>
<p>Veracode tested code written by AI models and found 45% of the samples failed its security tests. The code ran. It also had holes of the kind that end up in the news. Newer models may do better, but the habit to keep is the same: someone who knows what they're looking at checks logins, permissions and anything that touches customer details.</p>
<h2 id="you">If you want to do it yourself</h2>
<p>Go for it with these limits.</p>
{table(["Fine to do yourself", "Get a person to check"], [
    ["A working demo to show your team", "Anything that stores customer details"],
    ["A calculator, checklist or price list", "Logins and who can see what"],
    ["A tool only you use", "Payments, refunds and subscriptions"],
    ["A rough version to get a better quote", "Anything that runs while nobody is watching"],
])}
<p>If you take it to the App Store, Apple holds you to the same rules as everyone else. Rule 4.2.6 rejects apps made by a template or app generator unless the business behind the content sends them in itself, and rule 4.3 covers near-identical copies.</p>
<h2 id="help">When to get help</h2>
<p>Bring us the version you made. A demo you built on a weekend is a better brief than ten pages of notes, and we can usually tell you quickly which parts to keep. If you'd like your team to get good at this, we also do <a href="/ai-consultant-adelaide.html">AI consulting and training</a>.</p>""",
        "faqs": [
            ("Can AI build a whole app by itself?", "It can write most of a working app. It can't decide what your business needs, test it on real phones, answer to your customers or hold the Apple account. Those still need a person."),
            ("Will Apple reject an app built with AI?", "Apple judges the app, and using AI to write the code isn't a reason by itself. Apps from a template or app generator, apps that are too thin and near copies do get rejected."),
            ("Is AI-written code safe?", "Don't assume so. Veracode reported that 45% of the AI-written samples it tested failed security checks. Have someone review logins, permissions and anything that stores personal details."),
            ("Does using AI make an app cheaper?", "It cuts the hours spent writing code. Planning, testing, store paperwork and yearly upkeep are still there, so it makes an app cheaper without making it free."),
        ],
        "sources": [("Veracode: GenAI code security report", "https://www.veracode.com/blog/genai-code-security-report/"), S_RULES, S_LU, S_FP],
        "next": ["app-store-rejection-reasons", "how-long-does-it-take-to-build-an-app", "app-development-cost-australia"],
    },
    {
        "slug": "business-app-ideas",
        "title": "12 App Ideas for Business, Sorted by Industry",
        "desc": "Twelve app ideas for building, property, health, retail, food, warehouses and offices, with why people would open each one and how to start smaller.",
        "h1": "12 app ideas for business that people would open every week",
        "card": ("12 ideas by industry", "Why people would open each one, and how to start smaller."),
        "short": "The best business apps do one job that happens every week: checking a site, counting stock, reordering, approving a quote or finishing a short lesson. If you can't name who opens it and on what day, it's probably a website. Below are twelve ideas, each with a smaller version to try first.",
        "screen": '<div class="ms"><p class="t">Who opens it?</p>' + rows(("Site crew", "Daily", 1), ("Storeman", "Daily", 1), ("Regulars", "Weekly", 1), ("Buyers", "Saturdays", 1), ("Past customers", "Yearly", 0)) + "</div>",
        "toc": [("ideas", "The twelve ideas"), ("test", "A quick test for your idea"), ("live", "Two that are live")],
        "body": """
<h2 id="ideas">The twelve ideas</h2>
<p>These are ideas to start from. We haven't built all twelve. Filter by what you do.</p>
<div class="filt chips" role="group" aria-label="Filter ideas by industry">""" + "".join(f'<button type="button" class="chip" data-f="{k}" aria-pressed="{"true" if k == "all" else "false"}">{t}</button>' for k, t in [("all", "All"), ("build", "Building and trades"), ("prop", "Property"), ("health", "Health and care"), ("shop", "Retail and food"), ("stock", "Warehouse"), ("office", "Office")]) + "</div>" + "".join(
            f'<section class="idea" data-k="{k}"><h3>{n}. {t}</h3><p class="for">{w}</p><p>{d}</p><p><b>Start smaller:</b> {s}</p></section>' for n, (k, t, w, d, s) in enumerate([
                ("build", "Pre-start and site sign-in", "Opened by every crew, every morning", "Ladders, leads, first aid, who's on site. Photos attached, sent when there's signal, and easy to find when someone asks six months later.", "one checklist for one site, as a web app."),
                ("build office", "Variations approved on the spot", "Opened by supervisors, several times a week", "Take a photo, write what changed and the price, and the client signs on your phone. The office has it before you're back in the ute.", "a form that emails a signed PDF."),
                ("build stock", "Tool and plant tracker", "Opened whenever something goes missing", "Scan a sticker to see who has it, when it's due for a service and where it was last used.", "stickers and a shared list for your 30 dearest items."),
                ("prop", "Buyer's Saturday planner", "Opened by buyers every weekend", "Saved homes, inspection times in driving order, documents and offers, under your agency's name. They keep you on the phone after the sale.", "a saved-homes page on your website."),
                ("prop office", "Building manager's log", "Opened daily by managers and contractors", "Faults, photos, contractor visits and keys for each building, with a record the owners can read.", "one building and one contractor."),
                ("health", "Client visits and forms", "Opened before each visit", "Forms done at home, reminders that get read and directions to the door. Health details need tighter security, so plan that first.", "online forms linked from your reminder texts."),
                ("health office", "Short training with sign-off", "Opened for five minutes a day", "Manual handling, privacy and new equipment as small lessons with a quiz. Managers see who has finished.", "one topic that people get wrong the most."),
                ("shop", "Reorder and pick up", "Opened by regulars every week", "The usual in two taps, paid and ready when they walk in. Apple takes no cut on real goods.", "online ordering on your website for your top 20 items."),
                ("shop", "Members' club", "Opened when there's a reason to", "Early access, points and events for your best customers. It only works if the offers are good, so sort those out first.", "a members' list and a monthly offer."),
                ("stock shop", "Stocktake by camera", "Opened daily in the stockroom", "Point, count, done. Low items go on an order for someone to approve. Our FirePrice app already reads several items from one photo.", "barcode scanning into a spreadsheet."),
                ("stock build", "Proof of delivery", "Opened at every drop", "Photo, signature, time and place. Disputes get settled by looking it up.", "a web form with a photo and a name."),
                ("office", "Client portal", "Opened whenever a client needs an answer", "Documents, approvals and progress in one place, behind one login, instead of a hundred email threads.", "a shared folder per client, set up properly."),
            ], 1)) + """
<h2 id="test">A quick test for your idea</h2>
<ol><li><b>Name the person.</b> "Customers" is too wide. "The storeman at Lonsdale" is right.</li><li><b>Name the day.</b> When do they open it, and what made them?</li><li><b>Name what it replaces.</b> A paper form, a phone call, a spreadsheet.</li><li><b>Count it.</b> How many times a week, and how many minutes each?</li></ol>
<p>If you can fill in all four, you have something worth a price. Our guide to <a href="/app-development/web-app-vs-mobile-app/">web apps and mobile apps</a> tells you which kind it should be.</p>
<div class="ours" id="live"><h3>Two that are live now</h3><p><a href="https://apps.apple.com/au/app/level-up-japanese/id6853313842" rel="noopener">Level Up Japanese</a> gets people through short lessons every day, which is the same problem as staff training. <a href="https://apps.apple.com/au/app/fireprice-card-price-tracker/id6853039405" rel="noopener">FirePrice</a> reads items with the camera and keeps a running value, which is the same problem as a stocktake. Both are ours, and both are free to download if you want to see how we work.</p></div>""",
        "faqs": [
            ("What kind of app is best for a business?", "One that replaces a job you already do every week, such as a paper checklist, a phone order or a stock count. It's easier to get people to change how they do something than to start something new."),
            ("How do I know if my app idea is any good?", "Name the person who opens it, the day they open it and what it replaces. Then show a rough version to five of those people and watch what they do."),
            ("Will someone steal my app idea?", "It's rare for an idea alone to be worth stealing. If you're worried, ask for a confidentiality agreement before you share the detail."),
        ],
        "sources": [S_RULES, S_LU, S_FP],
        "next": ["web-app-vs-mobile-app", "private-staff-app", "app-development-cost-australia"],
    },
    {
        "slug": "app-development-agreement",
        "title": "App Development Agreement: 14-Point Checklist (AU)",
        "desc": "Paying for an app doesn't automatically mean you own the code in Australia. 14 things to get in writing before you sign, free to copy or print.",
        "h1": "Who owns your app? 14 things to get in writing",
        "card": ("Who owns your app?", "14 things to get in writing before you sign with any developer."),
        "short": "In Australia, paying a developer doesn't automatically make the code yours. Under the Copyright Act the author usually owns it first, and a transfer only works if it's in writing and signed by the person handing it over. Get that, plus your own Apple and Google accounts, before any work starts.",
        "screen": '<div class="ms"><p class="t">In writing</p>' + rows(("Who owns the code", "You", 1), ("Apple account", "Yours", 1), ("Price and stages", "Agreed", 1), ("Handover", "Listed", 1)) + '<span class="stamp">Signed</span></div>',
        "toc": [("law", "What the law says"), ("checklist", "The 14 points"), ("ask", "Questions for any developer"), ("warning", "Warning signs")],
        "body": f"""
<h2 id="law">What the law says</h2>
<p>Computer programs are covered by copyright in Australia, and you don't register it. Section 35 of the Copyright Act makes the author the first owner, with exceptions such as work done by an employee as part of their job. An outside developer isn't your employee.</p>
<p>Section 196 says a transfer has no effect unless it's in writing and signed by, or for, the person giving it up. So an invoice marked "paid in full" leaves a gap. One clause closes it.</p>
<p>This is general information, and your lawyer should read the real agreement. The list below gives them a head start.</p>
{checklist("agreement", "The 14 points", "Use it on any developer, us included.", [
    ("The code becomes yours", "In writing, signed by the developer, with the date or payment that triggers it."),
    ("What they keep", "Most developers reuse their own building blocks. Make sure you have a permanent right to use those parts."),
    ("Outside parts are listed", "Free and paid tools inside the app, and what their licences let you do."),
    ("The store accounts are yours", "Apple and Google, in your company's name, with the developer added as a user."),
    ("So are the other accounts", "Hosting, web address, email sending, maps and payments."),
    ("The first version is written down", "What it does, and what it doesn't."),
    ("Price and stages", "What you pay and what you can see working before each payment."),
    ("How changes are priced", "Agreed before the work, every time."),
    ("Phones it must work on", "Oldest system, smallest screen, and whether Android is included."),
    ("Who fixes faults, for how long", "And what counts as a fault."),
    ("If Apple or Google says no", "Who fixes it and who pays."),
    ("Yearly upkeep", "Price, what's covered and how fast they answer."),
    ("Customer details", "Where they're kept, who can see them and who tells you if something leaks."),
    ("How it ends", "What gets handed over, in what form, and how soon."),
])}
<h2 id="ask">Questions for any developer</h2>
<ol><li><b>Can I download something you've published?</b> Look at the seller name on the store page.</li><li><b>Who will write it?</b> The person in the meeting, a team overseas, or both.</li><li><b>What would you leave out of version one?</b> Good ones have an answer ready.</li><li><b>What happens if you get sick or sell up?</b> You want the code somewhere you can reach.</li><li><b>What will it cost me in year two?</b></li></ol>
<h2 id="warning">Warning signs</h2>
<ul><li>A full price before anyone has asked who uses it.</li><li>They want the app in their own Apple account "to make it easier".</li><li>No mention of testing, privacy or upkeep.</li><li>Nothing to tap until the very end.</li><li>Most of the money up front.</li></ul>
<div class="ours"><h3>How we do it</h3><p>Your Apple and Google accounts, in your name, with us added as a user. A written price before we start. Early versions on your phone while there's time to change them. Ownership of the code set out in the agreement you sign.</p></div>""",
        "faqs": [
            ("Do I own the code if I paid for the app?", "Not automatically. In Australia the author is usually the first owner of copyright, and a transfer needs to be in writing and signed by them. Ask for that clause before work starts."),
            ("What should be in an app development agreement?", "At least who owns the code, whose store accounts are used, what the first version includes, price and stages, who fixes faults, yearly upkeep, privacy and what's handed over at the end."),
            ("Should I use an app development agreement template?", "A template is a fair start, but many are written for other countries. Have an Australian lawyer check ownership, privacy and how it ends."),
            ("Can I move my app to another developer?", "Yes, if you have the code and the accounts. Apple also lets one account transfer an app to another, but it's far easier when the app was in your account from the start."),
        ],
        "sources": [S_ACT, S_BGOV, S_RULES, S_ENROLL],
        "next": ["app-development-cost-australia", "put-an-app-on-the-app-store", "build-an-app-with-ai"],
    },
]
