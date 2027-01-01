"""Words for /level-up-japanese/ and the guides under it. Build with: python3 scripts/levelup_pages.py

Every number about the app was counted from the app or read from its App Store page on 1 January 2027.
If prices, station counts or the free lessons change in the app, change them here too.
In body text, {{say:clip|Japanese|romaji|English}} makes a tap-to-hear phrase. A clip of "-" uses the phone's own Japanese voice.
"""

UPDATED = "2027-01-01"
STORE = "https://apps.apple.com/app/id6853313842"
APPSITE = "https://level-up-japanese.vercel.app"

S_STORE = ("Level Up Japanese on the App Store: price, size and iPhone version", STORE)
S_JNTO = ("Japan National Tourism Organization: Japanese language for visitors", "https://www.japan.travel/en/plan/japanese-language/")
S_HOTLINE = ("Japan National Tourism Organization: Japan Visitor Hotline", "https://www.japan.travel/en/plan/hotline/")
S_FSI = ("US Department of State: foreign language training times", "https://www.state.gov/foreign-language-training/")
S_BAGS = ("Jakarta Post: Japan begins charging for plastic bags, 1 July 2020", "https://www.thejakartapost.com/news/2020/07/01/japan-begins-charging-for-plastic-bags")
S_TAX = ("Japan Ministry of Finance: consumption tax", "https://www.mof.go.jp/english/policy/tax_policy/consumption_tax/")
S_TAXCUT = ("KPMG: Japan's temporary consumption tax cut on food from 1 April 2027", "https://kpmg.com/us/en/taxnewsflash/news/2026/11/japan-temporary-consumption-tax-food-beverages.html")

# code, kana, kanji, romaji, colour, what you can do after it, a real thing about the place
STATIONS = [
    ("なりた", "成田", "Narita", "#E5371F", "Read your first 10 hiragana", "You can already read あか (red) and かき (persimmon)."),
    ("あきはばら", "秋葉原", "Akihabara", "#7A3FF2", "Say hello and read real words", "Your first greetings, read in Japanese letters."),
    ("あさくさ", "浅草", "Asakusa", "#D97500", "Introduce yourself", "Say who you are and where you've come from."),
    ("しんじゅく", "新宿", "Shinjuku", "#1C9E4B", "Ask questions and point at things", "This one, that one, how much?"),
    ("よこはま", "横浜", "Yokohama", "#0A86D1", "Read every hiragana, and count", "Order two of something without using your fingers."),
    ("なごや", "名古屋", "Nagoya", "#B87C00", "Order food and drink", "The last free station. You can now get fed anywhere in Japan."),
    ("きょうと", "京都", "Kyoto", "#C2185B", "Read katakana and shop", "Coffee, sizes, brands and most of a convenience store."),
    ("なら", "奈良", "Nara", "#6F7F18", "Say what you like and want", "Talk about hobbies, cravings and plans."),
    ("おおさか", "大阪", "Osaka", "#0B8A82", "Handle time, place and direction", "You can now read both alphabets in full."),
    ("こうべ", "神戸", "Kobe", "#2D5BE3", "Hold everyday conversations", "Make polite requests and ask permission."),
    ("ひろしま", "広島", "Hiroshima", "#D9482B", "Talk about yesterday, and say why", "Past tense, reasons and comparisons."),
    ("はかた", "博多", "Hakata", "#5B4B8A", "Read signs and talk about your day", "Over 80 kanji by the end of the main line."),
    ("せんだい", "仙台", "Sendai", "#1E8E5A", "Buy tickets and take taxis", "Includes how to ask someone to slow down."),
    ("もりおか", "盛岡", "Morioka", "#3F6FA8", "Check in, and fix a lost booking", "Even when the desk can't find your name."),
    ("あおもり", "青森", "Aomori", "#CF2E3F", "Read a menu and order your way", "Counter seats, ticket machines and firmer noodles."),
    ("はこだて", "函館", "Hakodate", "#0B7285", "Cope when things go wrong", "Find a lost bag, see a doctor, post a parcel."),
    ("さっぽろ", "札幌", "Sapporo", "#2F76CB", "Make plans and meet friends", "The end of the line: real talk with real people."),
]

BOARD = [
    ("Eating out", [
        ("futari-desu", "二人です。", "Futari desu.", "Table for two."),
        ("osusume-wa-nan-desu-ka", "おすすめは何ですか？", "Osusume wa nan desu ka?", "What do you recommend?"),
        ("raamen-o-hitotsu-kudasai", "ラーメンを一つください。", "Rāmen o hitotsu kudasai.", "One ramen, please."),
        ("sumimasen-okaikei-onegaishimasu", "すみません、お会計お願いします。", "Sumimasen, okaikei onegai shimasu.", "Excuse me, the bill please.")]),
    ("Trains", [
        ("eki-wa-doko-desu-ka", "駅はどこですか？", "Eki wa doko desu ka?", "Where is the station?"),
        ("sumimasen-toukyou-made-ikura-desu-ka", "すみません。東京までいくらですか？", "Sumimasen. Tōkyō made ikura desu ka?", "Excuse me. How much is it to Tokyo?"),
        ("tsugi-no-densha-wa-nanji-desu-ka", "次の電車は何時ですか？", "Tsugi no densha wa nanji desu ka?", "What time is the next train?"),
        ("koko-de-tomete-kudasai", "ここで止めてください。", "Koko de tomete kudasai.", "Please stop here. (In a taxi.)")]),
    ("Shops", [
        ("kore-o-kudasai", "これをください。", "Kore o kudasai.", "This one, please."),
        ("ikura-desu-ka", "いくらですか？", "Ikura desu ka?", "How much is it?"),
        ("iie-daijoubu-desu", "いいえ、大丈夫です。", "Iie, daijōbu desu.", "No thanks, I'm fine."),
        ("arigatou-gozaimasu", "ありがとうございます。", "Arigatō gozaimasu.", "Thank you very much.")]),
    ("When you're stuck", [
        ("sumimasen", "すみません。", "Sumimasen.", "Excuse me. Also sorry, and thanks."),
        ("mou-ichido-onegaishimasu", "もう一度お願いします。", "Mō ichido onegai shimasu.", "One more time, please."),
        ("sumimasen-yukkuri-onegaishimasu", "すみません、ゆっくりお願いします。", "Sumimasen, yukkuri onegai shimasu.", "Sorry, slowly please."),
        ("chekkuin-o-onegaishimasu-yoyaku-ga-arimasu", "チェックインをお願いします。予約があります。", "Chekkuin o onegai shimasu. Yoyaku ga arimasu.", "Check-in, please. I have a booking.")]),
]

