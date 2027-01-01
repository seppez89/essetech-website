/* Level Up Japanese page. Everything here is an extra: every word is already in the HTML. */
(() => {
  const d = document, h = d.documentElement, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, B = '/level-up-japanese/', me = d.currentScript;
  let held = false;

  // ---- say it
  let au, now;
  const quiet = () => { now && now.classList.remove('play'); now = null; };
  const speak = b => {
    if (au) au.pause(); window.speechSynthesis && speechSynthesis.cancel(); quiet(); now = b; b.classList.add('play');
    const end = () => now === b && quiet(), clip = b.dataset.a;
    if (clip) { au = new Audio(B + 'audio/' + clip + '.mp3'); au.onended = au.onerror = end; au.play().catch(end); return; }
    if (!window.speechSynthesis) return end();
    const u = new SpeechSynthesisUtterance($('.jp', b).textContent); u.lang = 'ja-JP'; u.rate = .85; u.onend = u.onerror = end; speechSynthesis.speak(u);
  };
  d.addEventListener('click', e => {
    const s = e.target.closest('.say'), a = e.target.closest('a[href*="apps.apple.com"]');
    if (s) { speak(s); s.closest('.hero') && (touched = Date.now()); }
    if (a && window.va) window.va('pageview', { route: '/clicks/app-store', path: '/clicks/app-store' });
  });

  // ---- phone in the hero turns its cards over
  let touched = 0; const ph = $$('.ph'), dots = $$('.dots i');
  if (ph.length && !calm) { let i = 0; setInterval(() => { if (held || d.hidden || Date.now() - touched < 6000) return; ph[i].classList.remove('on'); dots[i].classList.remove('on'); i = (i + 1) % ph.length; ph[i].classList.add('on'); dots[i].classList.add('on'); }, 3000); }

  // ---- the line
  const line = $('#line');
  if (line) {
    const li = $$('.stops>li', line), t = d.createElement('div'); t.className = 'track'; t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Pick a station');
    t.innerHTML = '<ol>' + li.map((x, i) => `<li style="--c:${x.style.getPropertyValue('--c')}"><button type="button" aria-label="Station ${i + 1}, ${x.dataset.r}">${x.dataset.r}</button></li>`).join('') + `<img class="tr" src="${B}img/train.webp" alt="" width="520" height="363"></ol>`;
    $('.stops', line).before(t); line.classList.add('live2');
    const bs = $$('button', t), tr = $('.tr', t); let at = -1, mine = false, vis = false;
    const go = n => {
      li.forEach((x, i) => { x.classList.toggle('on', i === n); x.classList.toggle('was', i < n); }); bs.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); at = n;
      tr.style.left = (n + .5) / li.length * 100 + '%'; const w = t.firstChild.offsetWidth, x = (n + .5) / li.length * w - t.clientWidth / 2; t.scrollTo({ left: x, behavior: calm ? 'auto' : 'smooth' });
    };
    bs.forEach((b, i) => b.onclick = () => { mine = true; go(i); }); go(0);
    new IntersectionObserver(e => vis = e[0].isIntersecting, { threshold: .35 }).observe(line);
    if (!calm) setInterval(() => { if (vis && !mine && !held && !d.hidden) go((at + 1) % li.length); }, 3400);
  }

  // ---- phrase tabs
  const tabs = $$('[role=tab]');
  tabs.forEach((b, i) => { const pick = n => { tabs.forEach((x, j) => { x.setAttribute('aria-selected', j === n); x.tabIndex = j === n ? 0 : -1; $('#bp' + j).classList.toggle('on', j === n); }); }; b.tabIndex = i ? -1 : 0; b.onclick = () => pick(i); b.onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { const n = (i + k + tabs.length) % tabs.length; pick(n); tabs[n].focus(); } }; });

  // ---- tools in the guides
  $$('.tile').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'));
  $$('.pick').forEach(p => { const run = () => { let n = $$('.out>div:not([data-g]) .say', p).length; $$('input', p).forEach(c => { const g = $(`[data-g="${c.value}"]`, p); g.hidden = !c.checked; if (c.checked) n += $$('.say', g).length; }); $('.sum', p).textContent = `That's ${n} phrases for your trip. Tap one to hear it.`; }; p.onchange = run; run(); });
  const m = $('#mins');
  if (m) { const run = () => { const v = +m.value, hi = Math.ceil(46 / (v / 3)) + 3, ka = Math.max(3, Math.round(hi * .75)), D = n => n + ' days'; $('#mout').textContent = v; $('[data-h]').textContent = D(hi); $('[data-k]').textContent = ka + ' more days'; $('[data-d]').textContent = 'About ' + D(hi + ka); }; m.oninput = run; run(); }

  // ---- bring things in once, when they're on screen
  if (!calm && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.remove('wait'); x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.up').forEach(x => { if (x.getBoundingClientRect().top > innerHeight) { x.classList.add('wait'); io.observe(x); } }); }

  // ---- Kon
  const hero = $('.hero'); if (!hero) return;
  const build = () => hero.classList.add('built'), still = $('.still', hero), tick = $('.tickle', hero), pause = $('.pause', hero);
  const flat = () => { build(); still.hidden = false; $('#kon').remove(); tick.remove(); };
  if (calm) return flat();
  let kon; const first = h.classList.contains('pre') && scrollY < 40, t0 = performance.now();
  const wait = setTimeout(build, 3000);
  const seat = () => { if (!kon) return; const s = kon.spot(), r = s.w * .36; tick.style.cssText = `left:${s.x - r}px;top:${s.y - r}px;width:${r * 2}px;height:${r * 2}px`; };
  import(me.dataset.kon).then(k => {
    const intro = first && scrollY < 40 && performance.now() - t0 < 3000;
    clearTimeout(wait); if (!intro) build();
    kon = k.start($('#kon'), { intro, onDrop: build }); if (!kon) return flat();
    try { sessionStorage.konSeen = 1; } catch { }
    seat(); addEventListener('resize', seat);
    if (intro) { const skip = () => kon.skip(); addEventListener('scroll', skip, { once: true, passive: true }); hero.addEventListener('pointerdown', skip, { once: true }); }
    const says = ['くすぐったい！ That tickles!', 'えへへ！', 'しゅっぱつ！ All aboard!']; let n = 0;
    tick.onclick = () => { if (kon.t < 4) return; kon.laugh(); $$('.bub').forEach(x => x.remove()); const s = kon.spot(), b = d.createElement('div'); b.className = 'bub'; b.textContent = says[n++ % 3]; hero.append(b); b.style.right = Math.max(14, hero.clientWidth - s.x - 30) + 'px'; b.style.top = s.y - s.w * .62 + 'px'; setTimeout(() => b.remove(), 1700); };
    $$('.hero .store').forEach(a => a.addEventListener('pointerenter', () => kon.look(-1, -.1)));
    window.__kon = kon;
  }).catch(flat);
  pause.onclick = () => { held = !held; pause.setAttribute('aria-pressed', held); $('span', pause).textContent = held ? 'Play motion' : 'Pause motion'; h.classList.toggle('still-all', held); kon && kon.pause(held); };
})();
