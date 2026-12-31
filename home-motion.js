// Homepage motion below the hero. Self-playing, starts on view, never driven by scroll position.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---- 3D town: loads only when it is nearly on screen
  const town = document.querySelector('.town');
  if (town) {
    const chips = $$('[data-site]', town), cards = $$('.who-grid .who');
    new IntersectionObserver((e, io) => {
      if (!e[0].isIntersecting) return; io.disconnect();
      import('/motion/town.js?v=1').then(m => m.mount(town, {
        still: reduce,
        onSite(i, byUser) {
          cards.forEach((c, n) => c.classList.toggle('lit', n === i - 1));
          const c = chips[i - 1], nav = c && c.parentNode;
          if (nav && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: c.offsetLeft - (nav.clientWidth - c.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
        }
      })).then(t => { window.__town = t; }).catch(() => town.classList.add('nogl'));
    }, { rootMargin: '900px' }).observe(town);
  }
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
    h.classList.add('hm-h');
  });
  $$('.pills,section[aria-labelledby="key-facts"] dl,.faq-list,.kx').forEach(el => el.classList.add('hm-run'));
  $$('.hm-run,.stars').forEach(el => [...el.children].forEach((c, i) => c.style.setProperty('--n', i)));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('hm-go'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.hm-h,.hm-run').forEach(el => io.observe(el));

  // ---- pause every loop that is off screen
  const live = new Map(), lo = new IntersectionObserver(es => es.forEach(e => { live.set(e.target, e.isIntersecting); e.target.classList.toggle('hm-off', !e.isIntersecting); }), { rootMargin: '80px' });
  $$('.mini,.wf,.kx,.team,.surf,.reach,#howSteps,.tiles,.stats').forEach(el => lo.observe(el));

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
    await wait(start);
    do {
      while (!live.get(box) || document.hidden) await wait(300);
      const els = $$(sel, box); let from = [-60, at(els[0])[1] - 30];
      ball.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' });
      for (const el of els) { const to = at(el), far = Math.hypot(to[0] - from[0], to[1] - from[1]); await hop(from, to, lift + Math.min(40, far * .06), Math.min(820, 480 + far * .5)); land(el, to); from = to; }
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
})();