HUB = {
    "title": "Japanese Learning App for Travel | Level Up Japanese",
    "og": "Learn Japanese before your trip",
    "desc": "Learn Japanese before your trip with Level Up Japanese, an iPhone app that works offline. Every letter and 6 of 17 stations are free. No ads, no account.",
    "answer": [
        "Level Up Japanese is an iPhone app that teaches beginners to read, hear and speak Japanese before a trip to Japan. You ride 17 stations from Narita to Sapporo, starting with your first letters and finishing with real conversations. It works with no signal, has no ads and needs no account.",
        "The first 6 stations are free, along with all 208 hiragana and katakana letters, the travel phrasebook, your reviews and the games. Level Up Pro opens the other 11 stations by the month, by the year or with one payment for good.",
    ],
    "facts": [
        ("Device", "iPhone, iOS 17 or later"), ("Price", "Free to start. Pro is optional"), ("Works offline", "Yes, all of it"), ("Ads", "None"),
        ("Account", "Not needed"), ("Data collected", "None. Progress stays on your iPhone"), ("Level", "Complete beginner, up to JLPT practice"), ("Made by", "Essetech, Adelaide, Australia"),
    ],
    "screens": [
        ("home", "#FFC31F", "#16233f", "One line, one next step", "Open the app and your next stop is waiting. Just press Go."),
        ("write", "#7A3FF2", "#fff", "Write it with your finger", "Trace each letter stroke by stroke and get checked as you go."),
        ("talk", "#E5371F", "#fff", "Practise real places", "33 scenes, from the ramen counter to a lost hotel booking."),
        ("battle", "#16233f", "#fff", "Beat the spirit to ride on", "Every station ends in a quick battle that checks what stuck."),
        ("review", "#0A84D0", "#fff", "It brings words back", "Reviews arrive just before you'd forget. Wrong answers tell you why."),
        ("phrases", "#1C8A45", "#fff", "Phrases for your trip", "Tap one to hear it, or show it full screen to the person helping you."),
    ],
    "fits": [
        "You're going to Japan and want to read signs and order food yourself",
        "You've never studied Japanese, or only know a few words",
        "You'd like to study on a plane or a train with no signal",
        "You want to pay once, or not pay at all",
    ],
    "nofits": [
        "You use Android. The app is iPhone only. <a href=\"" + APPSITE + "/play\" rel=\"noopener\">The free lessons also run in a web browser</a>",
        "You want live lessons with a teacher. Use a tutor, and use this for practice between lessons",
        "You want to chat freely with an AI. The conversations here are written scenes, not a chatbot",
        "You live in the European Union. The app isn't sold on the App Store there yet",
    ],
    "checks": [
        ("Does it teach you to read?", "Menus, signs and ticket machines are in Japanese letters. Apps that only show English spelling leave you stuck at the door.", "Yes. All 208 letters, free"),
        ("Does it work offline?", "You'll study on the plane, and you'll need phrases where there's no signal.", "Yes, lessons and audio"),
        ("Will you hear it spoken?", "Station staff won't slow down unless you ask. You need practice listening.", "Yes, with a slow button"),
        ("Does it cover your trip?", "Ordering, tickets, hotels and getting help matter more than \"the apple is red\".", "Yes. 33 scenes in real places"),
        ("What does it cost after the trial?", "Check the price after any free week, and whether you can pay just once.", "Free, monthly, yearly or once"),
        ("Does it punish mistakes?", "Some apps lock you out when you get things wrong. You learn by getting things wrong.", "No lives to lose in lessons"),
    ],
    "faqs": [
        ("What is the best app to learn Japanese for travel?", "The best one for a trip teaches you to read the letters, works offline and covers ordering, trains and hotels. Level Up Japanese was built around those three things, and we make it, so weigh that up. Try the free stations first and keep whichever app you actually open every day."),
        ("Is Level Up Japanese free?", "Yes, to start and for as long as you like. The first 6 stations, all 208 letters, 6 conversations, the phrasebook, reviews and games are free. Level Up Pro opens the rest. In Australia it's $14.99 a month, $89.99 a year with 7 days free, or $199.99 once. Apple shows the price for your country before you pay."),
        ("Does it work without internet?", "Yes. Lessons, audio, reviews and the phrasebook all work with no signal once the app is on your iPhone. That includes planes, trains and the countryside."),
        ("Is there an Android version?", "Not at the moment. It's an iPhone app for iOS 17 or later. On Android or a computer you can use the <a href=\"" + APPSITE + "/play\" rel=\"noopener\">free lessons in your web browser</a>."),
        ("How long before my trip should I start?", "Start now, even if you leave next week. A week of short sessions is enough for the phrases and some letters. A month gives you time for all of hiragana and the food and shopping lessons. Our <a href=\"/level-up-japanese/how-long-does-it-take-to-learn-hiragana/\">hiragana calculator</a> works out the days for you."),
        ("Do I need to learn to read Japanese?", "You can visit without it, but it makes the trip easier and more fun. Letters get you through station signs, drinks menus and convenience stores. See <a href=\"/level-up-japanese/how-much-japanese-do-i-need-to-visit-japan/\">how much Japanese you need to visit Japan</a>."),
        ("Can I learn kanji with it?", "Yes. The course teaches 100 kanji, each with its meaning, readings, strokes and a word you'll use. The JLPT lists go much further, with more than 2,200 kanji and 8,000 words. This practice is independent and isn't connected with the JLPT."),
        ("What happens if I miss a day?", "Nothing is lost. Your progress stays, and you can win your streak back. There's no energy meter and no adverts."),
        ("Who makes Level Up Japanese?", "Essetech, a technology company in Adelaide, South Australia. We design and build apps for businesses too, and this one is ours. Email jonathon@essetech.com.au if you find a mistake or get stuck."),
    ],
}
GUIDES = [
    {
        "slug": "how-much-japanese-do-i-need-to-visit-japan",
        "card": ("How much Japanese do you need to visit Japan?", "Pick your plans and get a short list of phrases."),
        "title": "How Much Japanese Do I Need to Visit Japan?",
        "h1": "How much Japanese do I need to visit Japan?",
        "desc": "You can visit Japan with no Japanese. About ten phrases and the katakana letters make it far easier. Pick your plans and get your own phrase list.",
        "kon": "kon-look-r", "tone": "#FFE3D3",
        "short": "None, strictly speaking. Big stations, airports and most hotels have English signs, and plenty of visitors get by with a smile and a translation app. But about ten phrases and the katakana letters change the trip: you can order, pay, ask for help and read a drinks menu without your phone.",
        "toc": [("list", "Make your list"), ("where", "Where English runs out"), ("ten", "The ten phrases"), ("read", "Which letters help most"), ("time", "How long it takes")],
        "body": """
<h2 id="list">Make your own list</h2>
<p>Tick what you'll be doing. The list changes to match, and you can tap any phrase to hear it.</p>
{{tool:pick}}
<h2 id="where">Where English runs out</h2>
<p>In central Tokyo, Kyoto and Osaka you'll see English on train signs, ticket machines and many menus. It thins out quickly in the places people remember most:</p>
<ul><li><b>Small restaurants.</b> A handwritten menu on the wall, no pictures, one person cooking.</li><li><b>Ramen shops.</b> You often pay at a ticket machine by the door before you sit down.</li><li><b>Country trains and buses.</b> Announcements may only be in Japanese.</li><li><b>Family-run inns.</b> The owner may speak very little English, and will love that you tried.</li><li><b>Clinics and chemists.</b> This is where a few words matter most.</li></ul>
<p>If something goes wrong, the Japan National Tourism Organization runs a visitor hotline in English, Chinese and Korean, 24 hours a day: 050-3816-2787. Save it before you fly. For an ambulance or fire call 119, and for police call 110.</p>
<h2 id="ten">The ten phrases that do most of the work</h2>
{{say:sumimasen|すみません。|Sumimasen.|Excuse me. Also sorry, and thanks.}}
{{say:arigatou-gozaimasu|ありがとうございます。|Arigatō gozaimasu.|Thank you very much.}}
{{say:kore-o-kudasai|これをください。|Kore o kudasai.|This one, please.}}
{{say:ikura-desu-ka|いくらですか？|Ikura desu ka?|How much is it?}}
{{say:hai-onegaishimasu|はい、お願いします。|Hai, onegai shimasu.|Yes, please.}}
{{say:iie-daijoubu-desu|いいえ、大丈夫です。|Iie, daijōbu desu.|No thanks, I'm fine.}}
{{say:eki-wa-doko-desu-ka|駅はどこですか？|Eki wa doko desu ka?|Where is the station?}}
{{say:osusume-wa-nan-desu-ka|おすすめは何ですか？|Osusume wa nan desu ka?|What do you recommend?}}
{{say:sumimasen-okaikei-onegaishimasu|すみません、お会計お願いします。|Sumimasen, okaikei onegai shimasu.|Excuse me, the bill please.}}
{{say:mou-ichido-onegaishimasu|もう一度お願いします。|Mō ichido onegai shimasu.|One more time, please.}}
<p>Learn <b>sumimasen</b> first. It gets a waiter's attention, says sorry when you bump someone, and thanks a stranger who held the lift.</p>
<h2 id="read">Which letters help most</h2>
<p>Japanese uses three sets of characters. For a short trip, learn katakana first. It spells out borrowed words, so once you can sound out ビール you'll hear "beeru" and know it's beer. Hiragana comes next, because station signs show every name in it. Kanji can wait, apart from a handful such as 出口 (exit), 入口 (entrance), 男 (men) and 女 (women).</p>
<p>We explain the order in <a href="/level-up-japanese/hiragana-or-katakana-first/">hiragana or katakana first</a>.</p>
<h2 id="time">How long it takes</h2>
<table><thead><tr><th>Time you have</th><th>What to aim for</th></tr></thead><tbody><tr><td>One evening</td><td>The ten phrases above, said out loud</td></tr><tr><td>One week</td><td>The phrases, plus katakana</td></tr><tr><td>One month</td><td>Both alphabets, ordering food and buying tickets</td></tr><tr><td>Three months</td><td>Short conversations, and menus with some kanji</td></tr></tbody></table>
<p>These are our estimates for about 15 minutes a day. They aren't a promise, because everyone learns at a different speed.</p>
""",
        "faqs": [
            ("Can I travel in Japan with only English?", "Yes. Large stations, airports, chain hotels and major sights are used to visitors who only speak English. Small restaurants, country areas and clinics are harder, so carry a translation app and a few phrases."),
            ("Is it rude to speak English in Japan?", "No. Start with \"sumimasen\" before you switch to English. It shows respect and gives the other person a second to get ready."),
            ("Should I learn Japanese or use a translation app?", "Use both. An app is best for long or important things such as allergies. Short phrases are faster than a phone when you're ordering, paying or saying thank you."),
            ("What is the most useful word in Japan?", "Sumimasen (すみません). It means excuse me, sorry and, in many small moments, thank you."),
        ],
        "sources": [S_JNTO, S_HOTLINE, S_STORE], "next": ["hiragana-or-katakana-first", "how-to-order-food-in-japanese", "konbini-japanese-phrases"],
    },
    {
        "slug": "how-to-order-food-in-japanese",
        "card": ("How to order food in Japanese", "Walk through a whole meal, from the door to the bill."),
        "title": "How to Order Food in Japanese, Step by Step",
        "h1": "How to order food in Japanese",
        "desc": "To order food in Japanese, point and say kore o kudasai. Walk through a whole meal with audio, from your table to the bill, plus ramen ticket machines.",
        "kon": "kon-laugh", "tone": "#FFE9B8",
        "short": "Point at what you want and say \"kore o kudasai\" (これをください), which means \"this one, please\". Add \"hitotsu\" for one or \"futatsu\" for two. When you've finished, say \"okaikei onegai shimasu\" (お会計お願いします) for the bill. Those two lines will get you through most meals in Japan.",
        "toc": [("meal", "Walk through a meal"), ("count", "One, two, three"), ("ramen", "Ramen ticket machines"), ("diet", "Allergies and diets"), ("bill", "Paying the bill")],
        "body": """
<h2 id="meal">Walk through a meal</h2>
<p>This is how dinner at a small restaurant usually goes. Tap the lines to hear them.</p>
{{tool:meal}}
<h2 id="count">One, two, three</h2>
<p>Japanese has special counting words for things like dishes. You only need the first few. Put the number after the food: ramen o <b>hitotsu</b> kudasai.</p>
<table><thead><tr><th>How many</th><th>Japanese</th><th>Say it</th></tr></thead><tbody><tr><td>One</td><td lang="ja">一つ</td><td>hitotsu</td></tr><tr><td>Two</td><td lang="ja">二つ</td><td>futatsu</td></tr><tr><td>Three</td><td lang="ja">三つ</td><td>mittsu</td></tr><tr><td>Four</td><td lang="ja">四つ</td><td>yottsu</td></tr></tbody></table>
<p>People are counted differently. For a table, say <b>hitori</b> (one person), <b>futari</b> (two people) or <b>san-nin</b> (three people), then "desu".</p>
<h2 id="ramen">Ramen ticket machines</h2>
<p>Many ramen shops have a machine by the door. You pay there first, then hand over your ticket.</p>
<ol><li>Put your money in. Older machines only take cash, often 1,000 yen notes.</li><li>Press the button for your bowl. The top left button is often the house special.</li><li>Take the ticket (食券, shokken) and your change.</li><li>Sit down and put the ticket on the counter.</li></ol>
<p>The cook may ask how you'd like it. These three answers cover most of it:</p>
<table><thead><tr><th>You want</th><th>Japanese</th><th>Say it</th></tr></thead><tbody><tr><td>Normal, please</td><td lang="ja">普通で</td><td>futsū de</td></tr><tr><td>Firmer noodles</td><td lang="ja">硬めで</td><td>katame de</td></tr><tr><td>A large serve</td><td lang="ja">大盛りで</td><td>ōmori de</td></tr></tbody></table>
<h2 id="diet">Allergies and diets</h2>
<p>For a serious allergy, carry a card written in Japanese and show it. Don't rely on your accent. These lines help with everyday choices:</p>
{{say:-|食物アレルギーがあります。|Shokumotsu arerugī ga arimasu.|I have a food allergy.}}
{{say:-|ナッツが入っていますか？|Nattsu ga haitte imasu ka?|Does this contain nuts?}}
{{say:-|肉と魚を食べません。|Niku to sakana o tabemasen.|I don't eat meat or fish.}}
<p>If you're vegetarian, ask about <b>dashi</b> (だし) as well. It's a fish stock used in soups and sauces that look meat free.</p>
<h2 id="bill">Paying the bill</h2>
<p>Catch someone's eye and say "sumimasen, okaikei onegai shimasu". In many places you take the slip to the till by the door. Put your money in the small tray rather than the person's hand. There's no tipping, and leaving coins on the table may get you chased down the street to have them returned.</p>
<p>As you leave, say this one. It makes people's day.</p>
{{say:gochisousama-deshita-mata-kimasu|ごちそうさまでした。また来ます！|Gochisōsama deshita. Mata kimasu!|Thank you for the meal. I'll come again!}}
""",
        "faqs": [
            ("How do you say \"can I have this\" in Japanese?", "Point and say \"kore o kudasai\" (これをください). To sound a little softer, say \"kore o onegai shimasu\" (これをお願いします). Both are polite."),
            ("How do you ask for the bill in Japanese?", "Say \"okaikei onegai shimasu\" (お会計お願いします). Start with \"sumimasen\" to get someone's attention."),
            ("How do you call a waiter in Japan?", "Say \"sumimasen\" clearly. Some restaurants have a button on the table. Calling out is normal and isn't rude."),
            ("What do you say before eating in Japan?", "\"Itadakimasu\" (いただきます), a thank you for the food, said with your hands together. Afterwards say \"gochisōsama deshita\" (ごちそうさまでした)."),
            ("Do you tip in Japan?", "No. Tipping isn't expected and can cause confusion. A \"gochisōsama deshita\" on the way out is the better thank you."),
        ],
        "sources": [S_JNTO, S_STORE], "next": ["how-to-read-a-japanese-menu", "konbini-japanese-phrases", "how-much-japanese-do-i-need-to-visit-japan"],
    },
    {
        "slug": "konbini-japanese-phrases",
        "card": ("Convenience store Japanese", "What the cashier is asking, and what to say back."),
        "title": "Konbini Japanese: What the Cashier Asks You",
        "h1": "Konbini Japanese: what the cashier is asking you",
        "desc": "At a Japanese convenience store you'll be asked about a bag, heating your food and a point card. Hear each question and learn the two replies you need.",
        "kon": "kon-wave", "tone": "#D6EEFB",
        "short": "A konbini cashier will usually ask up to four things: do you want a bag, shall I heat this up, do you have a point card, and do you need chopsticks. You can answer all of them with \"hai, onegai shimasu\" (yes, please) or \"daijōbu desu\" (no thanks, I'm fine).",
        "toc": [("till", "Practise at the till"), ("words", "Listen for these words"), ("say", "Things to ask"), ("tax", "Eat in or take away")],
        "body": """
<p>Konbini (コンビニ) is short for convenience store. 7-Eleven, FamilyMart and Lawson are the big three, and they'll feed you very well. The only hard part is the quick, polite Japanese at the till.</p>
<h2 id="till">Practise at the till</h2>
<p>You've put an onigiri and a hot meal on the counter. Here it comes.</p>
{{tool:till}}
<h2 id="words">Listen for one word</h2>
<p>You don't need to catch the whole sentence. Staff use very polite wording that changes from shop to shop, but the key word stays the same.</p>
<table><thead><tr><th>You hear</th><th>Japanese</th><th>It's about</th></tr></thead><tbody><tr><td>fukuro</td><td lang="ja">袋</td><td>A bag. Shops have had to charge for plastic bags since July 2020, usually a few yen</td></tr><tr><td>atatame</td><td lang="ja">温め</td><td>Heating up your food</td></tr><tr><td>pointo kādo</td><td lang="ja">ポイントカード</td><td>A point card. You don't have one, so "daijōbu desu"</td></tr><tr><td>ohashi</td><td lang="ja">お箸</td><td>Chopsticks</td></tr><tr><td>nenrei kakunin</td><td lang="ja">年齢確認</td><td>An age check for alcohol. Touch the button on the screen</td></tr></tbody></table>
<h2 id="say">Things you might want to ask</h2>
{{say:sumimasen-onigiri-wa-doko-desu-ka|すみません、おにぎりはどこですか？|Sumimasen, onigiri wa doko desu ka?|Excuse me, where are the rice balls?}}
{{say:-|温めてください。|Atatamete kudasai.|Please heat it up.}}
{{say:-|カードは使えますか？|Kādo wa tsukaemasu ka?|Can I pay by card?}}
{{say:-|トイレを借りてもいいですか？|Toire o karite mo ii desu ka?|May I use the toilet?}}
<p>Be careful with <b>daijōbu desu</b>. It means "I'm fine", so after a question it's a polite no. If you do want the bag, say "hai, onegai shimasu".</p>
<h2 id="tax">Eat in or take away?</h2>
<p>Some shops have a few seats and will ask which you're doing, because the tax is different. Food you take away is taxed at 8% and food you eat in the shop at 10%. From 1 April 2027 the takeaway rate is due to drop to 1% for two years, while eating in stays at 10%.</p>
<table><thead><tr><th>You want</th><th>Japanese</th><th>Say it</th></tr></thead><tbody><tr><td>To take it away</td><td lang="ja">持ち帰りで</td><td>mochikaeri de</td></tr><tr><td>To eat it here</td><td lang="ja">ここで食べます</td><td>koko de tabemasu</td></tr></tbody></table>
<p>It's good reading practice, too. Coffee, sandwiches, ice cream and most brand names are written in katakana, so once you know it you can read a lot of the shelf.</p>
""",
        "faqs": [
            ("What does konbini mean?", "It's the Japanese word for a convenience store, short for \"konbiniensu sutoa\". You'll see it written コンビニ."),
            ("What do I say if I don't want a bag?", "Say \"daijōbu desu\" (大丈夫です) with a small wave of the hand, or \"fukuro wa irimasen\" (袋はいりません), I don't need a bag."),
            ("What does irasshaimase mean, and do I reply?", "\"Irasshaimase\" (いらっしゃいませ) means welcome. You don't need to answer. A nod or a smile is plenty."),
            ("Can I pay by card at a Japanese convenience store?", "The big chains take cards, phone payments and train cards such as Suica. Carry some cash for small shops and older ticket machines."),
        ],
        "sources": [S_BAGS, S_TAX, S_TAXCUT, S_STORE], "next": ["how-to-order-food-in-japanese", "hiragana-or-katakana-first", "how-to-read-a-japanese-menu"],
    },
    {
        "slug": "how-long-does-it-take-to-learn-hiragana",
        "card": ("How long does it take to learn hiragana?", "Set your minutes a day and get a finish date."),
        "title": "How Long Does It Take to Learn Hiragana?",
        "h1": "How long does it take to learn hiragana?",
        "desc": "Most beginners can learn the 46 basic hiragana in one to two weeks at 15 minutes a day. Use the calculator to get your own finish date for both alphabets.",
        "kon": "kon-look", "tone": "#E6DCFF",
        "short": "About one to two weeks for the 46 basic hiragana, at around 15 minutes a day. Katakana has the same 46 sounds and usually goes faster, so most people can read both alphabets slowly within a month. Reading them quickly takes longer and comes from seeing them in real words.",
        "toc": [("calc", "Work out your date"), ("count", "How many letters"), ("plan", "A plan that works"), ("slow", "What slows people down"), ("after", "What comes next")],
        "body": """
<h2 id="calc">Work out your finish date</h2>
{{tool:calc}}
<h2 id="count">How many letters are there, really?</h2>
<p>You'll see the numbers 46, 71 and 104, and they're all right. It depends on what you count.</p>
<table><thead><tr><th>Set</th><th>Hiragana</th><th>Katakana</th><th>What it is</th></tr></thead><tbody><tr><td>Basic letters</td><td>46</td><td>46</td><td>The ones to learn first</td></tr><tr><td>With small marks</td><td>25</td><td>25</td><td>か becomes が. Same letter, two dots</td></tr><tr><td>Two-letter sounds</td><td>33</td><td>33</td><td>き and a small ゃ make きゃ, kya</td></tr><tr><td><b>Total</b></td><td><b>104</b></td><td><b>104</b></td><td><b>208 altogether</b></td></tr></tbody></table>
<p>The second and third rows are mostly free. Once you know the basic letters and two small rules, you can read them.</p>
<h2 id="plan">A plan that works</h2>
<ol><li><b>Five letters at a time.</b> The alphabet is already in rows of five: あ い う え お, then か き く け こ.</li><li><b>Say it, then write it.</b> Tracing a letter with your finger helps it stick, even if you never plan to write by hand.</li><li><b>Use a picture for each one.</b> く looks like a beak, and a bird says "ku". Silly is good.</li><li><b>Read a real word straight away.</b> After ten letters you can read あか (red), いえ (house) and えき (station).</li><li><b>Test old letters before new ones.</b> Two minutes of yesterday's letters beats ten minutes of new ones.</li></ol>
<p>That's how the course in Level Up Japanese is laid out. You read your first 10 hiragana at station one and finish the set at station five. Every letter is free.</p>
<h2 id="slow">What slows people down</h2>
<ul><li><b>Leaning on English spelling.</b> If "arigatou" is printed above ありがとう, your eyes will read the English every time. Cover it up.</li><li><b>Look-alikes.</b> Everyone mixes up さ and き, ぬ and め, わ, れ and ね. Practise them side by side.</li><li><b>Long gaps.</b> Ten minutes a day works better than an hour on Sunday.</li></ul>
<h2 id="after">What comes next</h2>
<p>Hiragana is the quickest win in Japanese, and the rest is a longer ride. The US Department of State puts Japanese in its hardest group for English speakers, at about 2,200 class hours to reach a professional level. You need nothing like that for a holiday. Ordering dinner, buying a ticket and reading a station sign are weeks away, not years.</p>
""",
        "faqs": [
            ("Can I learn hiragana in a day?", "You can memorise the 46 basic letters in a day of hard work, and some people do. Most will have faded by the next morning unless you review them for a week or so afterwards."),
            ("How long does it take to learn hiragana and katakana?", "About two to four weeks for both at 15 minutes a day. Katakana is usually quicker because you already know the sounds."),
            ("Do I have to learn to write hiragana by hand?", "No. Reading is what you'll use on a trip. Tracing the strokes does help you remember them and tell look-alikes apart."),
            ("Is it worth learning hiragana for a short trip?", "Yes, if you have a week or more. Station signs show names in hiragana. If you only have a few days, learn a handful of phrases and the katakana on menus first."),
        ],
        "sources": [S_FSI, S_STORE], "next": ["hiragana-or-katakana-first", "how-much-japanese-do-i-need-to-visit-japan", "how-to-read-a-japanese-menu"],
    },
    {
        "slug": "hiragana-or-katakana-first",
        "card": ("Hiragana or katakana first?", "The answer changes if you're packing a suitcase."),
        "title": "Should I Learn Hiragana or Katakana First?",
        "h1": "Should I learn hiragana or katakana first?",
        "desc": "Learn hiragana first if you want to learn Japanese. Learn katakana first if you fly within a month, because menus and shops use it. Try reading six words.",
        "kon": "kon-look", "tone": "#FFD9E5",
        "short": "Learn hiragana first if you plan to keep studying, because it's used in every sentence and for all the grammar. Learn katakana first if you're flying to Japan within a month, because it spells borrowed words such as beer, coffee and hotel that you'll know as soon as you sound them out.",
        "toc": [("try", "Read six words now"), ("diff", "What's the difference"), ("choose", "Which one suits you"), ("kanji", "Where kanji fits")],
        "body": """
<h2 id="try">Read six words right now</h2>
<p>These are all in katakana, and you already know every one of them. Say the sounds out loud, then tap to check.</p>
{{tool:words}}
<p>That's why katakana is so handy for travellers. You learn the sound and the meaning comes free.</p>
<h2 id="diff">What's the difference?</h2>
<p>They're two ways of writing the same sounds, a bit like capital and small letters. Hiragana is curvy and katakana is angular.</p>
<table><thead><tr><th></th><th>Hiragana</th><th>Katakana</th></tr></thead><tbody><tr><td>Looks like</td><td lang="ja">あ か さ た な</td><td lang="ja">ア カ サ タ ナ</td></tr><tr><td>Used for</td><td>Japanese words and grammar</td><td>Borrowed words, foreign names, sound effects</td></tr><tr><td>Basic letters</td><td>46</td><td>46</td></tr><tr><td>Where you'll see it</td><td>Station signs, children's books, every sentence</td><td>Menus, shops, brands, hotel signs</td></tr><tr><td>Your own name</td><td>Rarely</td><td>Yes, unless your name is Japanese</td></tr></tbody></table>
<h2 id="choose">Which one suits you?</h2>
<ul><li><b>You fly in under a month:</b> katakana first, along with ten phrases.</li><li><b>You want to learn the language:</b> hiragana first, then katakana straight after. Don't stop in between, or katakana never quite sticks.</li><li><b>You love anime or manga:</b> hiragana first. It's printed in small letters beside the kanji in many manga.</li><li><b>You want to sit the JLPT:</b> both, before you start anything else.</li></ul>
<p>In Level Up Japanese, hiragana runs from station one to station five and katakana follows from station seven. Every letter is free, so you can jump to the katakana practice early if your flight is soon.</p>
<h2 id="kanji">Where does kanji fit?</h2>
<p>After both. Kanji are the characters that stand for meanings, and real Japanese mixes all three. In ラーメンを食べます (I eat ramen), the first word is katakana, を and べます are hiragana, and 食 is a kanji that means eat. Learn a few useful ones early, such as 出口 (exit) and 駅 (station), and pick up the rest as you go.</p>
<p>For menu kanji, see <a href="/level-up-japanese/how-to-read-a-japanese-menu/">how to read a Japanese menu</a>.</p>
""",
        "faqs": [
            ("Should I learn hiragana and katakana at the same time?", "It's better to finish one first. The sounds are the same, so learning them together makes it easy to mix them up. Leave a few days between them at most."),
            ("Is katakana harder than hiragana?", "Not really, but it feels harder because you see it less, and letters such as シ and ツ or ソ and ン look alike. Practise those pairs side by side."),
            ("Can I skip katakana?", "Not if you're going to Japan. Menus, drinks, hotel names and most of a convenience store are written in it."),
            ("Can I learn Japanese without kanji?", "You can speak and get around without it. You'll need some kanji to read menus, signs and anything written for adults."),
        ],
        "sources": [S_STORE, S_JNTO], "next": ["how-long-does-it-take-to-learn-hiragana", "how-to-read-a-japanese-menu", "how-much-japanese-do-i-need-to-visit-japan"],
    },
    {
        "slug": "how-to-read-a-japanese-menu",
        "card": ("How to read a Japanese menu", "Tap a real-looking menu until it makes sense."),
        "title": "How to Read a Japanese Menu (No Kanji Needed)",
        "h1": "How to read a Japanese menu",
        "desc": "To read a Japanese menu, find the price, then the last character, then the meat. Tap through a sample menu and learn the 20 characters that matter.",
        "kon": "kon-laugh", "tone": "#D9F2DF",
        "short": "Start with the price, then look at the end of the dish name, which tells you what it is: 丼 is a rice bowl, 定食 is a set meal and 焼き is something grilled or fried. Then look for the meat: 牛 is beef, 豚 is pork and 鶏 is chicken. About 20 characters cover most everyday menus.",
        "toc": [("menu", "Try this menu"), ("meat", "What's in it"), ("cook", "How it's cooked"), ("kind", "What kind of dish"), ("price", "Prices and extras")],
        "body": """
<h2 id="menu">Try this menu</h2>
<p>It's made up, but it's what you'll see on the wall of a small diner. Tap each line.</p>
{{tool:menu}}
<h2 id="meat">First, what's in it?</h2>
<table><thead><tr><th>Character</th><th>Say it</th><th>It means</th></tr></thead><tbody><tr><td lang="ja">牛</td><td>gyū</td><td>Beef</td></tr><tr><td lang="ja">豚</td><td>buta or ton</td><td>Pork</td></tr><tr><td lang="ja">鶏 or 鳥</td><td>tori</td><td>Chicken</td></tr><tr><td lang="ja">魚</td><td>sakana</td><td>Fish</td></tr><tr><td lang="ja">海老 or エビ</td><td>ebi</td><td>Prawn</td></tr><tr><td lang="ja">卵 or 玉子</td><td>tamago</td><td>Egg</td></tr><tr><td lang="ja">野菜</td><td>yasai</td><td>Vegetables</td></tr></tbody></table>
<h2 id="cook">Next, how is it cooked?</h2>
<table><thead><tr><th>Character</th><th>Say it</th><th>It means</th></tr></thead><tbody><tr><td lang="ja">焼</td><td>yaki</td><td>Grilled or pan fried</td></tr><tr><td lang="ja">揚</td><td>age</td><td>Deep fried</td></tr><tr><td lang="ja">煮</td><td>ni</td><td>Simmered</td></tr><tr><td lang="ja">生</td><td>nama</td><td>Raw. But 生ビール is draught beer</td></tr><tr><td lang="ja">刺身</td><td>sashimi</td><td>Sliced raw fish</td></tr></tbody></table>
<h2 id="kind">Then, what kind of dish?</h2>
<table><thead><tr><th>Character</th><th>Say it</th><th>It means</th></tr></thead><tbody><tr><td lang="ja">丼</td><td>don</td><td>A bowl of rice with something on top</td></tr><tr><td lang="ja">定食</td><td>teishoku</td><td>A set meal, usually with rice, soup and pickles</td></tr><tr><td lang="ja">麺</td><td>men</td><td>Noodles</td></tr><tr><td lang="ja">汁</td><td>shiru or jiru</td><td>Soup</td></tr><tr><td lang="ja">御飯 or ご飯</td><td>gohan</td><td>Rice</td></tr></tbody></table>
<p>Now put them together. 牛丼 is beef plus rice bowl: gyūdon. 焼き鳥 is grilled plus chicken: yakitori. You've just read two dishes.</p>
<h2 id="price">Prices and extras</h2>
<p>Prices end in 円 (yen). Look for 税込, which means tax is included, or 税抜, which means it isn't. On older menus you may see kanji numbers: 五百円 is 500 yen and 千円 is 1,000 yen.</p>
<ul><li><span lang="ja">大</span> large, <span lang="ja">中</span> medium, <span lang="ja">小</span> small</li><li><span lang="ja">本日のおすすめ</span> today's recommendation</li><li><span lang="ja">飲み放題</span> all you can drink</li><li><span lang="ja">売り切れ</span> sold out</li></ul>
<p>At an izakaya (a Japanese pub) you may get a small dish you didn't order. It's called <b>otōshi</b> and works like a cover charge, usually a few hundred yen.</p>
<p>Still stuck? Ask for the best thing on it:</p>
{{say:osusume-wa-nan-desu-ka|おすすめは何ですか？|Osusume wa nan desu ka?|What do you recommend?}}
{{say:-|英語のメニューはありますか？|Eigo no menyū wa arimasu ka?|Do you have an English menu?}}
""",
        "faqs": [
            ("Do restaurants in Japan have English menus?", "Many in big cities do, and lots have pictures or plastic models in the window. Small local places often have neither. Ask \"Eigo no menyū wa arimasu ka?\""),
            ("What does 定食 mean on a Japanese menu?", "Teishoku, a set meal. You usually get a main dish with rice, miso soup and pickles for one price. It's often the best value at lunch."),
            ("How do I read prices on a Japanese menu?", "Look for 円 or ¥. Some older places write numbers in kanji: 一 is 1, 五 is 5, 百 is hundred and 千 is thousand, so 八百円 is 800 yen."),
            ("Can I use my phone to translate a menu?", "Yes, and it's handy for printed menus. Handwritten ones often confuse it, which is when knowing a few characters pays off."),
        ],
        "sources": [S_JNTO, S_STORE], "next": ["how-to-order-food-in-japanese", "hiragana-or-katakana-first", "konbini-japanese-phrases"],
    },
]

