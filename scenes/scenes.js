// Scene pages: header, reveals, weather on the picture, focus lists and one working tool per page.
// Every section reads fine without this file.
(function () {
  'use strict';
  var root = document.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function seen(el, cb, opt) {
    if (!el) return;
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting, e); }); }, opt || {}).observe(el);
  }

  // Header and phone menu
  var header = $('#header');
  function solid() { header.classList.toggle('solid', scrollY > 40); }
  addEventListener('scroll', solid, { passive: true }); solid();
  var menu = $('#mobileMenu'), openBtn = $('#menuToggle');
  function setMenu(on) { menu.classList.toggle('open', on); openBtn.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; }
  openBtn.addEventListener('click', function () { setMenu(true); $('#menuClose').focus(); });
  $('#menuClose').addEventListener('click', function () { setMenu(false); openBtn.focus(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); openBtn.focus(); } });

  // One-shot reveals
  var ro = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); ro.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px' });
  $$('.rv,.steps li,.moment').forEach(function (el) { ro.observe(el); });

  // ---------- Hero: depth and lamp ----------
  var hero = $('.hero');
  if (hero && !still && matchMedia('(hover:hover) and (min-width:960px)').matches) {
    var stages = $$('.stage', hero), copy = $('.hero h1'), lamp = $('.lamp', hero);
    var tx = 0, ty = 0, x = 0, y = 0, lx = 0, ly = 0, gx = 0, gy = 0, raf = 0;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      gx = e.clientX - r.left; gy = e.clientY - r.top;
      tx = gx / r.width - 0.5; ty = gy / r.height - 0.5;
      if (!lamp.classList.contains('on')) { lx = gx; ly = gy; lamp.classList.add('on'); }
      if (!raf) raf = requestAnimationFrame(step);
    });
    hero.addEventListener('pointerleave', function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(step); });
    var step = function () {
      x += (tx - x) * 0.07; y += (ty - y) * 0.07; lx += (gx - lx) * 0.12; ly += (gy - ly) * 0.12;
      stages.forEach(function (s) { s.style.transform = 'translate3d(' + (-x * 26) + 'px,' + (-y * 16) + 'px,0)'; });
      copy.style.transform = 'translate3d(' + (x * 14) + 'px,' + (y * 8) + 'px,0)';
      lamp.style.transform = 'translate3d(' + lx + 'px,' + ly + 'px,0)';
      raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(gx - lx) / 900 + Math.abs(gy - ly) / 900 > 0.002 ? requestAnimationFrame(step) : 0;
    };
  }

  // Dark sections: a warm glow follows the pointer
  if (!still && matchMedia('(hover:hover)').matches) $$('.ink').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.setProperty('--x', (e.clientX - r.left) + 'px'); b.style.setProperty('--y', (e.clientY - r.top) + 'px'); });
  });

  // The black box in the hero turns to glass once, by itself
  var veil = $('.veil');
  if (veil) {
    var vi = $('img', veil), open = function () { setTimeout(function () { veil.classList.add('go'); }, 1100); };
    if (still) veil.style.display = 'none';
    else if (vi.complete) open();
    else { vi.addEventListener('load', open, { once: true }); vi.addEventListener('error', function () { veil.style.display = 'none'; }, { once: true }); }
  }

  // ---------- Weather: mist, rain and drifting dust drawn over the photograph ----------
  function weather(cv) {
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    var kind = cv.dataset.fx || 'mist';
    var fs = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nuniform vec2 r;uniform float t,mist,rain,dust;uniform vec3 tint;' +
      'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return v;}' +
      'void main(){vec2 u=gl_FragCoord.xy/r;vec2 q=vec2(u.x*r.x/r.y,u.y);float a=0.;vec3 c=tint;' +
      'vec2 w=vec2(fb(q*vec2(2.1,3.1)+t*.02),fb(q*vec2(2.4,2.7)+vec2(5.2,1.3)-t*.016));float m=fb(q*vec2(1.5,3.)+w*1.5+vec2(t*.045,0.));m*=fb(q*vec2(2.3,3.9)+w*.9-vec2(t*.06,0.));' +
      'float band=smoothstep(0.,.16,u.y)*(1.-smoothstep(.26,.66,u.y));a+=mist*smoothstep(.1,.46,m)*band;' +
      'if(rain>0.){for(int k=0;k<3;k++){float s=42.+float(k)*36.;vec2 g=vec2((q.x+q.y*.035)*s,q.y*(2.3+float(k)*.7)+t*(5.2-float(k)*.9));float col=h(vec2(floor(g.x),float(k)*7.));g.y+=col*17.;float d=h(vec2(floor(g.x),floor(g.y)));vec2 f=fract(g);float w=1.-smoothstep(.0,.13,abs(f.x-.5));a+=rain*step(.8,d)*w*smoothstep(0.,.5,f.y)*(1.-smoothstep(.55,.62,f.y))*(.34-float(k)*.07);}}' +
      'if(dust>0.){for(int k=0;k<2;k++){float s=9.+float(k)*8.;vec2 g=q*s+vec2(t*(.16+float(k)*.09),t*-.07);vec2 id=floor(g);vec2 o=vec2(h(id),h(id+9.))*.7+.15;float d=length(fract(g)-o);float tw=.5+.5*sin(t*1.3+h(id+3.)*40.);a+=dust*step(.62,h(id+5.))*tw*(1.-smoothstep(.0,.05+float(k)*.02,d))*.75;}}' +
      'a=clamp(a,0.,.9);gl_FragColor=vec4(c*a,a);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = function (n) { return gl.getUniformLocation(p, n); };
    var set = { mist: [0.62, 0, 0], rain: [0.4, 1, 0], dust: [0.42, 0, 1] }[kind] || [0.6, 0, 0];
    gl.uniform1f(U('mist'), set[0]); gl.uniform1f(U('rain'), set[1]); gl.uniform1f(U('dust'), set[2]);
    var tint = (cv.dataset.tint || '0.86,0.89,0.94').split(',').map(Number);
    gl.uniform3f(U('tint'), tint[0], tint[1], tint[2]);
    var ulr = U('rain'), lvl = 1, ur = U('r'), ut = U('t'), q = innerWidth < 768 ? 0.5 : 0.6, on = false, id = 0, last = 0, slow = 0, t0 = performance.now();
    function size() { cv.width = Math.max(1, cv.clientWidth * q); cv.height = Math.max(1, cv.clientHeight * q); gl.viewport(0, 0, cv.width, cv.height); }
    size(); addEventListener('resize', size);
    function frame(now) {
      if (!on) { id = 0; return; }
      id = requestAnimationFrame(frame);
      var dt = now - last; if (dt < 30) return;
      if (last && dt > 70) { if (++slow === 12) { q *= 0.6; size(); slow = 0; if (q < 0.14) { on = false; cv.classList.remove('on'); } } }
      last = now;
      if (set[1]) { lvl += ((cv.dataset.level === undefined ? 1 : +cv.dataset.level) - lvl) * 0.06; gl.uniform1f(ulr, set[1] * lvl); }
      gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, (now - t0) / 1000 + 20);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    seen(cv, function (v) { on = v && !document.hidden && q >= 0.14; if (on && !id) { last = 0; id = requestAnimationFrame(frame); } });
    document.addEventListener('visibilitychange', function () { on = !document.hidden; if (on && !id) { last = 0; id = requestAnimationFrame(frame); } });
    cv.classList.add('on');
  }
  if (!still) {
    var startFx = function () { $$('canvas.fx').forEach(weather); };
    if (document.readyState === 'complete') setTimeout(startFx, 200); else addEventListener('load', function () { setTimeout(startFx, 200); });
  }

  // Films load only when they are about to be seen
  $$('video[data-src]').forEach(function (v) {
    var saver = navigator.connection && navigator.connection.saveData;
    if (still || saver) { v.controls = true; v.src = v.dataset.src; v.preload = 'none'; return; }
    seen(v, function (vis) {
      if (vis) { if (!v.src) v.src = v.dataset.src; var pr = v.play(); if (pr) pr.catch(function () {}); }
      else if (v.src) v.pause();
    }, { rootMargin: '120px' });
  });

  // ---------- Focus list ----------
  $$('.focus').forEach(function (list) {
    var items = $$('li', list), i = 0, timer = 0, held = still, wide = matchMedia('(min-width:960px)');
    function show(n) {
      i = n;
      items.forEach(function (li, k) { li.classList.toggle('on', k === n); $('button', li).setAttribute('aria-expanded', k === n); });
    }
    function play(v) { clearInterval(timer); if (v && !held && wide.matches) timer = setInterval(function () { show((i + 1) % items.length); }, 3400); }
    items.forEach(function (li, k) {
      var b = $('button', li);
      b.addEventListener('click', function () { held = true; clearInterval(timer); if (!wide.matches && li.classList.contains('on')) { li.classList.remove('on'); b.setAttribute('aria-expanded', false); } else show(k); });
      b.addEventListener('focus', function () { if (wide.matches) { held = true; clearInterval(timer); show(k); } });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && wide.matches) { clearInterval(timer); show(k); } });
    });
    list.addEventListener('pointerleave', function () { play(true); });
    seen(list, play, { threshold: 0.35 });
    show(0);
  });

  // Range inputs paint their own fill
  function fill(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }
  $$('input[type=range]').forEach(function (r) { fill(r); r.addEventListener('input', function () { fill(r); }); });

  // ---------- Tools ----------
  var T = {};

  // Cyber insurance: what could you show today?
  T.evidence = function (el) {
    var boxes = $$('input[type=checkbox]', el), num = $('[data-n]', el), msg = $('[data-msg]', el), mail = $('[data-mail]', el), sky = $('canvas.fx', el.closest('.band'));
    function draw() {
      var yes = boxes.filter(function (b) { return b.checked; }).length, gaps = boxes.filter(function (b) { return !b.checked; }).map(function (b) { return b.dataset.name; });
      num.textContent = yes; if (sky) sky.dataset.level = 1 - yes / boxes.length;
      msg.textContent = !yes ? 'Tick what you could prove today, with a dated screenshot or report.' :
        gaps.length ? 'Still to prove: ' + gaps.join(', ') + '.' : 'All eight, and the rain has stopped. Now check them against your insurer’s own form.';
      mail.href = 'mailto:support@essetech.com.au?subject=' + encodeURIComponent('Cyber insurance renewal: evidence gaps') +
        '&body=' + encodeURIComponent('Hi Jonathon,\n\nOur policy renews on: \n\nWe can prove ' + yes + ' of ' + boxes.length + ' today.\nStill to prove: ' + (gaps.join(', ') || 'none') + '\n\nThanks');
    }
    boxes.forEach(function (b) { b.addEventListener('change', draw); }); draw();
  };

  // AML: drawers and a keep-until date
  T.drawers = function (el) {
    var btns = $$('.wall button', el), out = $('[data-drawer]', el), date = $('input[type=date]', el), until = $('[data-until]', el);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
        out.innerHTML = '<b>' + esc(b.dataset.t || b.textContent) + '</b> ' + esc(b.dataset.d);
      });
    });
    function calc() {
      var p = (date.value || '').split('-').map(Number);
      if (p.length < 3 || p[0] < 1990 || p[0] > 2100) { until.textContent = 'Pick a date'; return; }
      until.textContent = new Date(p[0] + 7, p[1] - 1, p[2]).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    date.addEventListener('input', calc); calc();
  };

  // Microsoft 365: empty chairs
  T.chairs = function (el) {
    var seats = $('[name=seats]', el), idle = $('[name=idle]', el), price = $('[name=price]', el), grid = $('.chairs', el);
    var svg = '<svg viewBox="0 0 24 30" fill="currentColor" aria-hidden="true"><path d="M5 2.5A2.5 2.5 0 0 1 7.500 0h9A2.500 2.500 0 0 1 19 2.500V13H5zM3 15h18a1.500 1.500 0 0 1 0 3h-7.500v5l5.500 3.600a1.200 1.200 0 0 1-1.300 2L12 25.200l-5.700 3.400a1.200 1.200 0 0 1-1.300-2L10.500 23v-5H3a1.500 1.500 0 0 1 0-3z"/></svg>';
    var shown = 0, goal = 0, raf = 0;
    function roll() {
      shown += (goal - shown) * 0.16; if (Math.abs(goal - shown) < 1 || still) shown = goal;
      $('[data-total]', el).textContent = '$' + Math.round(shown).toLocaleString('en-AU');
      raf = shown === goal ? 0 : requestAnimationFrame(roll);
    }
    function draw() {
      var s = +seats.value, e = Math.min(+idle.value, s), pr = Math.max(0, parseFloat(price.value) || 0);
      idle.max = Math.max(1, Math.floor(s / 2)); if (+idle.value > +idle.max) { idle.value = idle.max; e = +idle.value; } fill(idle);
      $('[data-seats]', el).textContent = s; $('[data-idle]', el).textContent = e;
      if (grid.children.length !== s) grid.innerHTML = Array(s + 1).join(svg);
      $$('svg', grid).forEach(function (c, k) { c.setAttribute('class', k >= s - e ? 'e' : 'o'); });
      goal = e * pr * 12; if (!raf) raf = requestAnimationFrame(roll);
    }
    [seats, idle, price].forEach(function (i) { i.addEventListener('input', draw); }); draw();
  };

  // DMARC: reads the public DNS records for a domain
  T.dns = function (el) {
    var form = $('form', el), inp = $('input', form), out = $('[data-out]', el), btn = $('button', form), run = 0;
    var ic = { ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', no: '<path d="M7 7l10 10M17 7L7 17"/>', mid: '<path d="M12 6v7M12 17v.5"/>' };
    function txt(name) {
      return fetch('https://cloudflare-dns.com/dns-query?type=TXT&name=' + encodeURIComponent(name), { headers: { accept: 'application/dns-json' } })
        .then(function (r) { if (!r.ok) throw new Error('dns'); return r.json(); })
        .then(function (j) { return { status: j.Status, recs: (j.Answer || []).filter(function (a) { return a.type === 16; }).map(function (a) { return a.data.replace(/"\s+"/g, '').replace(/^"|"$/g, ''); }) }; });
    }
    function row(st, t, d, i) { return '<li class="' + st + '" style="--i:' + i + '"><span class="st"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[st] + '</svg></span><b>' + t + '</b><span class="t">' + d + '</span></li>'; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = inp.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^.*@/, '').replace(/[/?#].*$/, '').replace(/^www\./, '').replace(/\.$/, '');
      if (!/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/.test(d)) { out.innerHTML = '<p class="verdict">Type a domain, like yourbusiness.com.au</p>'; inp.focus(); return; }
      inp.value = d; var me = ++run; btn.disabled = true; out.innerHTML = '<p class="verdict">Reading the records for ' + esc(d) + '…</p>';
      Promise.all([txt('_dmarc.' + d), txt(d)].concat(['selector1', 'selector2', 'google'].map(function (s) { return txt(s + '._domainkey.' + d).catch(function () { return { recs: [] }; }); }))).then(function (r) {
        // A subdomain with no policy of its own uses the policy of the main domain
        var bits = d.split('.'), need = /\.(com|net|org|edu|gov|asn|id)\.au$/.test(d) ? 3 : 2;
        if (r[0].recs.some(function (x) { return /^v=DMARC1/i.test(x); }) || bits.length <= need) return r;
        return txt('_dmarc.' + bits.slice(-need).join('.')).then(function (up) { up.recs = up.recs.map(function (x) { var sp = /;\s*sp\s*=\s*(\w+)/i.exec(x); return sp ? x.replace(/;\s*p\s*=\s*\w+/i, ';p=' + sp[1]) : x; }); r[0] = up; return r; });
      }).then(function (r) {
        if (me !== run) return;
        if (r[1].status === 3) { out.innerHTML = '<p class="verdict">No domain called ' + esc(d) + ' was found. Check the spelling.</p>'; return; }
        var dm = r[0].recs.filter(function (x) { return /^v=DMARC1/i.test(x); }), sp = r[1].recs.filter(function (x) { return /^v=spf1/i.test(x); });
        var pol = dm.length === 1 ? ((/;\s*p\s*=\s*(\w+)/i.exec(dm[0]) || [])[1] || '').toLowerCase() : '';
        if (dm.length === 1 && /;\s*t\s*=\s*y/i.test(dm[0])) pol = 'none';
        var pct = dm.length === 1 ? +((/;\s*pct\s*=\s*(\d+)/i.exec(dm[0]) || [])[1] || 100) : 100, part = pct < 100;
        var dk = ['selector1', 'selector2', 'google'].filter(function (s, k) { return r[k + 2].recs.some(function (x) { return /(^|;)\s*p=[A-Za-z0-9+/]/.test(x); }); });
        var all = (/([-~?+]?)all\b/i.exec(sp[0] || '') || [])[0], h = '', v;
        if (pol === 'reject' && !part) v = 'Good. ' + esc(d) + ' tells inboxes to refuse fakes.';
        else if (pol === 'reject' || pol === 'quarantine') v = 'Partly closed. ' + (part ? 'The policy covers only ' + pct + '% of failing mail.' : 'Fakes are sent to junk, not refused.');
        else v = 'The door is open. Nothing here tells inboxes to stop a fake email from ' + esc(d) + '.';
        h += '<p class="verdict">' + v + '</p><ul class="res">';
        h += dm.length > 1 ? row('no', 'DMARC: more than one record', 'Only one is allowed, so inboxes ignore them all.', 0) :
          !dm.length ? row('no', 'DMARC: missing', 'There is no policy, so each inbox decides by itself.', 0) :
          row(pol === 'reject' && !part ? 'ok' : pol === 'none' || !pol ? 'no' : 'mid', 'DMARC: <code>p=' + esc(pol || 'not set') + '</code>', pol === 'none' ? 'Watching only. It doesn’t ask inboxes to stop fakes.' : pol === 'quarantine' ? 'Asks inboxes to treat fakes as suspicious.' : pol === 'reject' ? 'Asks inboxes to refuse fakes.' : 'The policy could not be read.', 0);
        h += sp.length > 1 ? row('no', 'SPF: more than one record', 'Only one is allowed, so SPF fails with an error.', 1) :
          !sp.length ? row('no', 'SPF: missing', 'There is no public list of who may send your mail.', 1) :
          row(/^[-~]all/.test(all || '') ? 'ok' : 'mid', 'SPF: found', all === '+all' || all === 'all' ? 'It lets anyone send. That needs fixing.' : /^[-~]all/.test(all || '') ? 'You publish a list of approved senders. We can’t tell from here if it is complete.' : 'The list has no firm ending. Worth a look.', 1);
        h += dk.length ? row('ok', 'DKIM: signature key found', 'Seen under <code>' + dk.join('</code>, <code>') + '</code>. Other senders may use other names.', 2) :
          row('mid', 'DKIM: not seen from here', 'We looked under the usual Microsoft 365 and Google names only. Yours may use another.', 2);
        out.innerHTML = h + '</ul>';
      }).catch(function () { if (me === run) out.innerHTML = '<p class="verdict">The lookup didn’t go through. Try again, or call 0404 311 791 and we’ll check it with you.</p>'; })
        .then(function () { if (me === run) btn.disabled = false; });
    });
  };

  // APP 1.7: open the box, then four plain questions
  T.box = function (el) {
    var top = $('.swap .top', el), qs = $$('fieldset', el), out = $('[data-out]', el);
    el.addEventListener('change', function () {
      var a = qs.map(function (f) { var c = $('input:checked', f); return c ? c.value : ''; }), n = a.filter(Boolean).length;
      top.style.setProperty('--to', (-30 + n / qs.length * 134) + '%');
      out.textContent = n < qs.length ? (qs.length - n) + ' more to answer.' :
        a.indexOf('no') >= 0 ? 'At least one answer is no, so this tool may fall outside the rule. Write down why, and ask your lawyer to confirm it.' :
        a.indexOf('unsure') >= 0 ? 'Start with the one you’re not sure about. We can find out what the tool does. Your lawyer decides what the law asks.' :
        'Four yeses. This tool belongs on your list, and your privacy policy probably needs to cover it. Take it to your lawyer.';
    });
  };

  // Social: your name on the ad
  T.ad = function (el) {
    var name = $('input', el), hk = $('.hk', el), nm = $('.nm', el), go = $('.go', el), img = $('.ad img', el), kinds = $$('.chips button', el);
    function words(s) { hk.innerHTML = s.split(' ').map(function (w, i) { return '<span style="--i:' + i + '">' + esc(w) + '</span>'; }).join(' '); }
    function pick(b) { kinds.forEach(function (k) { k.setAttribute('aria-pressed', k === b); }); words(b.dataset.hook); go.textContent = b.dataset.go; if (img.getAttribute('src') !== b.dataset.img) img.src = b.dataset.img; }
    kinds.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
    name.addEventListener('input', function () { nm.textContent = name.value.trim().slice(0, 40) || 'Your business'; });
  };

  // Meta and Google: where to start
  T.route = function (el) {
    var out = $('[data-out]', el), bars = $$('.bars i', el), b = $$('.chips button', el);
    function pick(k) { b.forEach(function (o) { o.setAttribute('aria-pressed', o === k); }); out.innerHTML = '<p class="verdict" style="margin-top:0">' + esc(k.dataset.v) + '</p><p class="fine" style="font-size:1.04rem">' + esc(k.dataset.d) + '</p>'; bars[0].style.setProperty('--w', k.dataset.g + '%'); bars[1].style.setProperty('--w', (100 - k.dataset.g) + '%'); }
    b.forEach(function (k) { k.addEventListener('click', function () { pick(k); }); }); pick(b[0]);
  };

  // AI video: jump to a beat in the real film
  T.film = function (el) {
    var v = $('video', el), b = $$('.beats button', el);
    v.addEventListener('timeupdate', function () { var on = 0; b.forEach(function (k, i) { if (v.currentTime >= +k.dataset.t - 0.05) on = i; }); b.forEach(function (k, i) { if (i === on) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); }); });
    b.forEach(function (k) { k.addEventListener('click', function () { if (!v.src) v.src = v.dataset.src; var go = function () { v.currentTime = +k.dataset.t; var p = v.play(); if (p) p.catch(function () {}); }; if (v.readyState > 0) go(); else v.addEventListener('loadedmetadata', go, { once: true }); }); });
    var s = $('[data-sound]', el); if (s) s.addEventListener('click', function () { v.muted = !v.muted; s.setAttribute('aria-pressed', !v.muted); s.textContent = v.muted ? 'Turn the sound on' : 'Turn the sound off'; if (v.paused) v.play(); });
  };

  // AEO: ask what your customers ask
  T.ask = function (el) {
    var trade = $('[name=trade]', el), place = $('[name=place]', el), q = $('[data-q]', el), links = $$('a[data-to]', el);
    function draw() {
      var s = 'Who is a good ' + (trade.value.trim() || 'electrician') + ' in ' + (place.value.trim() || 'Adelaide') + '? Name three and say why.';
      q.textContent = s;
      links.forEach(function (a) { a.href = a.dataset.to + encodeURIComponent(s); });
    }
    [trade, place].forEach(function (i) { i.addEventListener('input', draw); }); draw();
  };

  $$('[data-tool]').forEach(function (el) { var f = T[el.dataset.tool]; if (f) f(el); });

  // The old computer in the hero types a question and answers it
  $$('[data-type]').forEach(function (el) {
    var lines = JSON.parse(el.dataset.type), i = 0, q = $('.tq', el), a = $('.ta', el), stop = false;
    if (still) return;
    function run() {
      if (stop) return; var L = lines[i % lines.length], n = 0; q.textContent = ''; a.classList.remove('on');
      (function tick() { if (n <= L[0].length) { q.textContent = L[0].slice(0, n++); setTimeout(tick, 42); } else setTimeout(function () { a.textContent = L[1]; a.classList.add('on'); i++; setTimeout(run, 4200); }, 500); })();
    }
    setTimeout(run, 1300);
  });
})();
