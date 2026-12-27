#!/usr/bin/env python3
"""Write the five defence, ASD Essentials, ISO 42001, high-trust ICT and DIDG pages.

Run from the repo root:
    python3 scripts/build-defence-pages.py
    python3 scripts/footer-links.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://www.essetech.com.au"
CHECKED = "27 December 2026"

ORG = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": BASE + "/#business",
    "name": "Essetech",
    "legalName": "Essetech Pty Ltd",
    "url": BASE + "/",
    "logo": BASE + "/essetech-logo.png",
    "image": BASE + "/og-image.png",
    "telephone": "+61404311791",
    "email": "support@essetech.com.au",
    "address": {
        "@type": "PostalAddress",
        "addressLocality": "Brooklyn Park",
        "addressRegion": "SA",
        "postalCode": "5032",
        "addressCountry": "AU",
    },
    "areaServed": [
        {
            "@type": "City",
            "name": "Adelaide",
            "containedInPlace": {"@type": "State", "name": "South Australia"},
        },
        {"@type": "Country", "name": "Australia"},
    ],
    "priceRange": "$$",
    "openingHoursSpecification": [
        {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            "opens": "08:00",
            "closes": "18:00",
        }
    ],
    "founder": {"@id": BASE + "/about.html#jonathon-battifuoco"},
    "sameAs": [
        "https://www.google.com/maps?cid=16344603218736363948",
        "https://www.youtube.com/@Essetech_IT",
        "https://www.facebook.com/p/Essetech-100087886136587/",
        "https://abr.business.gov.au/ABN/View?abn=33697426163",
        "https://www.linkedin.com/company/essetech-adelaide/",
    ],
    "hasMap": "https://www.google.com/maps?cid=16344603218736363948",
    "slogan": "Your monthly IT manager in Adelaide",
}

ARROW = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>'
PHONE = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>'
TICK = '<svg class="w-5 h-5 text-fire-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>'

STYLE = r"""
        *{font-family:'Inter','Inter Fallback',system-ui,-apple-system,sans-serif}
        h1,h2{font-family:'Space Grotesk','Space Grotesk Fallback','Inter','Inter Fallback',system-ui,sans-serif;letter-spacing:-.02em;font-synthesis-weight:none}
        h1,h2,h3{text-wrap:balance}
        .gradient-text{background:linear-gradient(135deg,#f4633f 0%,#E84425 50%,#f89075 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
        .btn-shimmer{position:relative;overflow:hidden;transition:all .3s ease;box-shadow:0 4px 20px rgba(232,68,37,0.3)}
        .btn-shimmer::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent);transition:left .5s ease}
        .btn-shimmer:hover::before{left:100%}
        .btn-shimmer:hover{transform:translateY(-3px);box-shadow:0 8px 40px rgba(232,68,37,0.45)}
        .header-scrolled{background:rgba(17,26,51,0.95)!important;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);box-shadow:0 4px 30px rgba(0,0,0,0.2)}
        .faq-item{transition:all .3s ease;border:1px solid rgba(184,196,225,0.3)}
        .faq-item:hover{border-color:rgba(78,106,175,0.4);box-shadow:0 4px 20px rgba(78,106,175,0.08)}
        .faq-item.active{border-color:rgba(232,68,37,0.3);box-shadow:0 4px 30px rgba(232,68,37,0.08)}
        .faq-answer{max-height:0;overflow:hidden;transition:max-height .5s cubic-bezier(.22,1,.36,1),padding .3s ease}
        .faq-answer.open{max-height:900px;padding-top:12px;padding-bottom:4px}
        .faq-icon{transition:transform .4s cubic-bezier(.22,1,.36,1)}
        .faq-icon.rotated{transform:rotate(135deg)}
        .mobile-menu{transform:translateX(100%);transition:transform .4s cubic-bezier(.22,1,.36,1)}
        .mobile-menu.open{transform:translateX(0)}
        .reveal{opacity:0;transform:translateY(40px);transition:all .8s cubic-bezier(.22,1,.36,1)}
        .visible{opacity:1!important;transform:none!important}
        .service-card{transition:all .4s ease}
        .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
        .compare-table{min-width:640px}
        .compare-table td,.compare-table th{vertical-align:top}
        .table-hint{display:none}
        @media (max-width:767px){.table-hint{display:block}}
        .service-card:hover{transform:translateY(-6px);box-shadow:0 20px 60px rgba(78,106,175,0.12)}
        .hero-mesh{position:relative;overflow:hidden}
        .hero-mesh::before{content:'';position:absolute;top:-50%;left:-50%;width:200%;height:200%;background:conic-gradient(from 180deg at 50% 50%,#111a33 0deg,#1e2b50 50deg,#2e4070 110deg,#E84425 175deg,#3e5590 235deg,#4E6AAF 295deg,#111a33 360deg);animation:meshRotate 16s linear infinite;opacity:0.5;will-change:transform}
        @keyframes meshRotate{0%{transform:rotate(0deg) scale(1)}50%{transform:rotate(180deg) scale(1.18)}100%{transform:rotate(360deg) scale(1)}}
        .orb{position:absolute;border-radius:50%;filter:blur(70px);animation:orbFloat 7s ease-in-out infinite;pointer-events:none;will-change:transform,opacity}
        .orb-1{width:460px;height:460px;background:rgba(232,68,37,0.34);top:8%;right:-6%;animation-delay:0s}
        .orb-2{width:360px;height:360px;background:rgba(78,106,175,0.38);bottom:8%;left:-6%;animation-delay:-3s}
        .orb-3{width:300px;height:300px;background:rgba(244,99,63,0.26);top:48%;left:38%;animation-delay:-5s}
        .orb-4{width:280px;height:280px;background:rgba(78,106,175,0.3);top:22%;right:28%;animation-delay:-6.5s}
        .orb-5{width:240px;height:240px;background:rgba(232,68,37,0.24);bottom:16%;right:10%;animation-delay:-2s}
        @keyframes orbFloat{0%,100%{transform:translate(0,0) scale(1);opacity:.82}50%{transform:translate(24px,-62px) scale(1.16);opacity:1}}
        .particles{position:absolute;inset:0;overflow:hidden;pointer-events:none}
        .particle{position:absolute;width:3px;height:3px;background:rgba(255,255,255,0.5);border-radius:50%;animation:particleRise linear infinite;box-shadow:0 0 6px rgba(255,255,255,0.45)}
        @keyframes particleRise{0%{transform:translateY(100vh) scale(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateY(-20vh) scale(1);opacity:0}}
        .hero-mesh>.relative{z-index:1}
"""

HEADER = """    <header id="header" class="fixed top-0 left-0 right-0 z-50 bg-navy-900 transition-all duration-500">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-20">
                <a href="https://www.essetech.com.au/" class="flex items-center gap-3 group">
                    <img src="essetech-logo-160.webp" width="160" height="160" alt="Essetech IT Consulting Adelaide" class="h-12 w-auto transition-transform duration-300 group-hover:scale-105 brightness-0 invert">
                </a>
                <nav class="hidden md:flex items-center gap-8">
                    <a href="https://www.essetech.com.au/" class="text-sm font-medium text-white/70 hover:text-white transition-all duration-300">Home</a>
                    <a href="https://www.essetech.com.au/#services" class="text-sm font-medium text-white/70 hover:text-white transition-all duration-300">Services</a>
                    <a href="https://www.essetech.com.au/#who-we-help" class="text-sm font-medium text-white/70 hover:text-white transition-all duration-300">Who We Help</a>
                    <a href="https://www.essetech.com.au/#faq" class="text-sm font-medium text-white/70 hover:text-white transition-all duration-300">FAQ</a>
                    <a href="https://www.essetech.com.au/#contact" class="text-sm font-medium text-white/70 hover:text-white transition-all duration-300">Contact</a>
                    <a href="/pricing-adelaide.html" class="text-sm font-medium text-white/70 hover:text-white transition-all duration-300">Pricing</a>
                    <a href="/contact.html" class="btn-shimmer inline-flex items-center gap-2 bg-fire-500 text-white px-6 py-2.5 rounded-full text-sm font-semibold">
                        Book a 15-min call
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                    </a>
                </nav>
                <button id="menuToggle" class="md:hidden text-white p-2" aria-label="Menu">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
                </button>
            </div>
        </div>
        <div id="mobileMenu" class="mobile-menu fixed top-0 right-0 w-80 h-full bg-navy-900/95 backdrop-blur-xl shadow-2xl z-50 p-8 pt-24 md:hidden">
            <button id="menuClose" aria-label="Close menu" class="absolute top-6 right-6 text-white/80 hover:text-white"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
            <nav class="flex flex-col gap-6">
                <a href="https://www.essetech.com.au/" class="mobile-link text-lg font-medium text-white/90 hover:text-fire-400 transition-colors">Home</a>
                <a href="https://www.essetech.com.au/#services" class="mobile-link text-lg font-medium text-white/90 hover:text-fire-400 transition-colors">Services</a>
                <a href="https://www.essetech.com.au/#contact" class="mobile-link text-lg font-medium text-white/90 hover:text-fire-400 transition-colors">Contact</a>
                <a href="/pricing-adelaide.html" class="mobile-link text-lg font-medium text-white/90 hover:text-fire-400 transition-colors">Pricing</a>
                <a href="/contact.html" class="mobile-link btn-shimmer inline-flex items-center justify-center gap-2 bg-fire-500 text-white px-6 py-3 rounded-full text-base font-semibold mt-4">Book a 15-min call</a>
            </nav>
        </div>
    </header>
"""

FOOTER = """    <footer class="bg-navy-900 py-16 relative">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid md:grid-cols-2 lg:grid-cols-5 gap-10 md:gap-8">
                <div class="lg:col-span-2">
                    <div class="flex items-center gap-3 mb-4"><img src="essetech-logo-160.webp" width="160" height="160" alt="Essetech IT Consulting Adelaide" class="h-10 w-auto brightness-0 invert"></div>
                    <p class="text-white/60 text-sm leading-relaxed max-w-sm">Adelaide-based IT support and managed services. We make technology seamless, secure, and invisible so you can focus on what matters most.</p>
                </div>
                <div>
                    <h3 class="text-sm font-bold text-white uppercase tracking-wider mb-4">Services</h3>
                    <ul class="space-y-3">
                        <li><a href="/adelaide-managed-it-services.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">Managed IT Services</a></li>
                        <li><a href="/fractional-it-manager-adelaide.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">Fractional IT Manager</a></li>
                        <li><a href="/adelaide-it-support.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">IT Support</a></li>
                        <li><a href="/cybersecurity-adelaide.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">Cybersecurity</a></li>
                        <li><a href="/cloud-solutions-adelaide.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">Cloud Solutions</a></li>
                        <li><a href="/secure-ai-enablement-adelaide.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">Secure AI Enablement</a></li>
                        <li><a href="/web-design-adelaide.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">Web Design</a></li>
                        <li><a href="/pricing-adelaide.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">Pricing</a></li>
                    </ul>
                </div>
                <!-- SPECIALIST LINKS START (scripts/footer-links.py) --><div><h3 class="text-sm font-bold text-white uppercase tracking-wider mb-4">Specialist help</h3><ul class="space-y-3"></ul></div><!-- SPECIALIST LINKS END -->
                <div>
                    <h3 class="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact</h3>
                    <ul class="space-y-3">
                        <li><a href="/about.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">About Essetech</a></li>
                        <li><a href="/contact.html" class="text-sm text-white/60 hover:text-fire-400 transition-colors">Contact us</a></li>
                        <li><a href="mailto:support@essetech.com.au" class="text-sm text-white/60 hover:text-fire-400 transition-colors">support@essetech.com.au</a></li>
                        <li><a href="tel:0404311791" class="text-sm text-white/60 hover:text-fire-400 transition-colors">0404 311 791</a></li>
                        <li><span class="text-sm text-white/60">Brooklyn Park, Adelaide SA</span></li>
                    </ul>
                </div>
            </div>
            <div class="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                <p class="text-xs text-white/60">&copy; 2026 Essetech. All rights reserved.</p>
                <div class="flex gap-6">
                    <a href="/privacy.html" class="text-xs text-white/60 hover:text-white transition-colors">Privacy Policy</a>
                    <a href="/terms.html" class="text-xs text-white/60 hover:text-white transition-colors">Terms of Use</a>
                </div>
            </div>
        </div>
    </footer>
"""

SCRIPTS = """    <script>
    const header=document.getElementById('header');
    window.addEventListener('scroll',()=>header.classList.toggle('header-scrolled',window.scrollY>50));
    const menuToggle=document.getElementById('menuToggle'),menuClose=document.getElementById('menuClose'),mobileMenu=document.getElementById('mobileMenu');
    menuToggle.addEventListener('click',()=>mobileMenu.classList.add('open'));
    menuClose.addEventListener('click',()=>mobileMenu.classList.remove('open'));
    document.querySelectorAll('.mobile-link').forEach(l=>l.addEventListener('click',()=>mobileMenu.classList.remove('open')));
    const revealObserver=new IntersectionObserver((entries)=>{
        entries.forEach(entry=>{
            if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}
        });
    },{threshold:0.08,rootMargin:'0px 0px -40px 0px'});
    document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));
    document.querySelectorAll('.faq-toggle').forEach(toggle=>{
        toggle.addEventListener('click',()=>{
            const answer=toggle.nextElementSibling;
            const icon=toggle.querySelector('.faq-icon');
            const item=toggle.parentElement;
            const isOpen=answer.classList.contains('open');
            document.querySelectorAll('.faq-answer').forEach(a=>a.classList.remove('open'));
            document.querySelectorAll('.faq-icon').forEach(i=>i.classList.remove('rotated'));
            document.querySelectorAll('.faq-item').forEach(i=>i.classList.remove('active'));
            if(!isOpen){answer.classList.add('open');icon.classList.add('rotated');item.classList.add('active')}
        });
    });
    </script>
    <script>
    (function(){
        var c=document.getElementById('particles');
        if(!c)return;
        var palette=['255,255,255','255,255,255','244,99,63','112,136,195','232,68,37'];
        for(var i=0;i<60;i++){
            var p=document.createElement('div');
            p.className='particle';
            var col=palette[Math.floor(Math.random()*palette.length)];
            var op=(0.4+Math.random()*0.45).toFixed(2);
            var size=(1.5+Math.random()*3.5).toFixed(1);
            p.style.left=Math.random()*100+'%';
            p.style.animationDuration=(7+Math.random()*11)+'s';
            p.style.animationDelay=(-Math.random()*20)+'s';
            p.style.width=p.style.height=size+'px';
            p.style.background='rgba('+col+','+op+')';
            p.style.boxShadow='0 0 '+(5+Math.random()*7).toFixed(0)+'px rgba('+col+','+op+')';
            c.appendChild(p);
        }
    })();
    </script>