# ---------- the interactive parts. All of the words are in the page, so they work without a script and can be read by search engines. ----------
MEAL = [
    ("Arriving", ("irasshaimase-nanmei-sama-desu-ka", "いらっしゃいませ！何名様ですか？", "Irasshaimase! Nanmei-sama desu ka?", "Welcome! How many people?"), [("futari-desu", "二人です。", "Futari desu.", "Two of us.")], "One person is \"hitori\". Holding up fingers works too."),
    ("The menu", ("irasshaimase-menyuu-desu", "メニューです。", "Menyū desu.", "Here's the menu."), [("osusume-wa-nan-desu-ka", "おすすめは何ですか？", "Osusume wa nan desu ka?", "What do you recommend?")], "The best question in any restaurant, in any country."),
    ("Ordering", ("go-chuumon-wa", "ご注文は？", "Go-chūmon wa?", "Your order?"), [("raamen-o-hitotsu-kudasai", "ラーメンを一つください。", "Rāmen o hitotsu kudasai.", "One ramen, please."), ("kore-o-kudasai", "これをください。", "Kore o kudasai.", "This one, please. (Point.)")], "Not sure how to say it? Point and use the second one."),
    ("Drinks", ("onomimono-wa", "お飲み物は？", "Onomimono wa?", "And to drink?"), [("-", "お水をください。", "Omizu o kudasai.", "Water, please."), ("-", "ビールをください。", "Bīru o kudasai.", "A beer, please.")], "Water or tea is usually free."),
    ("Before you eat", None, [("itadakimasu", "いただきます。", "Itadakimasu.", "Thank you for this food.")], "Hands together, then eat. Slurping noodles is fine."),
    ("The bill", None, [("sumimasen-okaikei-onegaishimasu", "すみません、お会計お願いします。", "Sumimasen, okaikei onegai shimasu.", "Excuse me, the bill please.")], "Often you pay at the till by the door, not at the table."),
]
TILL = [
    ("The bag", ("fukuro-wa-irimasu-ka", "袋はいりますか？", "Fukuro wa irimasu ka?", "Do you need a bag?"), [("hai-onegaishimasu", "はい、お願いします。", "Hai, onegai shimasu.", "Yes, please."), ("iie-daijoubu-desu", "いいえ、大丈夫です。", "Iie, daijōbu desu.", "No thanks, I'm fine.")], "Listen for \"fukuro\". It means bag."),
    ("Heating it up", ("-", "温めますか？", "Atatamemasu ka?", "Shall I heat this up?"), [("hai-onegaishimasu", "はい、お願いします。", "Hai, onegai shimasu.", "Yes, please."), ("iie-daijoubu-desu", "いいえ、大丈夫です。", "Iie, daijōbu desu.", "No thanks, I'm fine.")], "Say yes for a hot meal. In some areas they'll offer to heat an onigiri too."),
    ("The point card", ("pointokaado-wa-arimasu-ka", "ポイントカードはありますか？", "Pointo kādo wa arimasu ka?", "Do you have a point card?"), [("iie-daijoubu-desu", "いいえ、大丈夫です。", "Iie, daijōbu desu.", "No, I'm fine.")], "You can say no to this one every time."),
    ("Chopsticks", ("-", "お箸はいりますか？", "Ohashi wa irimasu ka?", "Do you need chopsticks?"), [("hai-onegaishimasu", "はい、お願いします。", "Hai, onegai shimasu.", "Yes, please.")], "Say yes if you're eating it on the train or back at the hotel."),
    ("Paying", ("zenbu-de-gohyaku-en-desu", "全部で五百円です。", "Zenbu de gohyaku-en desu.", "That's 500 yen in total."), [("-", "カードでお願いします。", "Kādo de onegai shimasu.", "By card, please.")], "The amount is on the screen, so you can just look."),
]
WORDS = [("ラーメン", "ra-a-me-n", "ramen"), ("ビール", "bi-i-ru", "beer"), ("コーヒー", "ko-o-hi-i", "coffee"), ("ホテル", "ho-te-ru", "hotel"), ("トイレ", "to-i-re", "toilet"), ("メニュー", "me-nyu-u", "menu")]
MENU = [("牛丼", "gyūdon", "Beef rice bowl", "牛 beef + 丼 rice bowl", "550円"), ("親子丼", "oyakodon", "Chicken and egg rice bowl", "親子 parent and child + 丼 rice bowl. The joke is the chicken and the egg", "800円"), ("焼き魚定食", "yakizakana teishoku", "Grilled fish set meal", "焼き grilled + 魚 fish + 定食 set meal", "980円"), ("唐揚げ", "karaage", "Japanese fried chicken", "揚げ means deep fried", "600円"), ("豚汁", "tonjiru", "Pork and vegetable miso soup", "豚 pork + 汁 soup", "300円"), ("生ビール（中）", "nama bīru, chū", "Draught beer, medium", "生 fresh from the tap + 中 medium", "580円")]
PICK = [
    ("Eating out", True, [("kore-o-kudasai", "これをください。", "Kore o kudasai.", "This one, please."), ("sumimasen-okaikei-onegaishimasu", "すみません、お会計お願いします。", "Sumimasen, okaikei onegai shimasu.", "Excuse me, the bill please.")]),
    ("Taking trains", True, [("eki-wa-doko-desu-ka", "駅はどこですか？", "Eki wa doko desu ka?", "Where is the station?"), ("tsugi-no-densha-wa-nanji-desu-ka", "次の電車は何時ですか？", "Tsugi no densha wa nanji desu ka?", "What time is the next train?")]),
    ("Shopping", False, [("ikura-desu-ka", "いくらですか？", "Ikura desu ka?", "How much is it?"), ("iie-daijoubu-desu", "いいえ、大丈夫です。", "Iie, daijōbu desu.", "No thanks, I'm fine.")]),
    ("Staying in an inn", False, [("chekkuin-o-onegaishimasu-yoyaku-ga-arimasu", "チェックインをお願いします。予約があります。", "Chekkuin o onegai shimasu. Yoyaku ga arimasu.", "Check-in, please. I have a booking."), ("-", "朝食は何時からですか？", "Chōshoku wa nanji kara desu ka?", "What time does breakfast start?")]),
    ("Catching taxis", False, [("-", "ここまでお願いします。", "Koko made onegai shimasu.", "Take me here, please. (Show the address.)"), ("koko-de-tomete-kudasai", "ここで止めてください。", "Koko de tomete kudasai.", "Please stop here.")]),
    ("Leaving the cities", False, [("-", "英語のメニューはありますか？", "Eigo no menyū wa arimasu ka?", "Do you have an English menu?"), ("sumimasen-yukkuri-onegaishimasu", "すみません、ゆっくりお願いします。", "Sumimasen, yukkuri onegai shimasu.", "Sorry, slowly please.")]),
]
