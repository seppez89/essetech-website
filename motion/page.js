// Runs the Essetech motion pages. The 3D file loads after the page has painted; without it the still picture stays.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = new URL(import.meta.url).search, gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
let lib; const cast = () => lib ||= Promise.all([import('/motion/cast.js' + V), document.fonts.load('700 40px "Space Grotesk"', 'YOUR BUSINESS')]).then(([m]) => m);

// things that spring in when you reach them
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.22 });
$$('.mx-card,.mx-steps li,.mx-do li,.mx-msgs li,.mx-frame').forEach((e) => io.observe(e));

// hero carousel
const hero = $('[data-arc]');
if (hero) {
  const words = $$('.mx-words li', hero), ideas = $$('.mx-ideas li', hero), paint = $('.paint', hero), stage = $('.mx-stage', hero); let first = true, old = 0;
  words.forEach((w) => { const s = w.textContent; w.setAttribute('aria-hidden', 'true'); w.innerHTML = [...s].map((c, i) => `<span style="--i:${i}">${c}</span>`).join(''); });
  const show = (i) => {
    const bg = words[i].dataset.bg; if (!first && i !== old) { hero.style.background = words[old].dataset.bg; paint.style.background = bg; paint.classList.remove('go'); void paint.offsetWidth; paint.classList.add('go'); }
    words.forEach((w, j) => { w.classList.toggle('off', !first && j === old && j !== i); w.classList.toggle('on', j === i); }); ideas.forEach((w, j) => { w.classList.toggle('on', j === i); w.setAttribute('aria-hidden', j !== i); }); old = i; first = false;
  };
  show(0);
  if (gl) requestAnimationFrame(() => setTimeout(async () => {
    try {
      const { arc } = await cast(), c = arc(stage, { onChange: (i) => i !== old && show(i), onReady: () => stage.classList.add('ready') });
      const b = $('.mx-ctl .toggle', hero), set = (on) => { c.auto = on; b.classList.toggle('paused', !on); b.setAttribute('aria-label', on ? 'Pause the characters' : 'Play the characters'); };
      set(!quiet); $('.fwd', hero).onclick = () => c.next(); $('.prev', hero).onclick = () => c.prev(); b.onclick = () => set(!c.auto); $('.mx-ctl', hero).hidden = false;
    } catch (e) { console.warn('3D did not start', e); }
  }, 60));
}

// film: plays by itself with no sound, one button for sound
const film = $('.mx-frame video');
if (film) {
  const b = $('.mx-frame button');
  new IntersectionObserver((e) => { if (e[0].isIntersecting) { if (!quiet || !film.muted) film.play().catch(() => {}); } else film.pause(); }, { threshold: 0.3 }).observe(film);
  b.onclick = () => { if (film.muted) { film.muted = false; film.currentTime = 0; film.play(); b.textContent = 'Turn sound off'; } else { film.muted = true; b.textContent = 'Play with sound'; } };
}

// load a stage just before it is needed
const near = (el, fn) => { if (!gl || !el) return; const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { o.disconnect(); fn().catch((x) => console.warn('3D did not start', x)); } }, { rootMargin: '500px' }); o.observe(el); };
const ads = $('[data-ads]');
near(ads, async () => {
  const { arc } = await cast(), stage = $('.mx-stage', ads), paint = $('.paint', ads), bgs = ads.dataset.ads.split(' '), b = $('.toggle', ads); let old = 0;
  const c = arc(stage, { onReady: () => stage.classList.add('ready'), onChange: (i) => { if (i === old) return; ads.style.background = bgs[old]; paint.style.background = bgs[i]; paint.classList.remove('go'); void paint.offsetWidth; paint.classList.add('go'); old = i; } });
  const set = (on) => { c.auto = on; b.classList.toggle('paused', !on); b.setAttribute('aria-label', on ? 'Pause the characters' : 'Play the characters'); };
  set(!quiet); b.onclick = () => set(!c.auto); $('.fwd', ads).onclick = () => c.next(); $('.prev', ads).onclick = () => c.prev(); $('.mx-ctl', ads).hidden = false;
});
const nameIt = $('[data-name]');
near(nameIt, async () => {
  const { wake } = await cast(), w = wake($('.stage', nameIt)), input = $('input', nameIt); let t;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { w.name(input.value); try { sessionStorage.setItem('mx-business', input.value.trim()); } catch {} }, 220); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); w.hop(); } });
  const pick = (sel, fn) => $$(sel, nameIt).forEach((b, i, all) => b.onclick = () => { all.forEach((o) => o.setAttribute('aria-pressed', o === b)); fn(b, i); });
  pick('.mx-cols button', (b) => w.colour(b.dataset.c, b.dataset.l)); pick('.mx-hats button', (b, i) => w.hat(i));
});

// chat hero
const talk = $('[data-chat]');
if (talk) {
  const box = $('.mx-chatbox', talk), q = $('.q', talk), what = $('.a em', talk), LINES = [["Who's a good plumber near me?", 'plumber'], ["Where's the best coffee in Adelaide?", 'cafe'], ['Can you find me a builder I can trust?', 'builder']], nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const run = async () => {
    const stage = $('.mx-stage', talk); let c = { ask() {}, pick() {} }; if (gl) try { c = (await cast()).chat(stage, { onReady: () => stage.classList.add('ready') }); } catch (e) { console.warn('3D did not start', e); }
    let live = true; new IntersectionObserver((e) => { live = e[0].isIntersecting; }).observe(talk);
    if (quiet) { c.ask(0); c.pick(); return; }
    for (let i = 0; ; i = (i + 1) % LINES.length) {
      while (!live || document.hidden) await nap(400);
      box.className = 'mx-chatbox'; q.textContent = ''; c.ask(i); await nap(450); for (const ch of LINES[i][0]) { q.textContent += ch; await nap(34); }
      await nap(320); box.classList.add('sent'); what.textContent = LINES[i][1]; await nap(1150); box.classList.add('done'); c.pick(); await nap(4600);
    }
  }; run();
}

// upkeep: say yes or no to this week's idea
const up = $('[data-upkeep]');
if (up) {
  const SAY = { yes: "Done. It's live, and we've checked it works.", no: 'No worries. Nothing changed.' }, bs = $$('.mx-ask button', up);
  $('.mx-ask', up).hidden = false;
  bs.forEach((b) => b.onclick = () => { bs.forEach((o) => o.setAttribute('aria-pressed', o === b)); const s = document.createElement('span'); s.textContent = SAY[b.dataset.say]; $('.mx-reply', up).replaceChildren(s); });
}

// the name typed on the motion page fills in the form on the next page
const biz = $('form #business'); if (biz && !biz.value) try { biz.value = sessionStorage.getItem('mx-business') || ''; } catch {}
