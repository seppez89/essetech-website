// Homepage motion below the hero. Self-playing, starts on view, never driven by scroll position.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  document.documentElement.classList.add('hm');
  // ---- 3D scenes: each loads only when it is nearly on screen
  // the first scroll sits right under the hero, so it waits until the hero has loaded and the page is quiet
  const fx = document.querySelector('.fx'), fxs = fx && fx.querySelector('.fx-stage');
  if (fx) {
    const btn = fx.querySelector('.fx-flip'), word = btn.querySelector('span'); let asked = false;
    const state = ok => { fx.classList.toggle('fx-sorted', ok); word.textContent = ok ? 'Break it again' : 'Fix it now'; };
    const load = () => { if (asked) return; asked = true; import('/motion/sorted.js?v=3').then(m => { if (!reduce) state(false); const t = window.__sorted = m.mount(fxs, { still: reduce, onState: state }); btn.addEventListener('click', t.flip); fx.classList.add('fx-on'); }).catch(() => fxs.classList.add('nogl')); };
    const soon = () => (window.requestIdleCallback || setTimeout)(load, { timeout: 1500 });
    ['scroll', 'touchstart', 'wheel', 'keydown'].forEach(e => addEventListener(e, load, { once: true, passive: true }));
    if (document.readyState === 'complete') setTimeout(soon, 2500); else addEventListener('load', () => setTimeout(soon, 2500));
  }
  const near = (el, fn, name) => { if (el) new IntersectionObserver((e, io) => { if (!e[0].isIntersecting) return; io.disconnect(); fn().then(t => { window['__' + name] = t; }).catch(() => el.classList.add('nogl')); }, { rootMargin: '900px' }).observe(el); };
  const centre = b => { const nav = b && b.parentNode; if (nav && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); };
  const town = document.querySelector('.town'), crew = document.querySelector('.crew'), wave = document.querySelector('.wave');
  near(town, () => import('/motion/town.js?v=3').then(m => m.mount(town, { still: reduce, onSite(i) { $$('.who-grid .who').forEach((c, n) => c.classList.toggle('lit', n === i - 1)); centre($$('[data-site]', town)[i - 1]); } })), 'town');
  near(crew, () => import('/motion/crew.js?v=3').then(m => m.mount(crew, { still: reduce, onJob(i) { $$('.wf-row').forEach((c, n) => c.classList.toggle('on', n === i - 1)); centre($$('[data-job]', crew)[i - 1]); } })), 'crew');
  near(wave, () => import('/motion/wave.js?v=3').then(m => m.mount(wave, { still: reduce })), 'wave');
  if (reduce || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  // ---- headlines: split plain text into words, keep the coloured part whole
  $$('.sec .h2x').forEach(h => {
    let n = 0;
    const word = el => { el.classList.add('hm-w'); el.style.setProperty('--n', n++); return el; };
    [...h.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        const f = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(' '); else { const s = document.createElement('span'); s.textContent = t; f.append(word(s)); } });
        node.replaceWith(f);
      } else if (node.nodeType === 1 && node.tagName !== 'BR') word(node);
    });
    // letters swing in one by one; the words stay whole for screen readers
    let c = 0; const label = h.textContent.replace(/\s+/g, ' ').trim();
    $$('.hm-w', h).forEach(w => { const parts = w.textContent.split(/(\s+)/); w.textContent = ''; parts.forEach(t => { if (!t) return; if (/^\s+$/.test(t)) return w.append(' '); const g = document.createElement('span'); g.style.cssText = 'display:inline-block;white-space:nowrap'; [...t].forEach(ch => { const s = document.createElement('span'); s.className = 'hm-c'; s.textContent = ch; s.style.setProperty('--c', c++); g.append(s); }); w.append(g); }); w.dataset.t = parts.join(''); if (/\s/.test(w.dataset.t.trim()) && !w.classList.contains('nowrap')) w.style.whiteSpace = 'normal'; });
    h.setAttribute('aria-label', label); h.hmDone = () => setTimeout(() => { $$('.hm-w', h).forEach(w => { w.textContent = w.dataset.t; }); h.removeAttribute('aria-label'); h.classList.add('hm-done'); }, 1050 + c * 22);
    h.classList.add('hm-h');
  });
  $$('.pills,section[aria-labelledby="key-facts"] dl,.faq-list,.kx').forEach(el => el.classList.add('hm-run'));
  $$('.hm-run,.stars').forEach(el => [...el.children].forEach((c, i) => c.style.setProperty('--n', i)));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('hm-go'); e.target.hmDone && e.target.hmDone(); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.hm-h,.hm-run').forEach(el => io.observe(el));

  // ---- pause every loop that is off screen
  const live = new Map(), lo = new IntersectionObserver(es => es.forEach(e => { live.set(e.target, e.isIntersecting); e.target.classList.toggle('hm-off', !e.isIntersecting); }), { rootMargin: '80px' });
  $$('.mini,.wf,.kx,.team,.surf,.reach,#howSteps,.tiles,.stats,.sec,.ribbons').forEach(el => lo.observe(el));

  // ---- the ball: hops from one target to the next and each one reacts
  async function serve(box, sel, { loop, lift = 74, start = 500, ring }) {
    const ball = document.createElement('span'); ball.className = 'hm-ball'; ball.setAttribute('aria-hidden', 'true'); ball.innerHTML = '<i></i>';
    // lives beside the row, not in it, so the row's first/last/odd styling is untouched
    const host = box.parentNode; host.style.position = 'relative'; host.append(ball);
    const skin = ball.firstChild, at = el => { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top]; };
    const hop = (a, b, h, ms) => {
      const k = []; for (let i = 0; i <= 24; i++) { const t = i / 24; k.push({ transform: `translate(${(a[0] + (b[0] - a[0]) * t).toFixed(1)}px,${(a[1] + (b[1] - a[1]) * t - 4 * h * t * (1 - t)).toFixed(1)}px)` }); }
      skin.animate([{ transform: 'scale(1.3,.68)' }, { transform: 'scale(.88,1.14)', offset: .16 }, { transform: 'scale(1)', offset: .5 }, { transform: 'scale(.88,1.14)', offset: .9 }, { transform: 'scale(1.3,.68)' }], { duration: ms, fill: 'forwards' });
      return ball.animate(k, { duration: ms, fill: 'forwards' }).finished;
    };
    const land = (el, p) => {
      el.animate([{ translate: '0 0' }, { translate: '0 9px', offset: .22 }, { translate: '0 -5px', offset: .55 }, { translate: '0 0' }], { duration: 520, easing: 'ease-out' });
      if (ring) { const r = document.createElement('i'); r.className = 'hm-ring'; r.style.left = p[0] + 'px'; r.style.top = p[1] + 32 + 'px'; host.append(r); setTimeout(() => r.remove(), 850); }
    };
    const party = p => { for (let i = 0; i < 26; i++) { const b = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 70 + Math.random() * 130; b.className = 'hm-bit'; b.style.cssText = `left:${p[0]}px;top:${p[1]}px;background:${['#ef5330', '#ffc94d', '#4f8df0', '#25b97a', '#22315f'][i % 5]}`; host.append(b); b.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v}px) rotate(${v * 3}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * v * 1.35}px,${Math.sin(a) * v + 190}px) rotate(${v * 7}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.4,1)' }).finished.then(() => b.remove()); } };
    await wait(start);
    do {
      while (!live.get(box) || document.hidden) await wait(300);
      const els = $$(sel, box); let from = [-60, at(els[0])[1] - 30];
      ball.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' });
      for (const el of els) { const to = at(el), far = Math.hypot(to[0] - from[0], to[1] - from[1]); await hop(from, to, lift + Math.min(40, far * .06), Math.min(820, 480 + far * .5)); land(el, to); if (ring) { el.animate([{ rotate: 'x 0deg' }, { rotate: 'x 360deg' }], { duration: 700, easing: 'cubic-bezier(.2,.9,.3,1)' }); if (el === els[els.length - 1]) party(to); } from = to; }
      const w = host.clientWidth; ball.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 420, fill: 'forwards' });
      const down = els.length > 1 && Math.abs(at(els[0])[0] - from[0]) < 4; // stacked on phones: leave to the left, not over the words
      await hop(from, down ? [-60, from[1] - 10] : [Math.min(w + 70, from[0] + 260), from[1] - 10], lift + 20, 640);
      if (loop) await wait(1500);
    } while (loop);
    ball.remove();
  }
  const first = (el, fn) => { if (!el) return; new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fn(el); } }, { rootMargin: '0px 0px -25% 0px' }).observe(el); };
  first(document.querySelector('.tiles'), el => serve(el, '.tile', { lift: 44, start: 900 }));
  first(document.querySelector('#howSteps'), el => serve(el, '.step-num', { loop: true, ring: true, start: 1900 }));
  first(document.querySelector('.stats'), el => serve(el, '.stat', { lift: 56, start: 900 }));

  // ---- moving light: round the edge of the main panels, and behind the dark bands
  const add = (el, cls, html) => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = html; el.prepend(d); return d; };
  $$('.fx-card,.wf,.chat,.form-card').forEach(el => add(el, 'hm-beam', '<i></i>'));
  $$('.sec-navy').forEach(el => add(el, 'hm-aur', '<i></i><i></i><i></i>'));

  // ---- panels swing up, tiles follow
  const pin = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { pin.unobserve(e.target); e.target.classList.add(e.target.matches('.card.rv') ? 'hm-in' : 'hm-tile'); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.card.rv').forEach(el => pin.observe(el));
  $$('.tiles,.stats,section[aria-labelledby="key-facts"] dl').forEach(b => [...b.children].forEach((c, i) => { c.style.setProperty('--n', i); }));
  $$('.kx a').forEach((a, i) => a.style.setProperty('--k', i));

  // ---- small live dials on the number tiles
  const ring = o => `<svg viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16"/><circle class="fg" cx="20" cy="20" r="16" pathLength="100" style="--o:${o}"/></svg>`;
  const ping = '<svg viewBox="0 0 40 40"><circle class="png" cx="20" cy="20" r="18"/><circle class="png" cx="20" cy="20" r="18"/><circle class="png" cx="20" cy="20" r="18"/></svg>';
  $$('.tiles .tile:not(.tile-wide)').forEach((t, i) => add(t, 'tv', [ping, ring(50).replace('</svg>', '<path class="hand" d="M20 20V9"/></svg>'), ring(25), ring(22)][i] || ''));

  // ---- quotes: wrap once so the highlighter follows the lines
  $$('.tq-quote').forEach((q, i) => { const s = document.createElement('span'); s.className = 'hq'; s.style.setProperty('--n', i); s.append(...q.childNodes); q.append(s); });

  // ---- prices flip over like an airport board, then the plain text goes back
  const flap = 'ABCDEFGHKLMNPRSTUVXYZ0123456789$';
  first(document.querySelector('section[aria-labelledby="key-facts"] dl'), dl => $$('dd.font-bold', dl).forEach((dd, row) => {
    const text = dd.textContent, cells = []; dd.setAttribute('aria-label', text); dd.textContent = '';
    text.split(' ').forEach((w, i) => { if (i) dd.append(' '); const g = document.createElement('span'); g.className = 'fl'; [...w].forEach(ch => { const b = document.createElement('b'); b.dataset.c = b.textContent = ch; g.append(b); cells.push(b); }); dd.append(g); });
    // lock each cell's width so the lines don't jump about
    cells.map(b => b.getBoundingClientRect().width).forEach((w, i) => { cells[i].style.width = w.toFixed(2) + 'px'; cells[i].style.textAlign = 'center'; });
    const t0 = performance.now() + row * 110; const id = setInterval(() => { const n = performance.now() - t0; let left = 0; cells.forEach((b, i) => { if (b.classList.contains('k')) return; if (n > 380 + i * 42) { b.textContent = b.dataset.c; b.classList.add('k'); } else { left++; b.textContent = flap[Math.random() * flap.length | 0]; } }); if (!left) { clearInterval(id); setTimeout(() => { dd.textContent = text; dd.removeAttribute('aria-label'); }, 420); } }, 70);
  }));

  // ---- desktop: buttons lean towards the cursor
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.sec .btn').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 14}px ${((e.clientY - r.top) / r.height - .5) * 10}px`; });
    b.addEventListener('pointerleave', () => { b.animate([{ translate: b.style.translate || '0 0' }, { translate: '0 0' }], { duration: 500, easing: 'cubic-bezier(.2,1.9,.4,1)' }); b.style.translate = ''; });
  });
})();
