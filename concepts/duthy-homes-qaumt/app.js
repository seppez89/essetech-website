/* Studio concept template by Essetech: day-to-night site, cursor lamp, no scroll-driven motion */
const buzz = v => { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(v); };
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const fine = matchMedia('(pointer:fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const isMob = () => innerWidth <= 900;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const css = (el, k, v) => { if (el && el._c?.[k] !== v) { (el._c ||= {})[k] = v; el.style.setProperty(k, v); } };
  let VH = innerHeight; addEventListener('resize', () => { if (!isMob() || Math.abs(innerHeight - VH) > 160) VH = innerHeight; });

  /* ---------- day / night (one state for the whole site, remembered across pages) ---------- */
  const KEY = 'dn:' + (document.body.dataset.studio || location.pathname.replace(/[^/]*$/, ''));
  const saved = (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })();
  let NT = saved === '1' ? 1 : 0, NU = NT, NV = NT, userSet = saved !== null;
  css(root, '--n', NV.toFixed(3));
  const sw = $('#switch'), dn = $('#dn');
  const paint = () => {
    root.classList.toggle('night', !!NT);
    [sw, dn].forEach(b => { if (!b) return; b.classList.toggle('on', !!NT); b.setAttribute('aria-pressed', NT ? 'true' : 'false'); });
    const l = $('#swl'); if (l) l.textContent = NT ? 'Lights off' : 'Lights on';
  };
  const setNight = (v, byUser) => {
    NT = v ? 1 : 0; if (byUser) { userSet = true; try { localStorage.setItem(KEY, String(NT)); } catch (e) {} buzz(8); }
    paint();
  };
  paint();
  [sw, dn].forEach(b => b && (b.onclick = () => setNight(!NT, true)));

  /* ---------- intro: letterbox opens, then the sun sets once by itself ---------- */
  const intro = $('#intro'); let started = false;
  const start = () => {
    if (started) return; started = true;
    document.body.classList.add('ready');
    if (intro) { intro.classList.add('open'); setTimeout(() => intro.classList.add('gone'), 1100); setTimeout(() => intro.remove(), 2600); }
    if ($('#hero') && !userSet && !reduce) setTimeout(() => { if (!userSet && scrollY < innerHeight * .8) setNight(1, false); }, 4200);
  };
  if (intro) { const go = () => setTimeout(start, 700); document.readyState === 'complete' ? go() : addEventListener('load', go); setTimeout(start, 2600); }
  else start();

  /* ---------- header / dock / menu ---------- */
  const accEl = $('.acc'), hdr = $('#hdr'), dock = $('#dock'), hero = $('#hero'), phero = $('.phero');
  const burger = $('#burger'), sheet = $('#sheet');
  if (burger) { burger.onclick = () => sheet.classList.toggle('open'); $$('a', sheet).forEach(a => a.onclick = () => sheet.classList.remove('open')); }

  /* ---------- pointer ---------- */
  const P = { x: innerWidth * .7, y: innerHeight * .3, active: false, t: 0 };
  const mv = (x, y) => { P.x = x; P.y = y; P.active = true; P.t = performance.now(); };
  addEventListener('pointermove', e => mv(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => mv(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  addEventListener('touchstart', e => mv(e.touches[0].clientX, e.touches[0].clientY), { passive: true });

  /* ---------- hero layout (house rises from below the headline, Velar style) ---------- */
  const hw = $('#hw'), htype = $('#htype'), hp = $('#hp'), sun = $('#sun'), flare = $('#flare');
  let sunX = innerWidth * .72, sunY = innerHeight * .26, pxs = 0, pys = 0;
  const flares = [];
  if (flare) [[.35, 90, 'rgba(255,210,150,.10)'], [.7, 26, 'rgba(255,190,120,.35)'], [1.05, 140, 'rgba(120,170,255,.07)'], [1.35, 14, 'rgba(255,230,190,.5)'], [1.7, 60, 'rgba(255,160,90,.12)']]
    .forEach(([t, s, c]) => { const i = document.createElement('i'); i.style.cssText = `width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;background:radial-gradient(closest-side,${c},transparent)`; flare.appendChild(i); flares.push([i, t]); });
  const RATIO = hw ? +hw.dataset.ratio || 1.5 : 1.5, ANCH = hw ? +(hw.dataset.anchor || .5) : .5;
  let lastW = 0;
  const layoutHero = force => {
    if (!hw) return;
    const W = innerWidth; if (!force && W === lastW) return; lastW = W;
    const vh = hero.offsetHeight;
    const tb = htype.getBoundingClientRect().bottom + scrollY - (htype._ty || 0);
    const T = tb + Math.max(10, W * .012) + (+hw.dataset.gap || 0) * vh;
    if (hw.classList.contains('panel')) {
      const pad = parseFloat(getComputedStyle(hero).paddingLeft) || Math.max(20, Math.min(52, W * .034));
      hw.style.width = (W - 2 * pad) + 'px'; hw.style.height = (vh - T + 60) + 'px'; hw.style.left = pad + 'px'; hw.style.top = T + 'px';
      return;
    }
    let w = W + 48, h = w / RATIO;
    if (T + h < vh) { h = vh - T; w = h * RATIO; }
    hw.style.width = w + 'px'; hw.style.height = h + 'px';
    hw.style.left = (w > W + 48 ? W / 2 - ANCH * w : -24) + 'px';
    hw.style.top = T + 'px';
  };
  /* ---------- big type never overflows: measure the real text and shrink to fit ---------- */
  // natural width of an element's text: one line if it never wraps, else its widest word
  const natural = el => {
    const nw = getComputedStyle(el).whiteSpace === 'nowrap', o = el.style.width, d = el.style.display;
    if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block';
    el.style.width = nw ? 'max-content' : 'min-content';
    const w = el.getBoundingClientRect().width; el.style.width = o; el.style.display = d; return w;
  };
  const room = el => { const l = Math.max(12, el.getBoundingClientRect().left); return document.documentElement.clientWidth - l - l; };
  const fitOne = (box, parts, max) => {
    box.style.fontSize = '';
    let r = 1; parts.forEach(el => { const w = natural(el); if (w) r = Math.max(r, w / (max || room(el))); });
    if (r > 1.002) box.style.fontSize = (parseFloat(getComputedStyle(box).fontSize) / r * .985).toFixed(2) + 'px';
  };
  const fitType = () => {
    $$('.hero .type .big, .next .t h2').forEach(el => fitOne(el, [el]));
    $$('.phero h1').forEach(h => fitOne(h, $$('.ln>span', h)));
    // project cards: on phones every card is open, so fit each name to its card
    $$('.panel .cap h3').forEach(el => { if (isMob()) fitOne(el, [el], el.parentElement.clientWidth); else el.style.fontSize = ''; });
  };
  fitType(); addEventListener('resize', fitType); document.fonts?.ready.then(fitType);
  if (hw) { layoutHero(true); addEventListener('resize', () => layoutHero(false)); document.fonts?.ready.then(() => layoutHero(true)); }

  /* ---------- words light up in turn when the statement comes into view ---------- */
  $$('.split-words').forEach(p => {
    let i = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => { if (!t.trim()) { f.appendChild(document.createTextNode(t)); return; } const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = t; f.appendChild(s); });
        c.replaceWith(f);
      } else walk(c);
    });
    walk(p);
  });

  /* ---------- on-view reveals + counters (one-shot, time-based) ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (e.target.matches('.stats')) count(e.target);
  }), { threshold: .2 });
  $$('.reveal, .stats, .g figure, .split-words, .steps, .feat .frame').forEach(el => io.observe(el));
  function count(r) {
    $$('[data-count]', r).forEach(el => {
      const to = +el.dataset.count, dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now(), d = 1900;
      const from = to >= 1900 && to <= 2100 && !dec ? to - 12 : 0;
      const tick = now => { const p = Math.min(1, (now - t0) / d), v = from + (to - from) * (1 - Math.pow(1 - p, 4)); el.firstChild.nodeValue = dec ? v.toFixed(dec) : Math.round(v); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- the lamp: at night every photo is lit where you point ---------- */
  const phs = $$('.ph'), seen = new Set();
  phs.forEach((p, k) => {
    p._lx = 50; p._ly = 42; p._seed = k * 1.7 + Math.random() * 3;
    const [ix, iy] = (p.dataset.lamp || '50,42').split(',').map(Number); p._ix = ix; p._iy = iy;
    if (!p.style.getPropertyValue('--o')) p.style.setProperty('--o', (Math.random() * .55).toFixed(2));
  });
  const pio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)), { rootMargin: '80px' });
  phs.forEach(p => pio.observe(p));
  let held = null; // a photo being lit by a finger
  const lampTick = now => {
    const idleP = !P.active || now - P.t > 2600;
    seen.forEach(p => {
      const r = p.getBoundingClientRect(); if (!r.width) return;
      const inside = !idleP && P.x >= r.left && P.x <= r.right && P.y >= r.top && P.y <= r.bottom && (fine || held === p);
      let tx, ty;
      if (inside) { tx = (P.x - r.left) / r.width * 100; ty = (P.y - r.top) / r.height * 100; }
      else { const s = p._seed; tx = p._ix + Math.sin(now * .00021 + s) * 9; ty = p._iy + Math.cos(now * .00017 + s * 1.3) * 6; }
      p._lx = lerp(p._lx, tx, inside ? .2 : .03); p._ly = lerp(p._ly, ty, inside ? .2 : .03);
      css(p, '--lx', p._lx.toFixed(2) + '%'); css(p, '--ly', p._ly.toFixed(2) + '%');
      css(p, '--lr', Math.round(Math.max(150, Math.min(r.width, r.height) * (inside ? .42 : .5))) + 'px');
    });
  };

  /* ---------- projects deck: hover / hold to switch its lights on ---------- */
  const acc = $('#acc');
  if (acc) {
    const panels = $$('.panel', acc), dots = $('#dots'), bar = $('#barfill');
    let cur = 0, timer, user = false;
    panels.forEach(() => dots.appendChild(document.createElement('i')));
    const set = i => {
      cur = (i + panels.length) % panels.length;
      panels.forEach((p, k) => { p.classList.toggle('on', k === cur); if (k !== cur) { p.style.transform = ''; $('.ph', p)?.classList.remove('lit'); } });
      $$('i', dots).forEach((d, k) => { d.classList.remove('on'); if (k === cur) { void d.offsetWidth; d.classList.add('on'); } });
      if (bar) { bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; if (!user) { bar.style.transition = 'width 4.5s linear'; bar.style.width = '100%'; } }
    };
    const auto = () => { clearInterval(timer); if (!user) timer = setInterval(() => {
      if (isMob()) { const n = (cur + 1) % panels.length; acc.scrollTo({ left: panels[n].offsetLeft - acc.offsetLeft - 20, behavior: 'smooth' }); set(n); } else set(cur + 1);
    }, 4500); };
    panels.forEach((p, k) => {
      const ph = $('.ph', p);
      if (fine) {
        p.addEventListener('mouseenter', () => { user = true; clearInterval(timer); if (!p.classList.contains('on')) set(k); ph?.classList.add('lit'); });
        p.addEventListener('mousemove', e => {
          if (!p.classList.contains('on')) return;
          ph?.classList.add('lit');
          const r = p.getBoundingClientRect(), rx = (e.clientY - r.top) / r.height - .5, ry = (e.clientX - r.left) / r.width - .5;
          p.style.transform = `rotateX(${-rx * 3}deg) rotateY(${ry * 4}deg)`;
        });
        p.addEventListener('mouseleave', () => { ph?.classList.remove('lit'); p.style.transform = ''; });
      }
      p.addEventListener('click', e => { if (!p.classList.contains('on') && !isMob()) { e.preventDefault(); user = true; clearInterval(timer); set(k); } });
      // touch: press and hold to switch the lights on, drag to move the light
      let hold, holding = false;
      p.addEventListener('touchstart', e => { hold = setTimeout(() => { holding = true; held = ph; ph?.classList.add('lit'); p.classList.add('holding'); buzz(10); }, 240); }, { passive: true });
      p.addEventListener('touchmove', e => { if (holding) e.preventDefault(); else clearTimeout(hold); }, { passive: false });
      const end = e => { clearTimeout(hold); if (holding) { e.preventDefault(); holding = false; held = null; p.classList.remove('holding'); setTimeout(() => ph?.classList.remove('lit'), 900); } };
      p.addEventListener('touchend', end); p.addEventListener('touchcancel', end);
      p.addEventListener('contextmenu', e => { if (holding) e.preventDefault(); });
    });
    acc.addEventListener('mouseleave', () => { user = false; auto(); });
    acc.addEventListener('touchstart', () => { user = true; clearInterval(timer); }, { passive: true });
    acc.addEventListener('scroll', () => {
      if (!isMob()) return;
      const mid = acc.scrollLeft + acc.clientWidth / 2; let best = 0, bd = 1e9;
      panels.forEach((p, k) => { const d = Math.abs(p.offsetLeft + p.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
      if (best !== cur) { set(best); buzz(5); }
    }, { passive: true });
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(cur); auto(); } else clearInterval(timer); }, { threshold: .3 }).observe(acc);
  }

  /* ---------- awards: floating preview follows the cursor ---------- */
  const fl = $('#float'), fcard = $('#fcard');
  if (fl) {
    let fx = 0, fy = 0, vx = 0, on = false;
    $$('#alist .arow').forEach(r => {
      r.addEventListener('mouseenter', () => {
        fcard.innerHTML = r.dataset.img ? `<img src="${r.dataset.img}" alt="">` : `<div class="medal"><div><b>${r.dataset.year || '★'}</b><span>${r.dataset.badge || ''}</span></div></div>`;
        fl.classList.add('on'); on = true;
      });
      r.addEventListener('mouseleave', () => { fl.classList.remove('on'); on = false; });
      r.addEventListener('click', () => { if (isMob() && $('.peek', r)) r.classList.toggle('open'); });
    });
    const loop = () => {
      const tx = P.x + 30, ty = P.y - 170;
      const nx = lerp(fx, tx, .14), ny = lerp(fy, ty, .14); vx = lerp(vx, nx - fx, .3); fx = nx; fy = ny;
      if (on) fl.style.transform = `translate3d(${fx}px,${fy}px,0)`, fcard.style.transform = `rotate(${clamp(vx * .6, -14, 14)}deg) skewX(${clamp(-vx * .4, -10, 10)}deg)`;
      requestAnimationFrame(loop);
    };
    if (fine) loop();
  }

  /* ---------- magnetic buttons ---------- */
  if (fine) $$('.mag, .pill').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });

  /* ---------- form (concept: nothing is sent) ---------- */
  const form = $('#form');
  if (form) form.addEventListener('submit', e => { e.preventDefault(); form.classList.add('sent'); buzz([10, 40, 10]); });

  /* ---------- warm cursor glow / touch bloom ---------- */
  const glow = $('#glow');
  if (fine && glow) {
    let gx = 0, gy = 0;
    addEventListener('pointermove', () => glow.classList.add('on'), { once: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('on'));
    const g = () => { gx += (P.x - gx) * .14; gy += (P.y - gy) * .14; glow.style.transform = `translate3d(${gx}px,${gy}px,0)`; requestAnimationFrame(g); }; g();
  } else addEventListener('touchstart', e => {
    const t = e.touches[0], d = document.createElement('div'); d.className = 'tap';
    d.style.left = t.clientX + 'px'; d.style.top = t.clientY + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 700);
  }, { passive: true });

  /* ---------- lightbox (project page) ---------- */
  const figs = $$('.g figure');
  if (figs.length) {
    const box = $('#box'), img = $('img', box); let i = 0;
    const show = k => { i = (k + figs.length) % figs.length; img.src = figs[i].dataset.full; box.classList.add('open'); };
    figs.forEach((f, k) => f.onclick = () => show(k));
    $('.x', box).onclick = () => box.classList.remove('open');
    $('.pv', box).onclick = e => { e.stopPropagation(); show(i - 1); };
    $('.nx', box).onclick = e => { e.stopPropagation(); show(i + 1); };
    box.onclick = e => { if (e.target === box) box.classList.remove('open'); };
    addEventListener('keydown', e => { if (!box.classList.contains('open')) return; if (e.key === 'Escape') box.classList.remove('open'); if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
  }

  /* ---------- one frame loop: night value, hero light, lamps ---------- */
  const tick = now => {
    const y = scrollY, W = innerWidth;
    const past = hdr.hasAttribute('data-solid') || y > (hero || phero ? (hero || phero).offsetHeight - 80 : 0);
    hdr.classList.toggle('solid', past);
    if (dock) {
      const ar = accEl && accEl.getBoundingClientRect(), overDeck = ar && ar.top < VH * .55 && ar.bottom > VH * .7;
      dock.classList.toggle('show', (y > VH * .6 || !hero) && !overDeck);
    }

    // the whole site eases between day and night
    const dt = Math.min(250, now - (tick.last || now)); tick.last = now;
    if (NU !== NT) { NU = reduce ? NT : clamp(NU + (NT > NU ? 1 : -1) * dt / 2600); NV = NU * NU * (3 - 2 * NU); css(root, '--n', NV.toFixed(3)); }

    if (hero && y < hero.offsetHeight * 1.2) {
      const hh = hero.offsetHeight, d = NV;
      css(hero, '--lt', (smooth(.28, .8, d) * (0.94 + 0.06 * Math.sin(now * .013) * smooth(.28, .5, d) * (1 - smooth(.5, .8, d)))).toFixed(3));
      const idle = !P.active || now - P.t > 3500;
      let tx = idle ? W * (.62 + .16 * Math.sin(now * .00023)) : P.x, ty = idle ? hh * (.24 + .06 * Math.cos(now * .00031)) : clamp(P.y + y, hh * .05, hh * .75);
      ty = lerp(ty, hh * .86, d * .85);
      sunX = lerp(sunX, tx, .07); sunY = lerp(sunY, ty, .07);
      css(sun, '--sx', sunX.toFixed(1) + 'px'); css(sun, '--sy', sunY.toFixed(1) + 'px');
      const cx = W / 2, cy = hh * .55;
      flares.forEach(([el, t]) => { el.style.transform = `translate3d(${(sunX + (cx - sunX) * t).toFixed(1)}px,${(sunY + (cy - sunY) * t).toFixed(1)}px,0)`; });
      const nx = fine && P.active ? P.x / W - .5 : 0, ny = fine && P.active ? P.y / VH - .5 : 0;
      pxs = lerp(pxs, nx, .06); pys = lerp(pys, ny, .06);
      htype.style.transform = `translate3d(${(pxs * 12).toFixed(2)}px,${(pys * 6).toFixed(2)}px,0)`;
      if (hw && hw.classList.contains('css') && d > .01) {
        const r = hw.getBoundingClientRect();
        const lx = idle ? 50 + Math.sin(now * .00025) * 18 : (P.x - r.left) / r.width * 100, ly = idle ? 40 + Math.cos(now * .0002) * 8 : (P.y - r.top) / r.height * 100;
        hw._lx = lerp(hw._lx ?? 50, lx, .08); hw._ly = lerp(hw._ly ?? 40, ly, .08);
        css(hw, '--lx', hw._lx.toFixed(2) + '%'); css(hw, '--ly', hw._ly.toFixed(2) + '%'); css(hw, '--lr', Math.round(Math.min(r.width, r.height) * .45) + 'px');
      }
      if (hp) hp.style.transform = `translate3d(${(pxs * -16).toFixed(2)}px,${(pys * -8).toFixed(2)}px,0)`;
    }
    lampTick(now);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