"""

RELATED = [
    ("/disp-cyber-support-adelaide.html", "DISP cyber support", "Monthly upkeep for SA defence suppliers"),
    ("/asd-essentials-microsoft-365-adelaide.html", "ASD Essentials and Microsoft 365", "Hardening after the December 2026 DISP change"),
    ("/iso-42001-ai-governance-adelaide.html", "ISO 42001 AI governance", "Readiness for SA organisations"),
    ("/government-defence-ict-security-adelaide.html", "Government and defence ICT", "High-trust security support in Adelaide"),
    ("/didg-quality-security-grant-cyber-uplift-sa.html", "DIDG Quality and Security grant", "Cyber uplift funding for SA SMEs"),
]


def words(text: str) -> int:
    plain = re.sub(r"<[^>]+>", " ", text)
    return len(re.findall(r"[A-Za-z0-9$%]+", plain))


def ld(obj) -> str:
    return json.dumps(obj, ensure_ascii=True, separators=(",", ":"))


def faq_html(faqs):
    items = []
    for q, a in faqs:
        items.append(
            f'''                <div class="faq-item bg-white rounded-2xl p-6">
                    <button class="faq-toggle flex items-center justify-between w-full text-left">
                        <span class="font-semibold text-navy-900 pr-4">{q}</span>
                        <span class="faq-icon flex-shrink-0 w-8 h-8 bg-navy-50 rounded-full flex items-center justify-center text-navy-500 font-bold text-xl leading-none">+</span>
                    </button>
                    <div class="faq-answer text-gray-600 text-sm leading-relaxed">{a}</div>
                </div>'''
        )
    return "\n".join(items)


def table_html(caption, headers, rows):
    head = "".join(
        f'<th scope="col" class="px-5 py-4 text-left text-sm font-bold text-navy-900">{h}</th>'
        for h in headers
    )
    body = []
    for row in rows:
        cells = [f'<th scope="row" class="px-5 py-4 text-left text-sm font-semibold text-navy-900">{row[0]}</th>']
        cells += [f'<td class="px-5 py-4 text-sm text-gray-600 leading-relaxed">{c}</td>' for c in row[1:]]
        body.append('<tr class="border-t border-gray-100">' + "".join(cells) + "</tr>")
    return f'''            <p class="mb-3 text-sm font-semibold text-navy-900">{caption}</p>
            <p class="table-hint mb-3 text-sm text-gray-600">Swipe sideways to see every column.</p>
            <div class="table-wrap bg-white rounded-2xl shadow-sm border border-navy-100 reveal">
                <table class="compare-table w-full" aria-label="{caption}">
                    <thead><tr class="bg-navy-100">{head}</tr></thead>
                    <tbody>
                        {"".join(body)}
                    </tbody>
                </table>
            </div>'''


def cards(items):
    out = []
    for title, body in items:
        out.append(
            f'''                <div class="service-card bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <h3 class="font-bold text-navy-900 text-lg">{title}</h3>
                    <p class="mt-3 text-gray-600 leading-relaxed">{body}</p>
                </div>'''
        )
    return "\n".join(out)


def steps(items):
    out = []
    for i, (title, body) in enumerate(items, 1):
        out.append(
            f'''                <li class="flex items-start gap-5 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
                    <span class="flex-shrink-0 w-10 h-10 rounded-full bg-fire-500 text-white font-bold flex items-center justify-center">{i}</span>
                    <div>
                        <h3 class="font-bold text-navy-900 text-lg">{title}</h3>
                        <p class="mt-2 text-gray-600 leading-relaxed">{body}</p>
                    </div>
                </li>'''
        )
    return "\n".join(out)


def facts_html(title, intro, facts):
    cells = []
    for label, value, note in facts:
        cells.append(
            f'<div><dt class="text-xs font-bold uppercase tracking-wider text-fire-600">{label}</dt>'
            f'<dd class="mt-1 font-bold text-navy-900">{value}</dd>'
            f'<dd class="mt-1 text-sm leading-relaxed text-gray-600">{note}</dd></div>'
        )
    return f'''    <section class="py-10 md:py-14 bg-white" aria-labelledby="key-facts">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="rounded-3xl border border-navy-100 bg-navy-50 p-6 sm:p-8 lg:p-10">
                <h2 id="key-facts" class="text-2xl sm:text-3xl font-black text-navy-900">{title}</h2>
                <p class="mt-3 max-w-3xl text-gray-600 leading-relaxed">{intro}</p>
                <dl class="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
                    {"".join(cells)}
                </dl>
                <p class="mt-8 text-sm text-gray-600">Facts checked <time datetime="2026-12-27">{CHECKED}</time>. Grant and regulatory details can change. Confirm the current rules on the official pages linked below before you apply or lodge a report.</p>
            </div>
        </div>
    </section>'''


PAGES = []


def add_page(**kwargs):
    PAGES.append(kwargs)


add_page(
    file="disp-cyber-support-adelaide.html",
    slug="disp-cyber-support-adelaide",
    title="DISP Cyber Support Adelaide | M365 Upkeep | Essetech",
    description="Adelaide DISP cyber support for SA defence suppliers. Microsoft 365 hardening, monthly evidence and 24/7 monitoring. Book a 15-minute scoping call.",
    cta="Book a 15-Minute Scoping Call",
    crumb="DISP cyber support Adelaide",
    badge="DISP cyber upkeep",
    h1='DISP cyber security and ongoing upkeep in <span class="gradient-text">Adelaide</span>',
    hero="Keep DISP Microsoft 365 controls working after the audit, with monthly evidence and local Adelaide support from Brooklyn Park.",
    aeo="Essetech in Brooklyn Park, Adelaide hardens Microsoft 365 and keeps monthly cyber upkeep for South Australian DISP suppliers. From 4 December 2026 Defence retired the Essential Eight questionnaire for DISP applications and Annual Security Reports. Future reassessments move to ASD Essentials. Essetech works with accredited auditors where formal certification is required.",
    service_name="DISP cyber security and monthly upkeep Adelaide",
    service_types=["DISP cyber support", "Microsoft 365 hardening", "ASD Essentials upkeep"],
    service_desc="Hands-on Microsoft 365 hardening and monthly cyber upkeep for South Australian defence suppliers holding or pursuing DISP membership.",
    facts_title="DISP cyber support in Adelaide: key facts",
    facts_intro="Essetech is an Adelaide ICT business in Brooklyn Park. This page covers hands-on cyber upkeep for defence suppliers. Essetech is not a DISP auditor and does not issue DISP membership.",
    facts=[
        ("Who it is for", "SA defence suppliers", "Typically 5 to 150 staff, holding or pursuing DISP, often running Microsoft 365."),
        ("What changed", "4 December 2026", "Defence retired the Essential Eight questionnaire for future DISP applications and Annual Security Reports."),
        ("What comes next", "ASD Essentials", "Defence says future DISP system reassessments will transition to ASD Essentials."),
        ("First step", "A scoping call", "We look at your tenant, your DISP status and who currently owns monthly upkeep."),
        ("Ongoing monitoring", "24/7 on managed IT", "Managed IT plans from $99 to $175 per user per month + GST include 24/7 monitoring."),
        ("Grant path", "DIDG Quality and Security", "A documented one-off uplift may be grant eligible. Monthly monitoring subscriptions are not."),
        ("Where", "Brooklyn Park, Adelaide", "Onsite across metro Adelaide, including Mawson Lakes, Edinburgh, Osborne, Tonsley and the airport precinct."),
        ("Certification", "Alongside accredited auditors", "Formal DISP, IRAP or ISO assessment stays with the accredited party. We do the technical work."),
    ],
    sections_intro_title="What DISP members still have to keep in place",
    sections_intro="DISP membership is not a one-off certificate. Defence expects members to keep governance, personnel, physical and cyber controls working, and to lodge an Annual Security Report on the membership anniversary. The questionnaire changed in December 2026. The need for working controls did not.",
    cards=[
        ("Microsoft 365 hardening", "We set and check multi-factor authentication, conditional access, admin roles, device compliance, patching and Defender policies on the tenant that holds your business and Defence-related files."),
        ("Monthly evidence", "Each month we record dated screenshots and logs so your Security Officer can answer DISP questions without a scramble the week the Annual Security Report is due."),
        ("Local Adelaide support", "Jonathon Battifuoco runs the work from Brooklyn Park. Onsite visits are available across metro Adelaide when a physical, network or personnel check needs someone present."),
        ("24/7 monitoring", "Managed IT plans include 24/7 monitoring of servers, PCs and Microsoft 365, with alerts acted on. Monitoring is separate from staffed after-hours callouts."),
    ],
    table_caption="Clipboard auditor, interstate MSP, or a local hands-on operator",
    table_headers=["Need", "Clipboard auditor", "Interstate MSP", "Essetech in Adelaide"],
    table_rows=[
        ["DISP membership decision", "Defence decides this", "Defence decides this", "Defence decides this. We do not issue membership."],
        ["Hands-on Microsoft 365 changes", "Usually out of scope", "Often remote only", "We make the changes in your tenant and show the evidence."],
        ["Monthly control drift", "Point in time report", "Ticket queue", "Monthly checks, fixes and a plain English status note."],
        ["Onsite in Adelaide", "Sometimes, for the audit", "Often fly in", "Brooklyn Park base, onsite across metro Adelaide."],
        ["Formal certification", "May assess", "May coordinate", "We work alongside accredited DISP or ISO auditors where certification is required."],
    ],
    steps_title="How engagement works",
    steps=[
        ("15-minute scoping call", "We confirm who owns Microsoft 365, whether you hold or pursue DISP, and whether you already have a Maturity Action Plan, audit report or other Defence action items."),
        ("Fixed-scope gap assessment and roadmap", "We review identity, admin roles, devices, patching, backups and logging, then give you a written gap list and a fixed-scope plan before any uplift work starts."),
        ("Implementation and audit-ready evidence pack", "We put the agreed controls in place and leave dated evidence your Security Officer can use. Optional monthly upkeep after that sits in operating budget."),
    ],
    extra_html='''    <section class="py-20 md:py-28">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-3xl md:text-4xl font-bold text-navy-900">What Defence changed on <span class="text-fire-500">4 December 2026</span></h2>
            <p class="mt-6 text-gray-600 leading-relaxed text-lg">From 5:00 pm AEDT on Friday 4 December 2026, Defence retired the Essential Eight Cyber Security Questionnaire for future DISP applications and Annual Security Reports. Members and applicants now answer questions about the systems they use to store, process or transmit Defence information. Those answers feed the Defence Information Systems Cyber Ownership and Visibility Review, known as DISCOVR.</p>
            <p class="mt-4 text-gray-600 leading-relaxed">Defence says future DISP system-level reassessments will transition to the Australian Signals Directorate ASD Essentials. Completing the system questions is not a cyber assessment and does not authorise a system. Existing Essential Eight work remains a useful foundation. It does not automatically equal ASD Essentials. Source: <a href="https://www.defence.gov.au/business-industry/industry-governance/industry-regulators/defence-industry-security-program/cyber-assurance" rel="noopener" class="font-semibold text-fire-600 underline hover:text-fire-700">Defence DISP cyber and assurance page</a>, checked 27 December 2026.</p>
            <p class="mt-4 text-gray-600 leading-relaxed">If you also need the grant rules in one place, read the <a href="/didg-quality-security-grant-cyber-uplift-sa.html" class="font-semibold text-fire-600 underline hover:text-fire-700">DIDG Quality and Security grant guide for SA SMEs</a>. For the Microsoft 365 work itself, see <a href="/asd-essentials-microsoft-365-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">ASD Essentials and Microsoft 365 hardening in Adelaide</a>.</p>
        </div>
    </section>''',
    pricing_title="What this costs",
    pricing_intro="Managed IT prices are published. DISP-specific uplift and monthly cyber upkeep are quoted after a scoping call, because the work depends on your tenant, membership level and any agreed Defence action items.",
    prices=[
        ("Managed IT", "$99 to $175", "per user per month + GST. Three plans. 24/7 monitoring is included in each."),
        ("Support + Security", "$139", "per user per month + GST. Includes Microsoft 365 security and Essential Eight controls."),
        ("DISP uplift or upkeep", "Quoted", "One-off hardening, then optional monthly upkeep. No invented package price on this page."),
    ],
    faqs=[
        ("Who in Adelaide can do hands-on Microsoft 365 hardening and monthly cyber upkeep for a DISP defence supplier?",
         "Essetech in Brooklyn Park, Adelaide does hands-on Microsoft 365 hardening and monthly cyber upkeep for South Australian defence suppliers. The work covers identity, devices, patching, logging and dated evidence for your Security Officer. Essetech is not a DISP auditor. Formal membership and assessment stay with Defence and accredited assessors."),
        ("Did Defence retire the Essential Eight questionnaire for DISP?",
         "Yes. From 5:00 pm AEDT on 4 December 2026, Defence retired the Essential Eight Cyber Security Questionnaire for future DISP applications and Annual Security Reports. Applicants and members now complete system profile questions. Defence says future reassessments will transition to ASD Essentials. Checked 27 December 2026 on the Defence DISP cyber and assurance page."),
        ("Does Essetech issue DISP membership or a DISP audit?",
         "No. Defence runs DISP membership, assurance activities and Annual Security Reports. Essetech provides the technical ICT work: Microsoft 365 hardening, monitoring, backups and evidence. Where a formal audit or IRAP assessment is required, we work alongside the accredited assessor rather than replacing them."),
        ("What does ongoing DISP cyber security maintenance involve each month?",
         "Monthly upkeep usually means checking that multi-factor authentication, admin roles, patching, device compliance and backups still match the agreed baseline, fixing drift, and leaving dated evidence for the Security Officer. 24/7 monitoring of servers, PCs and Microsoft 365 is included in Essetech managed IT plans. After-hours staffed support is a separate published rate."),
        ("Can a DIDG grant pay for monthly DISP cyber monitoring?",
         "No. The September 2026 Quality and Security guidelines list subscriptions to cybersecurity monitoring services as ineligible. A documented one-off uplift tied to agreed action items may be eligible. Monthly upkeep after that project is paid from operating budget. See the DIDG grant page for the current batch date and eligibility table."),
        ("Do we have to replace our current IT provider?",
         "No. We can harden Microsoft 365 and keep DISP evidence alongside your current provider, or include the work in a managed IT plan. The scoping call is the place to decide which arrangement fits your Security Officer and your contracts."),
        ("Which Adelaide areas do you cover for DISP suppliers?",
         "Essetech is based in Brooklyn Park and works onsite across metro Adelaide. That includes the CBD, Adelaide Airport, Wingfield, Mawson Lakes, Lot Fourteen, Tonsley, Edinburgh, Lonsdale and Osborne. Remote work is available where the task does not need someone on site."),
        ("How long does the first call take, and is the price fixed?",
         "The first conversation is a 15-minute scoping call. After that, a one-off uplift is quoted as a fixed-scope project. Monthly upkeep is a separate retainer or managed IT plan. We do not hide a retainer inside a grant application."),
        ("Can you work alongside our internal IT or current provider?",
         "Yes. We can harden Microsoft 365 and keep DISP evidence beside an internal IT person or an existing provider. The scoping call is where we agree who owns each control, so nothing sits with nobody and your Security Officer still has one evidence pack."),
    ],
    sources=[
        ("Defence DISP cyber and assurance", "https://www.defence.gov.au/business-industry/industry-governance/industry-regulators/defence-industry-security-program/cyber-assurance"),
        ("ASD Essentials", "https://www.cyber.gov.au/essentials"),
        ("DIDG program on Defence", "https://www.defence.gov.au/business-industry/resources-support/defence-industry-development-grants-program"),
        ("Defence SA", "https://defencesa.com/"),
    ],
)

add_page(
    file="asd-essentials-microsoft-365-adelaide.html",
    slug="asd-essentials-microsoft-365-adelaide",
    title="ASD Essentials Adelaide | M365 Hardening | Essetech",
    description="ASD Essentials and Microsoft 365 hardening in Adelaide after the 4 December 2026 DISP change. Essential Eight controls kept working. Book a scoping call.",
    cta="Book a 15-Minute Scoping Call",
    crumb="ASD Essentials Microsoft 365 Adelaide",
    badge="ASD Essentials",
    h1='ASD Essentials and Microsoft 365 hardening in <span class="gradient-text">Adelaide</span>',
    hero="Get Microsoft 365 and Essential Eight controls working for ASD Essentials, with local Adelaide hardening and monthly upkeep.",
    aeo="ASD Essentials is the Australian Signals Directorate framework launched on 15 October 2026 as an evolution of the Essential Eight. Defence retired the Essential Eight questionnaire for DISP on 4 December 2026 and plans future reassessments against ASD Essentials. Essetech in Brooklyn Park, Adelaide hardens Microsoft 365 and keeps those controls working month to month.",
    service_name="ASD Essentials and Microsoft 365 hardening Adelaide",
    service_types=["ASD Essentials", "Microsoft 365 hardening", "Essential Eight"],
    service_desc="Microsoft 365 hardening and ongoing control upkeep for Adelaide businesses moving from Essential Eight questionnaires toward ASD Essentials.",
    facts_title="ASD Essentials in Adelaide: key facts",
    facts_intro="ASD Essentials is official Australian Signals Directorate guidance. Essetech implements the technical controls. We do not publish ASD guidance and we do not certify organisations against it.",
    facts=[
        ("Publisher", "Australian Signals Directorate", "ASD Essentials launched on 15 October 2026 as an evolution of the Essential Eight."),
        ("Chapters", "Enterprise IT, OT and cloud", "Most Adelaide office tenants start with Essentials for enterprise IT, then cloud if the estate is SaaS heavy."),
        ("DISP change", "4 December 2026", "Defence retired the Essential Eight questionnaire for future DISP applications and Annual Security Reports."),
        ("Transition", "Both frameworks remain", "ASD says organisations should keep meeting current regulatory obligations until regulators communicate changes."),
        ("Essetech role", "Hands-on Microsoft 365", "Identity, devices, patching, admin rights, logging and backups, then monthly checks."),
        ("Monitoring", "24/7 on managed IT", "Included in managed IT plans from $99 per user per month + GST."),
        ("Where", "Brooklyn Park, Adelaide", "Onsite across metro Adelaide. Remote support across Australia."),
        ("Related page", "Essential Eight help", "The Essential Eight page still covers the eight controls many insurers and customers ask about."),
    ],
    sections_intro_title="What ASD Essentials actually is",
    sections_intro="ASD Essentials is a series of chapters for different technology environments. Each chapter uses principles, actions and domains. Essentials for enterprise IT is the evolution of the Essential Eight. It does not throw away Essential Eight work. ASD says those investments can be carried forward, while the mitigations and how they are measured have changed.",
    cards=[
        ("Enterprise IT chapter", "This is the usual starting point for an Adelaide business on Microsoft 365, Windows devices and a small server or two. It builds on Essential Eight work rather than starting from zero."),
        ("Cloud chapter", "If mail, files and line-of-business apps all sit in SaaS, the cloud chapter matters. Microsoft 365 configuration is still the practical work."),
        ("OT chapter", "Manufacturers and critical infrastructure operators may also need the operational technology chapter. Office IT and plant networks are not the same job."),
        ("What we do not claim", "Essetech does not issue an ASD Essentials certificate. We implement and maintain controls, then leave evidence your assessor, customer or Defence contact can review."),
    ],
    table_caption="Essential Eight questionnaire era compared with the current DISP and ASD position",
    table_headers=["Topic", "Until 4 December 2026", "From 4 December 2026", "What Essetech does"],
    table_rows=[
        ["DISP cyber questions", "Essential Eight Cyber Security Questionnaire", "System profile questions feeding DISCOVR", "Help your authorised person gather accurate system facts. We do not lodge DISP forms as Defence."],
        ["Future reassessment", "Essential Eight maturity language", "Defence says reassessments will transition to ASD Essentials", "Keep Microsoft 365 controls working and map evidence to the current ASD guidance."],
        ["Essential Eight", "Primary DISP questionnaire basis", "Still published by ASD during transition", "We still implement Essential Eight controls. Many customers and insurers still ask for them."],
        ["Monthly upkeep", "Often ignored after the form", "Still required in practice", "Monthly checks, 24/7 monitoring on managed IT, and a plain English status note."],
    ],
    steps_title="How engagement works",
    steps=[
        ("15-minute scoping call", "We list the tenant, the devices, and whether you are answering a DISP report, an insurer form or a customer questionnaire."),
        ("Fixed-scope gap assessment and roadmap", "We check multi-factor authentication, admin roles, patching, device compliance and backups, then map the gaps to Essential Eight and ASD Essentials."),
        ("Implementation and audit-ready evidence pack", "We put the agreed controls in place and leave dated evidence. Monthly checks and 24/7 monitoring keep those controls from drifting."),
    ],
    extra_html='''    <section class="py-20 md:py-28">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-3xl md:text-4xl font-bold text-navy-900">Keep the Essential Eight work. Do not freeze <span class="text-fire-500">there</span></h2>
            <p class="mt-6 text-gray-600 leading-relaxed text-lg">ASD still maintains the Essential Eight during the transition. Defence also says existing Essential Eight investments remain valuable and provide a foundation for ASD Essentials. An Essential Eight maturity result does not automatically become an ASD Essentials result. Treat the December 2026 DISP change as a process change, then keep the technical controls current.</p>
            <p class="mt-4 text-gray-600 leading-relaxed">Sources checked 27 December 2026: <a href="https://www.cyber.gov.au/news/asd-essentials-evolving-our-approach-to-cyber-security-resilience" rel="noopener" class="font-semibold text-fire-600 underline hover:text-fire-700">ASD Essentials launch note, 15 October 2026</a>, <a href="https://www.cyber.gov.au/essentials" rel="noopener" class="font-semibold text-fire-600 underline hover:text-fire-700">ASD Essentials</a>, and the <a href="https://www.defence.gov.au/business-industry/industry-governance/industry-regulators/defence-industry-security-program/cyber-assurance" rel="noopener" class="font-semibold text-fire-600 underline hover:text-fire-700">Defence DISP cyber and assurance page</a>.</p>
            <p class="mt-4 text-gray-600 leading-relaxed">Defence suppliers can also read <a href="/disp-cyber-support-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">DISP cyber support in Adelaide</a>. For the older eight-control view, see <a href="/essential-eight-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">Essential Eight help in Adelaide</a>.</p>
        </div>
    </section>''',
    pricing_title="What this costs",
    pricing_intro="Published managed IT prices cover Microsoft 365 security and 24/7 monitoring. A one-off ASD Essentials hardening project is quoted after we see the tenant.",
    prices=[
        ("Support + Security", "$139", "per user per month + GST. Microsoft 365 security and Essential Eight controls."),
        ("Fully Managed", "$175", "per user per month + GST. Adds cloud management."),
        ("Hardening project", "Quoted", "One-off Microsoft 365 and device work, scoped after a review."),
    ],
    faqs=[
        ("What is ASD Essentials?",
         "ASD Essentials is the Australian Signals Directorate cyber security framework launched on 15 October 2026. It evolves the Essential Eight into chapters for enterprise IT, operational technology and cloud. Each chapter uses principles, actions and domains. Source: cyber.gov.au, checked 27 December 2026."),
        ("ASD Essentials vs Essential Eight: what should an Adelaide business do now?",
         "Keep Essential Eight controls working. ASD still publishes that guidance during the transition, and many insurers still ask for it. Then map the same tenant to ASD Essentials, starting with the enterprise IT chapter unless your estate is mostly cloud or OT. Do not switch off existing controls because a questionnaire changed."),
        ("Defence retired the Essential Eight questionnaire for DISP in December 2026. What do SA defence SMEs need to do?",
         "Complete the new DISP system profile questions with someone who knows the ICT environment. Keep existing controls and agreed remediation in place. Prepare for future reassessment against ASD Essentials when Defence publishes the detailed arrangements. Completing DISCOVR questions is not itself an assessment."),
        ("Can Essetech certify us against ASD Essentials?",
         "No. ASD publishes the framework. Defence or another regulator decides what a given membership or contract requires. Essetech hardens Microsoft 365 and devices, keeps evidence, and works alongside an accredited assessor if a formal assessment is required. We do not issue an ASD Essentials certificate."),
        ("Does Microsoft 365 cover ASD Essentials on its own?",
         "No. Microsoft 365 can support identity, device, mail and logging controls if it is configured and maintained. Licences alone do not implement ASD Essentials. Someone still has to set the policies, check them each month, and keep dated evidence for review."),
        ("How much does Microsoft 365 hardening cost in Adelaide?",
         "Essetech managed IT is $99 to $175 per user per month + GST. Support + Security at $139 includes Microsoft 365 security and Essential Eight controls. A one-off hardening project is quoted after a tenant review. Every published price is on the pricing page."),
        ("Do you still help with the Essential Eight?",
         "Yes. The Essential Eight page covers the eight controls, maturity levels and how we put them in place. ASD Essentials does not make that work wasted. It changes how some customers and Defence will talk about the same underlying controls."),
        ("How long does hardening take, and is the price fixed?",
         "The first step is a 15-minute scoping call. A hardening project is quoted as a fixed scope after we see the tenant. Ongoing upkeep is a managed IT plan from $99 to $175 per user per month + GST, or a quoted retainer if you keep your current provider."),
        ("Can you work alongside our internal IT team?",
         "Yes. We can harden Microsoft 365 beside an internal IT person or an existing provider. We agree who owns patching, admin roles and evidence, so the controls do not drift between the two teams after the first month of upkeep."),
    ],
    sources=[
        ("ASD Essentials", "https://www.cyber.gov.au/essentials"),
        ("ASD Essentials launch, 15 October 2026", "https://www.cyber.gov.au/news/asd-essentials-evolving-our-approach-to-cyber-security-resilience"),
        ("Defence DISP cyber and assurance", "https://www.defence.gov.au/business-industry/industry-governance/industry-regulators/defence-industry-security-program/cyber-assurance"),
        ("Essential Eight explained", "https://www.cyber.gov.au/resources-business-and-government/essential-cyber-security/essential-eight"),
    ],
)

add_page(
    file="iso-42001-ai-governance-adelaide.html",
    slug="iso-42001-ai-governance-adelaide",
    title="ISO 42001 AI Governance for Adelaide Firms | Essetech",
    description="ISO/IEC 42001 AI governance readiness in Adelaide. Practical controls for ISO 27001 holders, Copilot permissions and privacy rules. Book a scoping call.",
    cta="Book a 15-Minute Scoping Call",
    crumb="ISO 42001 AI governance Adelaide",
    badge="ISO/IEC 42001",
    h1='ISO/IEC 42001 AI governance and readiness in <span class="gradient-text">South Australia</span>',
    hero="Put practical ISO/IEC 42001 AI controls in place before a customer, tender or privacy review asks for them.",
    aeo="ISO/IEC 42001 is the international standard for an artificial intelligence management system. Essetech in Brooklyn Park, Adelaide helps South Australian organisations map AI use, set practical controls and prepare evidence. Essetech does not issue ISO certificates. Formal certification is done by an accredited certification body.",
    service_name="ISO 42001 AI governance readiness Adelaide",
    service_types=["ISO 42001 readiness", "AI governance", "Secure AI enablement"],
    service_desc="Practical ISO/IEC 42001 readiness for South Australian organisations: AI inventory, Microsoft 365 and Copilot controls, policy, training and evidence for an accredited certification body.",
    facts_title="ISO 42001 in South Australia: key facts",
    facts_intro="Essetech is an Adelaide ICT and AI business. This page is about practical readiness. Essetech is not an ISO certification body and does not claim ISO 42001 certification.",
    facts=[
        ("Standard", "ISO/IEC 42001", "An AI management system standard. It sits beside ISO 27001, it does not replace it."),
        ("Who asks", "Customers and tenders", "ISO 27001 holders, SaaS, government contractors and professional firms are the usual first movers."),
        ("Privacy change", "10 December 2026", "APP 1 now requires many Privacy Act entities to disclose certain automated decisions in their privacy policy."),
        ("Essetech role", "Readiness and controls", "Inventory, access rules, policy, training, logging and evidence. Certification stays with an accredited body."),
        ("Existing AI work", "Published prices", "Copilot or Claude rollout from $2,500 + GST. AI use policy and training from $1,100 + GST."),
        ("Where", "Brooklyn Park, Adelaide", "Onsite across metro Adelaide, including Lot Fourteen, Tonsley, the airport and the CBD."),
        ("First step", "A scoping call", "We list the AI tools already in use, including shadow Copilot and ChatGPT accounts."),
        ("Related work", "Secure AI enablement", "Governance only works if the tenant permissions and staff rules are actually in place."),
    ],
    sections_intro_title="What ISO 42001 asks that ISO 27001 does not",
    sections_intro="ISO 27001 is about protecting information. ISO 42001 is about managing AI systems across their life: intended use, data, suppliers, human oversight, impact on people, and continual improvement. An organisation can hold ISO 27001 and still have no written record of which AI tools staff use on client files.",
    cards=[
        ("AI inventory", "We list the tools in use: Microsoft Copilot, ChatGPT, Claude, line-of-business AI features, and anything staff signed up for on a personal card."),
        ("Access and data rules", "We lock down who can use which tool, which SharePoint sites Copilot can read, and which client data must stay out of public AI services."),
        ("Policy and training", "Staff get a written AI use policy in plain English, plus training on what can go into a prompt and who reviews the output."),
        ("Evidence pack", "You get a record an accredited certification body or a customer questionnaire can follow. We do not stamp the certificate ourselves."),
    ],
    table_caption="ISO 27001 to ISO 42001 gap map",
    table_headers=["Already covered by ISO 27001", "What ISO 42001 adds", "Practical Adelaide starting point"],
    table_rows=[
        ["Information security risk assessment", "AI system risk, intended use, and impact on people", "List each AI use and the decision or output it affects."],
        ["Access control", "Who can prompt, train, or connect a model to company data", "Review Microsoft 365 groups, Copilot licences and third-party AI apps."],
        ["Supplier management", "AI vendor, model and plugin supply chain", "Record the vendor terms, data retention and where prompts are processed."],
        ["Incident management", "Harmful outputs, data leakage through prompts, model drift", "Add AI incidents to the existing incident path, with a named owner."],
        ["Privacy notices", "Automated decision transparency from 10 December 2026", "Check whether APP 1.7 applies, then update the privacy policy if it does."],
        ["Internal audit", "AI management system audit against ISO 42001 clauses", "Prepare evidence. An accredited certification body performs certification."],
    ],
    steps_title="How engagement works",
    steps=[
        ("15-minute scoping call", "We list the AI tools already in use, including Copilot, and whether a customer, tender or privacy review is driving the work."),
        ("Fixed-scope gap assessment and roadmap", "We map current ISO 27001 controls to AI use, then give you a written gap list covering permissions, policy, suppliers and evidence."),
        ("Implementation and audit-ready evidence pack", "We lock down the tenant, write the operating rules and prepare an evidence pack. Formal ISO 42001 certification stays with an accredited body."),
    ],
    extra_html='''    <section class="py-20 md:py-28">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-3xl md:text-4xl font-bold text-navy-900">Privacy transparency is already <span class="text-fire-500">in force</span></h2>
            <p class="mt-6 text-gray-600 leading-relaxed text-lg">From 10 December 2026, Australian Privacy Principle 1 requires regulated entities to include information in their privacy policy about certain computer programs that make, or substantially help make, decisions that could significantly affect a person's rights or interests. That includes many AI tools. ISO 42001 is not the same obligation, but the inventory work overlaps.</p>
            <p class="mt-4 text-gray-600 leading-relaxed">Source: <a href="https://www.oaic.gov.au/news/media-centre/new-ai-transparency-rule-gives-australians-greater-control-over-their-data" rel="noopener" class="font-semibold text-fire-600 underline hover:text-fire-700">OAIC notice published 10 December 2026</a>, checked 27 December 2026. For the privacy disclosure itself, see <a href="/automated-decision-transparency-adelaide" class="font-semibold text-fire-600 underline hover:text-fire-700">automated decision transparency upkeep in Adelaide</a>. For Copilot rollout work, see <a href="/microsoft-copilot-consultant-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">Microsoft Copilot setup in Adelaide</a> and <a href="/secure-ai-enablement-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">secure AI enablement</a>.</p>
        </div>
    </section>''',
    pricing_title="What this costs",
    pricing_intro="Published AI prices cover rollout, policy and training. ISO 42001 readiness that includes a full gap map and evidence pack is quoted after a scoping call. Certification body fees are separate and paid to that body.",
    prices=[
        ("Copilot or Claude rollout", "From $2,500", "+ GST. Includes access rules as part of a secure rollout."),
        ("AI use policy and training", "From $1,100", "+ GST. Plain English rules and staff training."),
        ("ISO 42001 readiness", "Quoted", "Inventory, gap map and evidence pack. Certification is not included."),
    ],
    faqs=[
        ("What is ISO/IEC 42001?",
         "ISO/IEC 42001 is the international standard for an artificial intelligence management system. It sets requirements for how an organisation governs AI: roles, risk, data, suppliers, operation, monitoring and improvement. It is not a product certification for a single chatbot."),
        ("We already have ISO 27001 in Adelaide. Who can help us add ISO 42001 without a big four consultancy?",
         "Essetech in Brooklyn Park can map your current ISO 27001 controls to AI use, lock down Microsoft 365 and Copilot permissions, write a practical policy and prepare evidence. Formal ISO 42001 certification is done by an accredited certification body, not by Essetech."),
        ("Does Essetech hold ISO 42001 or ISO 27001 certification?",
         "This page does not claim that Essetech holds ISO 42001 or ISO 27001 certification. Essetech provides ICT, Microsoft 365 security, automation and AI governance work. If a customer needs a certified management system, that certificate comes from an accredited certification body."),
        ("Is ISO 42001 mandatory in Australia?",
         "No. ISO 42001 is a voluntary standard unless a contract, tender or regulator requires it. Separate privacy rules can still apply. From 10 December 2026, many Privacy Act entities must disclose certain automated decisions in their privacy policy. Check the OAIC guidance for your organisation."),
        ("How does ISO 42001 relate to Microsoft Copilot?",
         "Copilot reads what the signed-in user can already access. If SharePoint permissions are loose, Copilot will surface that content. ISO 42001 readiness for a Microsoft 365 shop starts with permissions, approved use, logging and staff rules, then the policy."),
        ("What does ISO 42001 readiness cost in Adelaide?",
         "A Copilot or Claude rollout starts from $2,500 + GST. An AI use policy and staff training start from $1,100 + GST. A full ISO 42001 readiness engagement is quoted after a scoping call. Certification body fees are separate and paid to that body."),
        ("Can ISO 27001 evidence be reused?",
         "Yes, in part. Access control, supplier management, incident handling and internal audit from ISO 27001 are useful inputs. ISO 42001 still needs AI-specific records: intended use, impact, human oversight and model or vendor details. Reusing the folder names is not enough."),
        ("How long does ISO 42001 readiness take, and is the price fixed?",
         "The first step is a 15-minute scoping call. A Copilot or Claude rollout starts from $2,500 + GST, and a policy plus training from $1,100 + GST. A fuller readiness pack is quoted as a fixed scope. Certification body fees are separate."),
        ("Can you work alongside our internal IT or compliance team?",
         "Yes. We can map AI use and lock down Microsoft 365 beside your internal IT or compliance lead. Essetech prepares the technical evidence. An accredited certification body performs any formal ISO 42001 audit if a customer or tender requires it."),
    ],
    sources=[
        ("OAIC automated decision transparency, 10 December 2026", "https://www.oaic.gov.au/news/media-centre/new-ai-transparency-rule-gives-australians-greater-control-over-their-data"),
        ("OAIC APP 1 guidelines", "https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-1-app-1-open-and-transparent-management-of-personal-information"),
        ("ASD Essentials", "https://www.cyber.gov.au/essentials"),
    ],
)

add_page(
    file="government-defence-ict-security-adelaide.html",
    slug="government-defence-ict-security-adelaide",
    title="Government Defence ICT Security Adelaide | Essetech",
    description="High-trust ICT security in Adelaide for government suppliers, defence firms and enterprise teams. Microsoft 365, 24/7 monitoring and local onsite help.",
    cta="Book a 15-Minute Scoping Call",
    crumb="Government and defence ICT security Adelaide",
    badge="High-trust ICT",
    h1='Government, defence and high-trust ICT security in <span class="gradient-text">Adelaide</span>',
    hero="Get Microsoft 365, monitoring and local Adelaide ICT support that can stand up to a tender or supplier questionnaire.",
    aeo="Essetech in Brooklyn Park, Adelaide provides hands-on ICT and Microsoft 365 security for government-adjacent organisations, defence suppliers and high-trust commercial buyers in South Australia. Work covers identity, devices, backups, 24/7 monitoring and local onsite support. Essetech does not claim DISP membership or ISO certification.",
    service_name="Government defence and high-trust ICT security Adelaide",
    service_types=["ICT security", "Microsoft 365", "Managed IT", "Government contractor IT"],
    service_desc="High-trust ICT and Microsoft 365 security support for Adelaide government contractors, defence suppliers and enterprise buyers.",
    facts_title="High-trust ICT support in Adelaide: key facts",
    facts_intro="This page is for buyers who get asked about security in tenders, supplier questionnaires or board papers. Essetech is a local ICT operator, not a government agency and not a certification body.",
    facts=[
        ("Who it is for", "Contractors and enterprises", "State and local government suppliers, defence supply chain firms, and commercial organisations with higher assurance needs."),
        ("Core work", "Microsoft 365 and networks", "Identity, devices, email security, backups, patching and practical network hardening."),
        ("Monitoring", "24/7", "Included in managed IT plans. Alerts are acted on. Staffed hours remain Monday to Friday, 8am to 6pm, with after-hours help for urgent problems."),
        ("Published prices", "$99 to $175", "Managed IT per user per month + GST. Hourly IT support is $150 + GST in business hours."),
        ("Leadership option", "Fractional IT manager", "From $2,200 a month + GST for 2 days, for organisations that need a named IT lead."),
        ("Where", "Brooklyn Park, Adelaide", "Onsite across metro Adelaide, including precincts at Edinburgh, Osborne, Mawson Lakes, Tonsley and Lot Fourteen."),
        ("Assurance", "Evidence, not badges", "We produce records a buyer or auditor can review. We do not invent certifications."),
        ("First step", "A scoping call", "Bring the questionnaire or tender clause that triggered the search."),
    ],
    sections_intro_title="What high-trust buyers usually need from ICT",
    sections_intro="The request is rarely 'please sell us cyber'. It is a tender clause, a prime contractor questionnaire, an insurer form, or a board asking who owns Microsoft 365. The useful response is working controls, a named local owner, and evidence that can be produced without a week of archaeology.",
    cards=[
        ("Identity and Microsoft 365", "Multi-factor authentication, admin role cleanup, conditional access, mailbox protection and SharePoint permissions. This is the tenant most Adelaide contractors already run."),
        ("Devices and networks", "Patching, disk encryption, endpoint protection and a network that matches how staff actually work, including site offices and workshop PCs."),
        ("Backups and recovery", "Backups that are tested, not just scheduled. A restore test is the difference between a policy and a recovery."),
        ("A named local owner", "Jonathon Battifuoco is the founder and the person who does the work. You are not handed to a national queue with no Adelaide presence."),
    ],
    table_caption="What a high-trust buyer can expect, and what Essetech does not claim",
    table_headers=["Buyer question", "Essetech answer", "Out of scope"],
    table_rows=[
        ["Can you support Microsoft 365 securely?", "Yes. Hardening, monitoring and monthly checks.", "Issuing a Microsoft or government authority to operate."],
        ["Do you hold DISP?", "We support suppliers who hold or pursue DISP.", "Essetech does not claim DISP membership on this page."],
        ["Can you certify ISO 27001 or ISO 42001?", "We prepare technical evidence and controls.", "Certification is done by an accredited certification body."],
        ["Will you come onsite?", "Yes, across metro Adelaide from Brooklyn Park.", "A 24/7 staffed SOC in another state."],
        ["Can you answer a tender questionnaire?", "We help gather technical facts and evidence.", "Legal advice, or signing a statutory declaration as the buyer."],
    ],
    steps_title="How engagement works",
    steps=[
        ("15-minute scoping call", "Send the questionnaire, tender clause or insurer form. We work from that document and confirm who currently owns Microsoft 365."),
        ("Fixed-scope gap assessment and roadmap", "We check identity, devices, backups, admin rights and logging against the questions you have been asked, then write the gap list."),
        ("Implementation and audit-ready evidence pack", "Agreed fixes go in, then you get a plain English evidence record. Managed IT with 24/7 monitoring keeps the controls current."),
    ],
    extra_html='''    <section class="py-20 md:py-28">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-3xl md:text-4xl font-bold text-navy-900">Related pages for specialist <span class="text-fire-500">buyers</span></h2>
            <p class="mt-6 text-gray-600 leading-relaxed text-lg">If your question is specifically about DISP membership, start with <a href="/disp-cyber-support-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">DISP cyber support in Adelaide</a>. If it is about ASD Essentials after the December 2026 change, use the <a href="/asd-essentials-microsoft-365-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">ASD Essentials and Microsoft 365 page</a>. If a customer asked about AI governance, use <a href="/iso-42001-ai-governance-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">ISO 42001 AI governance</a>. Grant-funded uplift is covered on the <a href="/didg-quality-security-grant-cyber-uplift-sa.html" class="font-semibold text-fire-600 underline hover:text-fire-700">DIDG Quality and Security guide</a>.</p>
            <p class="mt-4 text-gray-600 leading-relaxed">Not-for-profit licensing and board reporting sit on the <a href="/it-for-not-for-profits-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">IT for not-for-profits page</a>. General cyber work for smaller Adelaide businesses remains on <a href="/cybersecurity-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">cybersecurity Adelaide</a>.</p>
        </div>
    </section>''',
    pricing_title="What this costs",
    pricing_intro="Published prices apply. Specialist questionnaire or uplift projects are quoted after we read the requirement.",
    prices=[
        ("Managed IT", "$99 to $175", "per user per month + GST, including 24/7 monitoring."),
        ("IT support", "$150 an hour", "+ GST in business hours. After hours is $225 an hour + GST."),
        ("Fractional IT manager", "From $2,200", "a month + GST for 2 days, when you need a named IT lead."),
    ],
    faqs=[
        ("Who provides government ICT security support in Adelaide?",
         "Essetech in Brooklyn Park provides ICT and Microsoft 365 security support for Adelaide organisations that supply government, defence primes or other high-trust customers. The work is hands-on: identity, devices, backups, monitoring and evidence. Essetech is not a government agency."),
        ("Do you work with defence suppliers?",
         "Yes. Defence suppliers often need Microsoft 365 hardening, monthly evidence and a local person who can attend a site in Adelaide. DISP membership and Defence assessments stay with Defence. See the DISP cyber support page for that specialist local path."),
        ("Can you help with a government tender security questionnaire?",
         "Yes, on the technical side. We gather facts about Microsoft 365, devices, backups, monitoring and incident handling, then help you answer accurately. We do not invent controls, and we do not provide legal advice on the tender itself or the contract."),
        ("Is 24/7 monitoring the same as 24/7 staffed support?",
         "No. 24/7 monitoring of servers, PCs and Microsoft 365 is included in managed IT plans, and alerts are acted on. Staffed hours are Monday to Friday, 8am to 6pm. After-hours help is available for urgent problems at the published after-hours rate."),
        ("Do you replace an internal IT manager?",
         "Sometimes. A fractional IT manager from $2,200 a month + GST can act as the named IT lead for planning, vendors and board reporting. Smaller teams may only need managed IT. The scoping call is where we say which fit is honest."),
        ("Can you work alongside our current MSP?",
         "Yes. Some high-trust buyers keep an existing provider and bring Essetech in for Microsoft 365 hardening, evidence or a fractional lead. We will say if split responsibility would leave a gap that nobody owns, because that is how questionnaires get answered twice and still miss the control."),
        ("Which precincts do you cover?",
         "Onsite work covers metro Adelaide from Brooklyn Park, including the CBD, Adelaide Airport, Wingfield, Mawson Lakes, Lot Fourteen, Tonsley, Edinburgh, Lonsdale and Osborne. Remote support is available across Australia where the task does not need someone on site in person."),
        ("How long does the first review take, and is the price fixed?",
         "The first conversation is a 15-minute scoping call. Managed IT is $99 to $175 per user per month + GST. A questionnaire or uplift project is quoted as a fixed scope after we read the requirement. We say plainly if we are not the right fit."),
        ("Can you work alongside our internal IT team?",
         "Yes. Some high-trust buyers keep an internal IT lead or an existing provider and bring Essetech in for Microsoft 365 hardening, evidence or a fractional lead. We agree who owns each control before work starts, so the questionnaire has one answer."),
    ],
    sources=[
        ("ASD Essentials", "https://www.cyber.gov.au/essentials"),
        ("Defence DISP", "https://www.defence.gov.au/business-industry/industry-governance/industry-regulators/defence-industry-security-program"),
        ("Defence SA", "https://defencesa.com/"),
    ],
)

add_page(
    file="didg-quality-security-grant-cyber-uplift-sa.html",
    slug="didg-quality-security-grant-cyber-uplift-sa",
    title="DIDG Grant Cyber Uplift SA | Up to $100k | Essetech",
    description="DIDG Quality and Security grant for SA SMEs: up to $100k and 50% of eligible cyber uplift. Current batch closes 10 January 2027. Check eligibility.",
    cta="Check DIDG Eligibility",
    crumb="DIDG Quality and Security grant SA",
    badge="DIDG Quality and Security",
    h1='DIDG Quality and Security grant cyber uplift for <span class="gradient-text">SA SMEs</span>',
    hero="Check whether a documented cyber uplift can attract DIDG matched funding of up to $100,000 before the 10 January 2027 batch close.",
    aeo="The federal DIDG Quality and Security stream is open year-round in batches. Grants run from $10,000 to $100,000 and cover up to 50 percent of eligible spend. The current batch closes Sunday 10 January 2027 at 11:59 pm AEDT. Monitoring subscriptions are not eligible. Essetech in Adelaide quotes documented one-off cyber uplift.",
    service_name="DIDG Quality and Security grant cyber uplift South Australia",
    service_types=["DIDG grant cyber uplift", "DISP cyber uplift", "Microsoft 365 hardening"],
    service_desc="Guide for South Australian SMEs on the federal DIDG Quality and Security stream, and a one-off cyber uplift project that can later move to monthly upkeep.",
    facts_title="DIDG Quality and Security stream: key facts",
    facts_intro="These figures come from the September 2026 Grant Opportunity Guidelines, the Defence program page and business.gov.au, checked 27 December 2026. This is general information, not grant advice.",
    facts=[
        ("Status", "Open in batches", "Applications can be submitted while the opportunity remains open. Assessment is in batches through 2029-30."),
        ("Current batch close", "10 January 2027", "Sunday 10 January 2027 at 11:59 pm AEDT, which is 11:29 pm Adelaide time."),
        ("Grant size", "$10,000 to $100,000", "Up to 50 percent of eligible expenditure. Minimum eligible project spend is $20,000."),
        ("Who can apply", "Australian SMEs", "The guidelines define an SME as a business with fewer than 200 employees."),
        ("Stream funds", "About $15 million", "Approximate Quality and Security allocation in the September 2026 guidelines."),
        ("Portal", "Closed until 4 January 2027", "Business Grants Hub offline from 12:00 pm AEDT on 24 December 2026 as a precautionary cyber measure."),
        ("Eligible cyber work", "Documented uplift", "DISP action items, or ISO 27001, NIST SP 800-171 or CMMC Level 2 with formal certification requirements."),
        ("Not eligible", "Monitoring subscriptions", "Ongoing cybersecurity monitoring subscriptions are listed as ineligible in Appendix C."),
    ],
    sections_intro_title="Use the grant for the uplift. Keep upkeep in operating budget.",
    sections_intro="The commercial path is simple and should stay transparent. If your SME has agreed, documented cyber action items, a one-off uplift project may be eligible for matched funding. After that project, monthly upkeep and 24/7 monitoring are normal operating costs. Do not write a grant application that pretends a retainer is a capital project.",
    cards=[
        ("Confirm the action items first", "For DISP cyber uplift, the guidelines require agreed action items in a MAP, DISP audit report, DISP Cyber Security Assessment Report, IRAP assessment, or a Security Assessment Report from Defence Cyber Information Assurance Branch."),
        ("Certification paths", "ISO 27001, NIST SP 800-171 and CMMC Level 2 uplift must include formal certification, a relevant defence contractual opportunity, and a qualified provider as set out in section B.2."),
        ("Software only where required", "General ICT hardware and software is usually ineligible. Cybersecurity-specific software, licences and subscriptions required to achieve agreed uplift action items can be eligible."),
        ("Then monthly upkeep", "After the project, Essetech can keep Microsoft 365 controls working, with 24/7 monitoring on a managed IT plan. That retainer is not grant funded."),
    ],
    table_caption="DIDG Quality and Security: eligible vs ineligible cyber spend, September 2026 guidelines",
    table_headers=["Item", "Usually eligible?", "Source note"],
    table_rows=[
        ["Cyber uplift to meet DISP requirements, tied to agreed action items in a MAP, audit, assessment, IRAP or Defence security assessment report", "Yes, if the documents contain agreed action items", "Section B.2. Documents without agreed action items are not enough."],
        ["ISO 27001, NIST SP 800-171 or CMMC Level 2 uplift with formal certification and a relevant defence opportunity", "Yes, if B.2 conditions are met", "Section B.2. Certification is required, not a self-assessment."],
        ["Cybersecurity-specific software, licences or cloud services required for those agreed action items", "Yes, as an exception", "Appendix C exception to the general ICT ban."],
        ["Inaugural Security Officer, at least 0.5 FTE for 1 year, employed not contracted", "Yes, with caps", "Section B.2. Maximum grant contribution $30,000 plus on-costs up to $9,000."],
        ["Subscriptions to cybersecurity monitoring services", "No", "Appendix C."],
        ["Maintenance of two-factor or multi-factor authentication architecture", "No", "Appendix C."],
        ["DISP membership application fees or general advisory support", "No", "Appendix C."],
        ["External contracting of CSO or Security Officer services", "No", "Appendix C."],
        ["Periodic ICT recertification or monitoring audits for ISO 27001, NIST or CMMC", "No", "Appendix C."],
    ],
    steps_title="How engagement works",
    steps=[
        ("15-minute scoping call", "We check SME status, DISP position, and whether you already hold a MAP, audit report or other agreed action-item document."),
        ("Fixed-scope gap assessment and roadmap", "We map the technical uplift to those documented action items and quote a one-off project. We do not lodge the grant application as the applicant."),
        ("Implementation and audit-ready evidence pack", "If you proceed, we deliver the uplift and the evidence. Monthly upkeep after that is operating budget, because monitoring subscriptions are not grant eligible."),
    ],
    extra_html='''    <section class="py-20 md:py-28">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-3xl md:text-4xl font-bold text-navy-900">Dates, typos and what to <span class="text-fire-500">trust</span></h2>
            <p class="mt-6 text-gray-600 leading-relaxed text-lg">Defence lists the Quality and Security batch close as Sunday 10 January 2027 at 11:59 pm AEDT. On 27 December 2026 the business.gov.au program page still displayed Sunday 10 January 2026. 10 January 2027 is the Sunday, and it matches the Defence extension notice. Use the Defence date, then confirm again before you lodge.</p>
            <p class="mt-4 text-gray-600 leading-relaxed">You cannot use other Commonwealth, state, territory or local government funding to cover the co-contribution. Read the current guidelines on <a href="https://business.gov.au/grants-and-programs/defence-industry-development-grants-program" rel="noopener" class="font-semibold text-fire-600 underline hover:text-fire-700">business.gov.au</a> and the <a href="https://www.defence.gov.au/business-industry/resources-support/defence-industry-development-grants-program" rel="noopener" class="font-semibold text-fire-600 underline hover:text-fire-700">Defence DIDG page</a>. Technical delivery after a successful project can sit with <a href="/disp-cyber-support-adelaide.html" class="font-semibold text-fire-600 underline hover:text-fire-700">DISP cyber support in Adelaide</a>.</p>
        </div>
    </section>''',
    pricing_title="What Essetech charges around a grant project",
    pricing_intro="Grant amounts are set by the Commonwealth, not by Essetech. Our technical work is quoted. Approval is never guaranteed.",
    prices=[
        ("Grant range", "$10,000 to $100,000", "Commonwealth contribution, up to 50 percent of eligible spend."),
        ("Essetech uplift", "Quoted", "One-off technical project, scoped to documented action items."),
        ("Monthly upkeep", "Quoted or managed IT", "Managed IT from $99 per user per month + GST, including 24/7 monitoring."),
    ],
    faqs=[
        ("Can we use the Defence Industry Development Grants Quality and Security stream to pay for DISP cyber security uplift or monthly monitoring?",
         "A documented one-off uplift tied to agreed DISP action items may be eligible. Monthly monitoring is not. Appendix C of the September 2026 guidelines lists subscriptions to cybersecurity monitoring services as ineligible. Checked 27 December 2026 against those guidelines."),
        ("How much is a DIDG Quality and Security grant?",
         "The minimum grant is $10,000 and the maximum is $100,000. The grant covers up to 50 percent of eligible expenditure, so the project needs at least $20,000 of eligible spend. About $15 million is allocated to the stream. Source: September 2026 guidelines, checked 27 December 2026."),
        ("When does the current Quality and Security batch close?",
         "Sunday 10 January 2027 at 11:59 pm AEDT, which is 11:29 pm Adelaide time. The program stays open in later batches through 2029-30. Defence extended this batch because the grants portal is offline from 24 December 2026 until 4 January 2027."),
        ("Is ASD Essentials named as eligible expenditure?",
         "The September 2026 guidelines do not list ASD Essentials as a named category. DISP cyber uplift is eligible only where agreed action items sit in the specified Defence or IRAP documents. If those action items include ASD Essentials work, that work may form part of the project. Confirm with the guidelines and your DISP officer."),
        ("Who is eligible to apply?",
         "Australian SMEs, defined in the guidelines as businesses with fewer than 200 employees, that meet the stream rules. You must contribute the unmatched share yourself and cannot use other government funding for that co-contribution. Confirm current eligibility on business.gov.au before you apply."),
        ("Does Essetech guarantee grant approval?",
         "No. Defence and the assessing officers decide. Essetech can quote technical uplift work and explain the published eligibility rules. We do not lodge the application as the applicant, and we do not provide grant-writing as a guaranteed approval service."),
        ("What happens after the uplift project?",
         "Controls drift unless someone owns them. Optional monthly upkeep and 24/7 monitoring sit in operating budget. Managed IT plans are $99 to $175 per user per month + GST. A DISP-specific retainer is quoted after a scoping call with Essetech."),
        ("What does DIDG cover, and what does it exclude?",
         "A documented one-off uplift tied to agreed DISP action items, or ISO 27001, NIST SP 800-171 or CMMC Level 2 work that meets section B.2, may be eligible. Monitoring subscriptions, MFA maintenance and DISP application fees are excluded. Checked 27 December 2026."),
        ("Can you work alongside our internal IT team on a grant project?",
         "Yes. We can deliver the technical uplift beside an internal IT person or Security Officer. The grant still needs agreed action items and an eligible applicant. Essetech does not guarantee approval and does not lodge the application as the applicant."),
    ],
    sources=[
        ("Defence DIDG program page", "https://www.defence.gov.au/business-industry/resources-support/defence-industry-development-grants-program"),
        ("business.gov.au DIDG program", "https://business.gov.au/grants-and-programs/defence-industry-development-grants-program"),
        ("Quality and Security guidelines, September 2026", "https://business.gov.au/-/media/grants-and-programs/defence-industry-development-grants-program/defence-industry-development---quality-and-security-stream---grant-opportunity-guidelines-pdf.pdf"),
        ("Defence DISP cyber and assurance", "https://www.defence.gov.au/business-industry/industry-governance/industry-regulators/defence-industry-security-program/cyber-assurance"),
    ],
)


def render(page):
    url = f"{BASE}/{page['file']}"
    aeo_count = words(page["aeo"])
    if not 40 <= aeo_count <= 60:
        raise SystemExit(f"{page['file']}: AEO block is {aeo_count} words")
    if not 50 <= len(page["title"]) <= 60:
        raise SystemExit(f"{page['file']}: title is {len(page['title'])} chars")
    if not 140 <= len(page["description"]) <= 155:
        raise SystemExit(f"{page['file']}: description is {len(page['description'])} chars")
    for q, a in page["faqs"]:
        n = words(a)
        if n < 40 or n > 80:
            raise SystemExit(f"{page['file']}: FAQ '{q[:40]}' is {n} words")

    faq_schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub("<[^>]+>", "", a)}}
            for q, a in page["faqs"]
        ],
    }
    service = {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": page["service_name"],
        "url": url,
        "provider": {"@type": "LocalBusiness", "@id": BASE + "/#business", "name": "Essetech", "url": BASE + "/"},
        "areaServed": [
            {"@type": "City", "name": "Adelaide", "containedInPlace": {"@type": "State", "name": "South Australia"}},
            {"@type": "State", "name": "South Australia"},
        ],
        "description": page["service_desc"],
        "serviceType": page["service_types"],
        "author": {"@id": BASE + "/about.html#jonathon-battifuoco"},
    }
    crumbs = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": page["crumb"], "item": url},
        ],
    }

    related_cards = []
    for href, title, note in RELATED:
        if href.endswith(page["file"]):
            continue
        related_cards.append(
            f'''                <a href="{href}" class="bg-white rounded-xl p-5 text-center border border-gray-100 hover:border-navy-200 hover:shadow-md transition-all duration-300">
                    <div class="font-semibold text-navy-900 text-sm">{title}</div>
                    <div class="text-xs text-gray-500 mt-1">{note}</div>
                </a>'''
        )

    sources = "\n".join(
        f'                <li><a href="{href}" rel="noopener" class="font-semibold text-fire-600 hover:underline">{label}</a></li>'
        for label, href in page["sources"]
    )
    price_cards = "\n".join(
        f'''                <div class="service-card bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <h3 class="font-bold text-navy-900 text-lg">{name}</h3>
                    <div class="mt-5 text-4xl font-black text-navy-900">{amount}</div>
                    <p class="text-gray-500 text-sm mt-1">{note}</p>
                </div>'''
        for name, amount, note in page["prices"]
    )

    html = f'''<!DOCTYPE html>
<html lang="en-AU" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{page["title"]}</title>
    <meta name="description" content="{page["description"]}">
    <meta name="robots" content="index, follow">
    <meta name="author" content="Jonathon Battifuoco, Essetech">
    <meta name="geo.region" content="AU-SA">
    <meta name="geo.placename" content="Adelaide">
    <link rel="canonical" href="{url}">
    <meta property="og:title" content="{page["title"]}">
    <meta property="og:description" content="{page["description"]}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{BASE}/og-image.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:locale" content="en_AU">
    <meta property="og:site_name" content="Essetech">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{page["title"]}">
    <meta name="twitter:description" content="{page["description"]}">
    <meta name="twitter:image" content="{BASE}/og-image.png">

    <script type="application/ld+json">{ld(ORG)}</script>
    <script type="application/ld+json">{ld(service)}</script>
    <script type="application/ld+json">{ld(faq_schema)}</script>
    <script type="application/ld+json">{ld(crumbs)}</script>

    <link rel="stylesheet" href="/tailwind.css?v=2">
    <link rel="preload" href="/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
    <style>{STYLE}
    </style>
    <script defer src="/site.js"></script>
</head>
<body class="bg-white text-gray-800 antialiased overflow-x-hidden">

{HEADER}
    <main id="main">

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
                    <span class="text-sm text-white/80 font-medium">{page["badge"]}</span>
                </div>
                <h1 class="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.05] tracking-tight">{page["h1"]}</h1>
                <p class="mt-7 text-lg sm:text-xl text-white/70 leading-relaxed max-w-2xl">{page["hero"]}</p>
                <div class="mt-10 flex flex-col sm:flex-row gap-4">
                    <a href="/contact.html" class="btn-shimmer inline-flex items-center justify-center gap-2 bg-fire-500 text-white px-8 py-4 rounded-full text-base font-bold">{page["cta"]} {ARROW}</a>
                    <a href="tel:0404311791" class="inline-flex items-center justify-center gap-2 border border-white/20 text-white px-8 py-4 rounded-full text-base font-semibold hover:bg-white/5 transition-all duration-300">{PHONE} 0404 311 791</a>
                </div>
                <p class="mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-1 sm:gap-x-4 text-base text-white/80">
                    <a href="mailto:support@essetech.com.au" class="inline-flex items-center min-h-11 font-semibold text-white underline hover:text-fire-400">Email support@essetech.com.au</a>
                    <a href="/contact.html" class="inline-flex items-center min-h-11 font-semibold text-white underline hover:text-fire-400">Use the contact page</a>
                </p>
            </div>
        </div>
    </section>

    <section class="py-8 bg-white border-b border-gray-100" aria-label="Why Adelaide buyers call Essetech">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ul class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-700">
                <li class="rounded-2xl border border-navy-100 bg-navy-50 p-4"><strong class="block text-navy-900">Adelaide based</strong>Brooklyn Park team, onsite across metro Adelaide.</li>
                <li class="rounded-2xl border border-navy-100 bg-navy-50 p-4"><strong class="block text-navy-900">Founder led</strong>Jonathon Battifuoco does the work. No offshore helpdesk.</li>
                <li class="rounded-2xl border border-navy-100 bg-navy-50 p-4"><strong class="block text-navy-900">Microsoft and security</strong>Microsoft 365, monitoring and security work for Adelaide businesses, including not-for-profits.</li>
                <li class="rounded-2xl border border-navy-100 bg-navy-50 p-4"><strong class="block text-navy-900">Fast scoping</strong>A 15-minute call to confirm fit, then a fixed-scope plan.</li>
            </ul>
        </div>
    </section>

    <section class="py-10 md:py-14 bg-white" aria-labelledby="aeo-answer">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="rounded-3xl border border-navy-100 bg-navy-50 p-6 sm:p-8">
                <h2 id="aeo-answer" class="text-sm font-bold uppercase tracking-wider text-fire-600">Short answer</h2>
                <p class="aeo-summary mt-3 text-lg text-navy-900 leading-relaxed">{page["aeo"]}</p>
                <p class="mt-4 text-sm text-gray-600">Written by <a href="/about.html" class="font-semibold text-fire-600 underline hover:text-fire-700">Jonathon Battifuoco</a>, founder of Essetech, Brooklyn Park, Adelaide. Updated <time datetime="2026-12-27">{CHECKED}</time>.</p>
            </div>
        </div>
    </section>

{facts_html(page["facts_title"], page["facts_intro"], page["facts"])}

    <section class="py-20 md:py-28">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{page["sections_intro_title"]}</h2>
                <p class="mt-4 text-gray-600 leading-relaxed">{page["sections_intro"]}</p>
            </div>
            <div class="grid sm:grid-cols-2 gap-6 reveal">
{cards(page["cards"])}
            </div>
        </div>
    </section>

    <section class="py-20 md:py-28 bg-navy-50">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-12 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">Compare the <span class="text-fire-500">options</span></h2>
            </div>
{table_html(page["table_caption"], page["table_headers"], page["table_rows"])}
        </div>
    </section>

    <section class="py-20 md:py-28">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{page["steps_title"]}</h2>
            </div>
            <ol class="space-y-4 reveal">
{steps(page["steps"])}
            </ol>
            <div class="mt-10 flex flex-col sm:flex-row gap-4 justify-center reveal">
                <a href="/contact.html" class="btn-shimmer inline-flex items-center justify-center gap-2 bg-fire-500 text-white px-8 py-4 rounded-full text-base font-bold">{page["cta"]} {ARROW}</a>
                <a href="tel:0404311791" class="inline-flex items-center justify-center gap-2 border border-navy-200 text-navy-900 px-8 py-4 rounded-full text-base font-semibold hover:bg-navy-50 transition-all duration-300">Call 0404 311 791</a>
            </div>
        </div>
    </section>

{page["extra_html"]}

    <section id="pricing" class="py-20 md:py-28 bg-navy-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{page["pricing_title"]}</h2>
                <p class="mt-4 text-gray-600">{page["pricing_intro"]}</p>
            </div>
            <div class="grid md:grid-cols-3 gap-6 reveal">
{price_cards}
            </div>
            <p class="mt-8 max-w-3xl mx-auto text-center text-gray-600 leading-relaxed reveal">See the full <a href="/pricing-adelaide.html" class="font-semibold text-fire-500 hover:text-fire-600">IT and AI pricing for Adelaide</a>.</p>
        </div>
    </section>

    <section id="faq" class="py-20 md:py-28">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 reveal">
                <h2 class="text-3xl md:text-4xl font-bold text-navy-900">{page["crumb"]}: <span class="text-fire-500">FAQs</span></h2>
                <p class="mt-4 text-gray-600">Questions buyers, Security Officers and procurement teams actually ask.</p>
            </div>
            <div class="space-y-4 reveal">
{faq_html(page["faqs"])}
            </div>
        </div>
    </section>

    <section id="contact" class="py-20 md:py-28 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-800 relative overflow-hidden">
        <div class="absolute top-0 right-0 w-96 h-96 bg-fire-500/10 rounded-full blur-3xl"></div>
        <div class="absolute bottom-0 left-0 w-80 h-80 bg-navy-500/10 rounded-full blur-3xl"></div>
        <div class="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 class="text-3xl md:text-4xl font-bold text-white">{page["cta"]}</h2>
            <p class="mt-6 text-lg text-white/70 leading-relaxed">Tell us what you have been asked to prove, and who currently owns Microsoft 365. We will say plainly whether Essetech is the right fit.</p>
            <p class="mt-4 text-white/70 leading-relaxed">Call <a href="tel:0404311791" class="font-semibold text-white hover:text-fire-400">0404 311 791</a> or email <a href="mailto:support@essetech.com.au" class="font-semibold text-white hover:text-fire-400">support@essetech.com.au</a>.</p>
            <div class="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                <a href="/contact.html" class="btn-shimmer inline-flex items-center justify-center gap-2 bg-fire-500 text-white px-8 py-4 rounded-full text-base font-bold">{page["cta"]} {ARROW}</a>
                <a href="tel:0404311791" class="inline-flex items-center justify-center gap-2 border border-white/20 text-white px-8 py-4 rounded-full text-base font-semibold hover:bg-white/5 transition-all duration-300">Call 0404 311 791</a>
            </div>
        </div>
    </section>

    <section class="py-16 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-2xl font-bold text-navy-900 text-center mb-10">Related high-trust pages</h2>
            <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
{chr(10).join(related_cards)}
            </div>
        </div>
    </section>

    <section class="py-10 bg-white" aria-labelledby="sources">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="sources" class="text-lg font-bold text-navy-900">Primary sources</h2>
            <ul class="mt-4 space-y-2 text-sm">
{sources}
                <li><a href="/cybersecurity-adelaide.html" class="font-semibold text-fire-600 hover:underline">Cybersecurity services in Adelaide</a></li>
                <li><a href="/microsoft-365-support-adelaide.html" class="font-semibold text-fire-600 hover:underline">Microsoft 365 support in Adelaide</a></li>
            </ul>
        </div>
    </section>

    </main>

{FOOTER}
{SCRIPTS}
</body>
</html>
'''
    for bad in ("\u2014", "\u2013"):
        if bad in html:
            raise SystemExit(f"{page['file']}: forbidden dash character")
    return html


def main():
    for page in PAGES:
        html = render(page)
        (ROOT / page["file"]).write_text(html, encoding="utf-8")
        print("wrote", page["file"], "aeo", words(page["aeo"]), "words")


if __name__ == "__main__":
    main()
