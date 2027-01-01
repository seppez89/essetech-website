/* App development pages. The phone demo, the small tools in the guides, and the one-time rise-in.
   Everything runs in the browser. Nothing typed here is sent anywhere unless the form is submitted. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aud = n => (Math.round(n) < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-AU');

  // Rise in once
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.up').forEach(el => io.observe(el));
  } else $$('.up').forEach(el => el.classList.add('in'));

  // ---------- "See your business as an app" ----------
  const KINDS = {
    building: { b: '#e0531f', tag: 'Pre-starts, photos and sign-ins', shot: 'Pre-starts done before smoko', who: 'Morning, Sam', big: 'Pre-start check', sub: 'Lot 14, Prospect', rows: ['Scaffold checked', 'Leads tagged', 'First aid kit on site', 'Everyone signed in'], go: 'Send to the office', tabs: ['Today', 'Jobs', 'Photos', 'Forms'], at: 'Pre-start done', as: '4 of 4 checks are with the office.', idea: 'a site app for pre-starts, photos and sign-ins' },
    clinic: { b: '#0c8a86', tag: 'Visits, forms and reminders', shot: 'Forms done before you arrive', who: 'Hi Priya', big: 'Tuesday, 10:30 am', sub: 'Your next visit', rows: ['New client form done', 'Referral photo added', 'Reminder set for Monday', 'Parking map saved'], go: 'Change my time', tabs: ['Visits', 'Forms', 'Team', 'Me'], at: 'See you tomorrow', as: '10:30 am. Your forms are done.', idea: 'a client app for visits, forms and reminders' },
    shop: { b: '#8a3ffc', tag: 'Orders, rewards and early access', shot: 'Rewards that bring them back', who: 'Hi Alex', big: '320 points', sub: '40 to go until your next reward', rows: ['Order 1042 packed', 'Early access is open', 'Size saved for next time', 'Birthday reward added'], go: 'Show my code', tabs: ['Home', 'Shop', 'Rewards', 'Me'], at: 'Ready to pick up', as: 'Order 1042 is at the counter.', idea: 'a customer app for orders and rewards' },
    property: { b: '#1f5bd8', tag: 'Inspections, offers and documents', shot: 'Saturday, planned for you', who: 'Saturday inspections', big: '3 homes saved', sub: 'First one at 11:00 am', rows: ['11:00 am, Norwood', '11:45 am, Unley', '12:30 pm, Prospect', 'Contract sent to you'], go: 'Plan my drive', tabs: ['Saved', 'Map', 'Offers', 'Me'], at: 'New home for you', as: '4 bed in Prospect. Open Saturday.', idea: 'a buyer app for inspections, offers and documents' },
    training: { b: '#14884a', tag: 'Short lessons your team finishes', shot: 'Five minutes a day', who: 'Day 5, Jordan', big: 'Manual handling', sub: 'Lesson 3 of 6', rows: ['Watch: lifting safely', 'Spot the mistake', 'Four quick questions', 'Sign and finish'], go: 'Start the lesson', tabs: ['Learn', 'Practise', 'Team', 'Me'], at: 'Lesson finished', as: '5 days in a row. 3 lessons to go.', idea: 'a training app with short lessons and sign-off' },
    warehouse: { b: '#c8281e', tag: 'Scan, count and reorder', shot: 'Count a shelf in one photo', who: 'Stocktake, aisle 4', big: '128 of 140', sub: 'items counted', rows: ['Pallet wrap, 46 rolls', 'Gloves, 12 boxes', 'Hi-vis vests, 9 left', 'Tape, 80 rolls'], go: 'Scan the next shelf', tabs: ['Count', 'Stock', 'Orders', 'Team'], at: 'Running low', as: 'Hi-vis vests. Order ready to approve.', idea: 'a stock app that scans, counts and reorders' }
  };
  const demo = $('#demo');
  if (demo) {
    const phone = $('.phone', demo), name = $('#biz'), get = $('.get', phone), pop = $('.pop', phone);
    const views = { store: $('.p-store', phone), app: $('.p-app', phone) };
    const tabs = $$('[data-view]', demo), pp = $('.pp', demo), form = $('#app-form');
    let kind = 'building', colour = '', timers = [], playing = !calm, seen = false;
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const biz = () => (name && name.value.trim()) || 'Your Business';
    const initials = s => s.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map(x => [...x][0]).join('').toUpperCase() || 'YB';
    const txt = (sel, v) => $$(sel, phone).forEach(el => { el.textContent = v; });

    function paint() {
      const k = KINDS[kind], n = biz();
      phone.style.setProperty('--b', colour || k.b);
      txt('[data-n]', n); txt('[data-i]', initials(n)); txt('[data-tag]', k.tag); txt('[data-shot]', k.shot);
      txt('[data-who]', k.who); txt('[data-big]', k.big); txt('[data-sub]', k.sub); txt('[data-go]', k.go); txt('[data-at]', k.at); txt('[data-as]', k.as);
      $$('.p-app li span', phone).forEach((el, i) => { el.textContent = k.rows[i]; });
      $$('.p-app .bar span', phone).forEach((el, i) => { el.textContent = k.tabs[i]; });
      const msg = form && form.elements.message;
      if (msg && (!msg.value || msg.dataset.auto === msg.value)) {
        msg.value = (n === 'Your Business' ? 'I' : 'We are ' + n + '. I') + "'d like to talk about " + k.idea + '.';
        msg.dataset.auto = msg.value;
        if (form.elements.business && n !== 'Your Business' && (!form.elements.business.value || form.elements.business.dataset.auto)) { form.elements.business.value = n; form.elements.business.dataset.auto = '1'; }
      }
    }
    function view(v) {
      views.store.classList.toggle('on', v === 'store'); views.app.classList.toggle('on', v !== 'store'); pop.classList.toggle('on', v === 'alert');
      tabs.forEach(t => t.setAttribute('aria-pressed', String(t.dataset.view === v)));
    }
    const ticks = all => $$('.p-app li', phone).forEach(li => li.classList.toggle('ok', !!all));
    function button(state, p) { get.className = 'get' + (state ? ' ' + state : ''); get.textContent = state === 'load' ? '' : p || 'GET'; if (state === 'load') get.style.setProperty('--p', p); }
    function rest(v) { clear(); button('', 'OPEN'); ticks(true); view(v); }
    function play() {
      clear(); button('', 'GET'); ticks(false); view('store');
      later(() => button('tap', 'GET'), 1500);
      for (let i = 0; i <= 10; i++) later(() => button('load', i * 10 + '%'), 1750 + i * 110);
      later(() => button('', 'OPEN'), 3050); later(() => button('tap', 'OPEN'), 3900);
      later(() => view('app'), 4150);
      $$('.p-app li', phone).forEach((li, i) => later(() => li.classList.add('ok'), 5100 + i * 620));
      later(() => view('alert'), 8100); later(play, 12600);
    }
    function setPlay(on) {
      playing = on; if (pp) { pp.setAttribute('aria-label', on ? 'Pause the demo' : 'Play the demo'); pp.innerHTML = on ? '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>' : '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1.500 14 8 3 14.500z"/></svg>'; }
      if (on) play(); else clear();
      $$('.sway', demo).forEach(s => { s.style.animationPlayState = on ? 'running' : 'paused'; });
    }
    paint();
    tabs.forEach(t => t.addEventListener('click', () => { setPlay(false); rest(t.dataset.view); }));
    if (pp) pp.addEventListener('click', () => setPlay(!playing));
    $$('[data-kind]', demo).forEach(c => c.addEventListener('click', () => {
      kind = c.dataset.kind; colour = ''; $$('[data-kind]', demo).forEach(x => x.setAttribute('aria-pressed', String(x === c)));
      $$('[data-col]', demo).forEach(x => x.setAttribute('aria-pressed', 'false'));
      paint(); if (calm) rest('app'); else setPlay(true);
    }));
    $$('[data-col]', demo).forEach(c => c.addEventListener('click', () => {
      colour = c.dataset.col; $$('[data-col]', demo).forEach(x => x.setAttribute('aria-pressed', String(x === c))); paint();
    }));
    let typing;
    if (name) name.addEventListener('input', () => { paint(); clearTimeout(typing); clear(); button('', 'GET'); view('store'); typing = setTimeout(() => { if (calm) return; setPlay(true); }, 900); });
    if (calm) { setPlay(false); rest('app'); }
    else new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !seen) { seen = true; setPlay(true); }
      else if (e.isIntersecting && playing && !timers.length) play();
      else if (!e.isIntersecting && playing) clear();
    }), { threshold: 0.15 }).observe(phone);
  }

  // ---------- What the stores take ----------
  const cost = $('#cost-tool');
  if (cost) {
    const f = cost.querySelector('form'), o = k => $('[data-o="' + k + '"]', cost);
    const run = () => {
      const v = n => Math.max(0, parseFloat(f.elements[n].value) || 0), digital = f.elements.sells.value === 'digital';
      const sales = v('price') * v('people') * 12, cut = digital ? sales * 0.15 : 0, lo = v('build') * 0.15, hi = v('build') * 0.25;
      o('sales').textContent = aud(sales); o('cut').textContent = aud(cut); o('up').textContent = aud(lo) + ' to ' + aud(hi);
      o('fees').textContent = f.elements.stores.value === 'both' ? 'US$99 a year, plus US$25 once' : 'US$99 a year';
      o('left').textContent = aud(sales - cut - hi) + ' to ' + aud(sales - cut - lo);
      o('why').textContent = digital ? 'Digital goods and subscriptions sold in the app go through the store, so we took off 15%.' : 'Real goods and real-world services are paid by card, so the store takes no cut. Your card provider still charges its own fee.';
    };
    f.addEventListener('input', run); f.addEventListener('submit', e => e.preventDefault()); run();
  }

  // ---------- Website, web app or App Store app ----------
  const pick = $('#pick-tool');
  if (pick) {
    const R = {
      site: ['A good website', "People won't open this often enough to keep it on their phone. Put the money into a fast website that takes bookings or orders, and look at an app once people are coming back every week.", '<a href="/web-design-adelaide.html">See our website prices</a>'],
      web: ['A web app', 'It opens from a link, works on iPhone, Android and computers, and you can change it any time without waiting for a store review. Start here, then put it in the App Store later if people ask for it.', '<a href="/app-development/app-development-cost-australia/">See what apps cost</a>'],
      store: ['An App Store app', 'You need something a web page struggles with: no signal, the camera or sensors, or being found in the App Store. That earns the extra work.', '<a href="/app-development/put-an-app-on-the-app-store/">See how the App Store works</a>'],
      staff: ['A private staff app', "It needs the phone's own features, but the public never has to see it. Apple and Google both let you hand an app to your own team only.", '<a href="/app-development/private-staff-app/">See how private apps work</a>'],
      staffweb: ['A private web app', 'Your team signs in with their work account and opens it from a link. There is no store, no review, and one version for every phone.', '<a href="/app-development/private-staff-app/">See how private apps work</a>']
    };
    const f = $('form', pick), out = $('.out', pick);
    f.addEventListener('change', () => {
      const a = n => f.elements[n].value; if (!['often', 'signal', 'phone', 'staff', 'search'].every(a)) { const left = ['often', 'signal', 'phone', 'staff', 'search'].filter(n => !a(n)).length; $('h3', out).textContent = left + (left === 1 ? ' answer' : ' answers') + ' to go'; return; }
      const y = n => a(n) === 'y', hard = y('signal') || y('phone');
      const r = R[y('staff') ? (hard ? 'staff' : 'staffweb') : hard || y('search') ? 'store' : y('often') ? 'web' : 'site'];
      $('h3', out).textContent = r[0]; $('p', out).textContent = r[1]; $('.lk', out).innerHTML = r[2];
    });
  }

  // ---------- Launch date planner ----------
  const plan = $('#plan-tool');
  if (plan) {
    const f = $('form', plan), list = $('.out ol', plan), note = $('.out p', plan);
    const fmt = d => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
    const back = (d, n) => { const x = new Date(d); x.setDate(x.getDate() - n); return x; };
    const min = new Date(); min.setDate(min.getDate() + 150);
    if (!f.elements.date.value) f.elements.date.value = new Date(min.getTime() - min.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const run = () => {
      const [y, m, dd] = f.elements.date.value.split('-').map(Number); if (!y) return;
      const live = new Date(y, m - 1, dd), weeks = +f.elements.size.value, rows = [[live, 'Your app is live']];
      const send = back(live, 7); rows.push([send, 'Send it to Apple. A week leaves room for one knock-back.']);
      const play = f.elements.android.value === 'personal';
      const test = back(send, 14); rows.push([test, play ? 'Start testing with real people. Google needs 12 testers for 14 days on your type of account.' : 'Start testing on real phones with real people.']);
      const build = back(test, weeks * 7); rows.push([build, 'Start building']);
      const acc = back(build, 14); rows.push([acc, f.elements.duns.value === 'y' ? 'Open your Apple account' : 'Ask for your free D-U-N-S number, then open your Apple account']);
      list.replaceChildren(...rows.reverse().map(r => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = fmt(r[0]); s.textContent = r[1]; li.append(b, s); return li; }));
      note.textContent = rows[0][0] < new Date(new Date().setHours(0, 0, 0, 0)) ? 'That start date has already passed. Move the launch back, or cut the first version down.' : 'Work back from your launch date and these are the days that matter.';
    };
    f.addEventListener('input', run); f.addEventListener('submit', e => e.preventDefault()); run();
  }

  // ---------- Checklists ----------
  $$('.tool[data-check]').forEach(t => {
    const boxes = $$('.ck input', t), bar = $('.meter i', t), say = $('.say', t), key = 'essetech_' + t.dataset.check;
    try { (JSON.parse(localStorage.getItem(key)) || []).forEach(i => { if (boxes[i]) boxes[i].checked = true; }); } catch (_) {}
    const run = () => {
      const n = boxes.filter(b => b.checked).length; bar.style.width = n / boxes.length * 100 + '%';
      say.textContent = n === boxes.length ? 'All ' + n + ' done.' : n + ' of ' + boxes.length + ' done';
      try { localStorage.setItem(key, JSON.stringify(boxes.map((b, i) => b.checked ? i : -1).filter(i => i >= 0))); } catch (_) {}
    };
    boxes.forEach(b => b.addEventListener('change', run)); run();
    const copy = $('[data-copy]', t), pr = $('[data-print]', t);
    if (copy) copy.addEventListener('click', async () => {
      const text = boxes.map(b => (b.checked ? '[x] ' : '[ ] ') + b.closest('label').querySelector('span').innerText.replace(/\s*\n+\s*/g, ': ')).join('\n') + '\n\nFrom ' + location.href.split('#')[0];
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch (_) { copy.textContent = 'Press print instead'; }
      setTimeout(() => { copy.textContent = 'Copy the list'; }, 2200);
    });
    if (pr) pr.addEventListener('click', () => window.print());
  });

  // ---------- Ideas filter ----------
  const filt = $('.filt');
  if (filt) $$('button', filt).forEach(b => b.addEventListener('click', () => {
    $$('button', filt).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.idea').forEach(i => { i.hidden = b.dataset.f !== 'all' && !i.dataset.k.split(' ').includes(b.dataset.f); });
  }));
})();
