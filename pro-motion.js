// Service page openings: loads the page's 3D scene, then adds motion further down. Nothing here follows the scroll bar.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = document.querySelector('.pm-stage');
if (stage) {
  const go = stage.querySelector('.pm-go'), load = () => import('/motion/pro.js?v=1').then(m => { const t = window.__pro = m.mount(stage, stage.dataset.scene, { still: reduce }); if (t.isStill()) go.remove(); else go.addEventListener('click', () => stage.querySelector('canvas').click()); }).catch(e => { stage.classList.add('nogl'); });
  const soon = () => (window.requestIdleCallback || setTimeout)(load, { timeout: 700 });
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
}
if (!reduce) {
  const h1 = document.querySelector('.pm-copy h1');
  if (h1) { // letters swing in, then the heading goes back to plain text
    const old = h1.innerHTML; let n = 0; h1.setAttribute('aria-label', h1.textContent.trim());
    const split = el => [...el.childNodes].forEach(c => { if (c.nodeType === 1) { if (!c.classList.contains('gradient-text')) split(c); else { c.classList.add('pm-l'); c.style.setProperty('--n', n += 4); } return; } if (c.nodeType !== 3 || !c.data.trim()) return; const f = document.createDocumentFragment(); c.data.split(/(\s+)/).forEach(w => { if (!w.trim()) { f.append(w); return; } const s = document.createElement('span'); s.style.cssText = 'display:inline-block;white-space:nowrap'; for (const ch of w) { const b = document.createElement('span'); b.className = 'pm-l'; b.textContent = ch; b.style.setProperty('--n', n++); s.append(b); } f.append(s); }); c.replaceWith(f); });
    split(h1); setTimeout(() => { h1.innerHTML = old; h1.removeAttribute('aria-label'); }, 2400);
  }
  const main = $('section').slice(1), below = el => el.getBoundingClientRect().top > innerHeight;
  const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); $(':scope > .pm-c', e.target).forEach(c => { c.classList.add('pm-in'); setTimeout(() => c.classList.remove('pm-c', 'pm-in'), 1100 + 80 * +c.style.getPropertyValue('--n')); }); }), { rootMargin: '0px 0px -8% 0px' });
  main.forEach(s => $('.grid', s).forEach(g => { const kids = [...g.children]; if (kids.length < 3 || kids.length > 12 || g.closest('dl,footer,.pm-c,.ai-fit,.kc') || g.matches('.mo-seq,.mo-steps') && 0 || !below(g) || g.querySelector('.grid')) return; if (!kids.every(k => /rounded/.test(k.className))) return; g.classList.remove('mo-seq'); kids.forEach((k, i) => { k.classList.remove('reveal'); k.classList.add('pm-c'); k.style.setProperty('--n', i % 4); }); seen.observe(g); }));
  if (matchMedia('(hover:hover)').matches) main.forEach(s => $('.service-card,.grid > [class*="rounded-2xl"]', s).forEach(c => {
    c.addEventListener('pointermove', e => { if (c.classList.contains('pm-c')) return; const r = c.getBoundingClientRect(); c.classList.add('pm-t'); c.style.transform = `perspective(900px) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 9}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 11}deg) translateY(-6px)`; }); c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  }));
  const loops = $('.pm-rib'); const facts = document.querySelector('section .rounded-3xl.bg-navy-50'); if (facts) { facts.classList.add('pm-beam'); loops.push(facts); }
  $('section.relative[class*="from-navy-800"]').forEach(s => { s.classList.add('pm-aur'); loops.push(s); });
  const run = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('pm-off', !e.isIntersecting))); loops.forEach(l => { l.classList.add('pm-off'); run.observe(l); });
}
