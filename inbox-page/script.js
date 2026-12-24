(function () {
  var mails = [
    { k: 'filed', from: 'Newsletters (9)', sub: 'LAST CHANCE: 20% off laser levels', body: 'Plus eight more just like it.', out: 'Nine promos, out of your way', li: ['Moved to a reading folder', 'Nothing deleted'] },
    { k: 'ready', from: 'Head contractor', sub: 'Invitation to tender: school library', body: '7 attachments. Please confirm if you will be pricing this one.', out: 'Tender on one page', li: ['All 7 documents summarised', 'Closes Thursday 2 pm, in your calendar', '3 clauses to check before you price'] },
    { k: 'stop', from: 'Timber supplier', sub: 'Invoice attached: framing timber', body: 'Payment due in 7 days. Thanks for your business.', out: '$1,240 over the quote', li: ['Quote and invoice side by side', 'Question to the supplier drafted'] },
    { k: 'ready', from: 'Plasterer', sub: 'crook today mate', body: 'cant make it tomorrow either, sorry. what other day works', out: 'Plasterer moved to Thursday', li: ['Next free day on the job calendar', 'Text back drafted'] },
    { k: 'stop', from: '“Your concreter”', sub: 'URGENT: our bank details have changed', body: 'Please pay today’s invoice to the new account below.', out: 'Looks like a scam. Don’t pay.', li: ['Sender’s address is one letter off', 'Payment held', 'Ring the number you already have'] },
    { k: 'ready', from: 'Client, Unley job', sub: 'While you’re there…', body: 'Could we add a second basin in the ensuite? Shouldn’t be hard?', out: 'Variation for the second basin', li: ['Scope written up', 'Price left blank for you to set'] },
    { k: 'ready', from: 'New enquiry', sub: 'Do you do office fit-outs?', body: 'We’re moving in March and need someone to come and have a look.', out: 'Reply to the new enquiry', li: ['Written in your tone', 'Two site visit times offered'] }
  ];
  // Where each email lands in the messy pile: x, y, rotation
  var pile = [[-9, 18, -6], [12, 13, 5], [-13, 8, 4], [13, 3, -7], [-10, -2, -4], [11, -7, 5], [-8, -11, -4]];
  var slot = { ready: 0, filed: 1, stop: 2 };
  var root = document.documentElement, host = document.getElementById('slips'), board = document.querySelector('.board');
  var num = document.getElementById('num'), label = document.getElementById('numlabel'), tally = document.querySelector('.tally');
  var arts = [].slice.call(document.querySelectorAll('.steps article'));
  root.classList.add('js');
  var used = {};
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  var slips = mails.map(function (m, i) {
    var n = used[m.k] = (used[m.k] || 0) + 1, s = el('div', 'slip up k-' + m.k), f = el('div', 'flip');
    var a = el('div', 'face mail'), b = el('div', 'face card'), ul = el('ul');
    a.append(el('i', '', m.from), el('b', '', m.sub), el('p', '', m.body));
    m.li.forEach(function (t) { ul.append(el('li', '', t)); });
    b.append(el('b', '', m.out), ul); f.append(a, b); s.append(f);
    var v = { '--i': i, '--z': 7 - i, '--n': n, '--x': pile[i][0] + 'cqw', '--y': pile[i][1] + 'cqh', '--r': pile[i][2] + 'deg', '--s': slot[m.k] - 1, '--sr': (n % 2 ? -1.5 : 1.5) + 'deg' };
    for (var p in v) s.style.setProperty(p, v[p]);
    host.append(s);
    return s;
  });

  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  slips.slice().reverse().forEach(function (s, i) { setTimeout(function () { s.classList.remove('up'); }, calm ? 0 : 150 + i * 110); });

  var step = -1, timer;
  function count(v) {
    if (num.textContent === String(v)) return;
    num.textContent = v;
    label.innerHTML = (v === 1 ? 'email' : 'emails') + '<br>to sort';
    tally.classList.remove('hit'); void tally.offsetWidth; tally.classList.add('hit');
  }
  function go(k) {
    if (k === step) return;
    step = k; clearTimeout(timer);
    slips.forEach(function (s, i) {
      var now = i === k - 1, past = i < k - 1;
      s.classList.toggle('now', now);
      s.classList.toggle('filed', past);
      s.classList.toggle('sent', k === 8 && mails[i].k === 'ready');
      if (!now) s.classList.toggle('turn', past);
    });
    board.classList.toggle('done', k === 8);
    if (k > 0 && k < 8) {
      var s = slips[k - 1];
      if (s.classList.contains('turn')) count(7 - k);
      else { count(8 - k); timer = setTimeout(function () { s.classList.add('turn'); count(7 - k); }, calm ? 0 : 1000); }
    } else count(k === 8 ? 0 : 7);
  }
  var queued = false;
  function read() {
    queued = false;
    var line = innerHeight * (innerWidth <= 860 ? 0.84 : 0.62), k = 0;
    arts.forEach(function (a, i) { if (a.firstElementChild.getBoundingClientRect().top < line) k = i + 1; });
    go(k);
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(read); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  read();

  var form = document.getElementById('form'), after = document.getElementById('after');
  var button = form.querySelector('button'), sending = false;
  form.noValidate = true;
  function fail(text) { after.textContent = text; }
  form.addEventListener('input', function (e) { if (e.target.value) e.target.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var bad = ['name', 'business', 'email'].map(function (n) { return form.elements[n]; }).filter(function (f) {
      var miss = !f.value.trim() || !f.checkValidity();
      if (miss) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
      return miss;
    });
    if (bad.length) { fail(bad[0].name === 'email' && bad[0].value.trim() ? 'That email address doesn’t look right. Check it and try again.' : 'Add your name, business and email so we can reply.'); bad[0].focus(); return; }
    var d = new FormData(form), data = {};
    d.forEach(function (v, k) { data[k] = data[k] ? data[k] + ', ' + v : v; });
    sending = button.disabled = true; button.textContent = 'Sending…';
    fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (b) { if (!r.ok || !b.ok) throw 0; }); })
      .then(function () { location.href = '/thanks.html'; })
      .catch(function () {
        sending = button.disabled = false; button.textContent = 'Send it to Jonathon';
        fail('That didn’t send. Try again, or ring 0404 311 791.');
      });
  });
})();
