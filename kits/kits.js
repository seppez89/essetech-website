(() => {
  const d = document, root = d.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  root.classList.add('js');

  const KIT_BY_LABEL = {
    'AI Office Team, A$149': 'office',
    'SEO & AEO Skills, A$149': 'seo',
    'AI Rough-Cut Kit, A$119': 'fcp',
    'Privacy Act ADM Kit, A$199': 'privacy',
    'Card Grading Playbook, A$39': 'hef',
    'All five kits, A$499': 'bundle'
  };
  const stripeUrl = key => {
    const links = window.KIT_STRIPE_LINKS || {};
    const url = (links[key] || '').trim();
    return /^https:\/\/([a-z0-9-]+\.)?stripe\.com\//i.test(url) ? url : '';
  };
  const emailNote = 'You don’t pay on this page. We email you how to pay, then we send your download. We reply within one business day. <a href="/privacy.html">How we handle your details</a>';
  const stripeNote = 'You pay on Stripe. We email the download after payment. <a href="/privacy.html">How we handle your details</a>';
  const emailFaq = 'Send the order form. We email you how to pay, then we email the download.';
  const stripeFaq = 'Pay with the Stripe button on this page. We email the download after payment.';

  const applyCheckout = () => {
    d.querySelectorAll('.order').forEach(form => {
      const select = form.querySelector('select[name=kit]');
      const key = KIT_BY_LABEL[select ? select.value : ''] || '';
      const url = stripeUrl(key);
      let pay = form.querySelector('[data-stripe-pay]');
      const fields = [...form.querySelectorAll('label')].filter(l => !l.closest('.hp') && !l.querySelector('select[name=kit]'));
      const submit = form.querySelector('button[type=submit]');
      const note = form.querySelector('p');
      if (url) {
        if (!pay) {
          pay = d.createElement('a');
          pay.className = 'btn';
          pay.setAttribute('data-stripe-pay', '');
          form.insertBefore(pay, submit);
        }
        pay.href = url;
        pay.textContent = key === 'bundle' ? 'Pay for all five' : 'Pay now';
        pay.hidden = false;
        fields.forEach(l => { l.hidden = true; });
        if (submit) submit.hidden = true;
        if (note) note.innerHTML = stripeNote;
        form.dataset.checkout = 'stripe';
      } else {
        if (pay) pay.hidden = true;
        fields.forEach(l => { l.hidden = false; });
        if (submit) submit.hidden = false;
        if (note) note.innerHTML = emailNote;
        form.dataset.checkout = 'email';
      }
    });
    d.querySelectorAll('[data-pick]').forEach(a => {
      const key = KIT_BY_LABEL[a.dataset.pick] || '';
      const url = stripeUrl(key);
      if (url) {
        a.href = url;
        a.removeAttribute('data-pick-bound');
      } else if (a.getAttribute('href') !== '#order') {
        a.href = '#order';
      }
    });
    const anyStripe = Object.keys(window.KIT_STRIPE_LINKS || {}).some(k => stripeUrl(k));
    if (anyStripe) {
      d.querySelectorAll('.faq details p, #questions details p').forEach(p => {
        if (p.textContent.trim() === emailFaq) p.textContent = stripeFaq;
      });
    }
  };

  d.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', e => {
    const key = KIT_BY_LABEL[a.dataset.pick] || '';
    if (stripeUrl(key)) return;
    const s = d.querySelector('.order select');
    if (s) s.value = a.dataset.pick;
  }));
  d.querySelectorAll('.order select').forEach(s => s.addEventListener('change', applyCheckout));
  d.querySelectorAll('.order').forEach(f => f.addEventListener('submit', e => {
    if (f.dataset.checkout === 'stripe') { e.preventDefault(); return; }
    const b = f.querySelector('button');
    setTimeout(() => { b.disabled = true; b.textContent = 'Sending'; });
  }));
  addEventListener('pageshow', e => { if (e.persisted) d.querySelectorAll('.order button').forEach(b => { b.disabled = false; b.textContent = b.dataset.label; }); });
  applyCheckout();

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
