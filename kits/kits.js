(() => {
  const d = document, root = d.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  root.classList.add('js');
  // Order buttons: jump to the form with the right kit already picked, and stop a double click sending twice
  d.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => { const s = d.querySelector('.order select'); if (s) s.value = a.dataset.pick; }));
  d.querySelectorAll('.order').forEach(f => f.addEventListener('submit', () => { const b = f.querySelector('button'); setTimeout(() => { b.disabled = true; b.textContent = 'Sending'; }); }));
  addEventListener('pageshow', e => { if (e.persisted) d.querySelectorAll('.order button').forEach(b => { b.disabled = false; b.textContent = b.dataset.label; }); });
  // Sections rise in once
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    d.querySelectorAll('.big,.tile,.inside li,.fit>div,.line div,.cards a,.peekin pre').forEach((el, i) => { el.classList.add('rv'); el.addEventListener('transitionend', () => el.classList.contains('in') && el.classList.remove('rv', 'in'), { once: true }); io.observe(el); });
  }
  // The carousel
  const K = window.KITS, stage = d.querySelector('.home .stage'); if (!K || !stage) return;
  const items = [...stage.querySelectorAll('.item')], slides = [...stage.querySelectorAll('.slide')], words = [...stage.querySelectorAll('.words span')], n = K.length;
  const open = stage.querySelector('.open'), cost = stage.querySelector('.cost'), num = stage.querySelector('.count b'), theme = d.querySelector('meta[name=theme-color]');
  let at = 0, lock = false, auto, passes = 0;
  const show = to => {
    if (lock || to === at) return; lock = true; setTimeout(() => lock = false, calm ? 0 : 650); at = (to + n) % n; const k = K[at];
    stage.style.cssText = `--bg:${k.bg};--panel:${k.panel};--fg:${k.fg}`; theme.content = k.bg;
    items.forEach((el, i) => { const r = (i - at + n) % n; el.dataset.role = r; el.tabIndex = r ? -1 : 0; });
    slides.forEach((el, i) => el.classList.toggle('on', i === at)); words.forEach((el, i) => el.classList.toggle('on', i === at));
    open.href = `/kits/${k.slug}/`; cost.textContent = k.price; num.textContent = at + 1;
  };
  const stop = () => clearInterval(auto);
  stage.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { stop(); show(at + +b.dataset.go); }));
  items.forEach((el, i) => el.addEventListener('click', e => { if (i !== at) { e.preventDefault(); stop(); show(i); } }));
  stage.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { stop(); show(at + s); } });
  let x0 = null; stage.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' ? null : e.clientX; stop(); });
  stage.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 44) show(at + (dx < 0 ? 1 : -1)); }, { passive: true });
  stage.addEventListener('focusin', stop); stage.addEventListener('pointerenter', e => e.pointerType === 'mouse' && e.target === stage && stop());
  // Plays through once by itself, then rests on the first kit
  if (!calm) auto = setInterval(() => { if (d.hidden || scrollY > innerHeight * .4) return; show(at + 1); if (++passes >= n) stop(); }, 4200);
})();
