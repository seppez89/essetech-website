// The free tools. Everything runs in the browser: nothing typed here is sent or stored.
const root = document.querySelector('[data-tool]');
const q = (s, r = root) => r.querySelector(s), qa = (s, r = root) => [...r.querySelectorAll(s)];
const v = n => q(`[name=${n}]`).value.trim(), num = n => Math.max(0, parseFloat(v(n)) || 0);
const money = (n, d = 0) => (n < 0 ? '-' : '') + 'A$' + Math.abs(n).toLocaleString('en-AU', { minimumFractionDigits: d, maximumFractionDigits: d });
const put = (k, t) => { const el = q(`[data-o=${k}]`); if (el && el.textContent !== t) el.textContent = t; };
const day = d => d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
const date = n => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v(n)); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const work = (d, n) => { let x = new Date(d), left = Math.abs(n); while (left) { x = plus(x, Math.sign(n)); if (x.getDay() % 6) left--; } return x; };
const say = t => { const s = q('.said'); if (s) { s.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => s.textContent = '', 4000); } };
const copy = async t => { try { await navigator.clipboard.writeText(t); say('Copied.'); } catch { say('Your browser blocked the copy. Select the text and copy it by hand.'); } };
const save = (name, text, type = 'text/plain') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say(`Saved ${name}.`); };
const tabs = (fn, start = 0) => { const b = qa('.tabs button'); const set = i => { b.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); fn(i); }; b.forEach((x, i) => x.addEventListener('click', () => set(i))); set(start); return set; };

const tools = {
  robots(run, first) {
    const groups = [['search', ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot'], 'AI search answers'], ['user', ['ChatGPT-User', 'Claude-User', 'Perplexity-User'], 'Opening a page a person asked for'], ['train', ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'], 'Training']];
    const raw = v('hide').split('\n').map(x => x.trim()).filter(Boolean), hide = raw.map(x => x.startsWith('/') ? x : '/' + x).filter(x => x !== '/'), map = v('map'), off = hide.map(x => `Disallow: ${x}\n`).join('');
    const text = [`# Everyone else, including Google and Bing\nUser-agent: *\n${off || 'Disallow:\n'}`, ...groups.map(([k, names, label]) => { const yes = v(k) === 'yes'; return `# ${label}: ${yes ? 'allowed' : 'not allowed'}\n${names.map(n => `User-agent: ${n}\n`).join('')}${yes ? off || 'Disallow:\n' : 'Disallow: /\n'}`; }), ...(/^https?:\/\/\S+$/.test(map) ? [`Sitemap: ${map}\n`] : [])].join('\n');
    put('text', text);
    put('warn', raw.length !== hide.length ? 'We left out a line that was only “/”. It would hide your whole website from Google.' : v('search') === 'no' ? 'With this set to no, ChatGPT, Claude and Perplexity may stop showing your site in their answers.' : map.includes('example.com') ? 'Change the sitemap address to your own.' : map && !/^https?:\/\/\S+$/.test(map) ? 'The sitemap address needs to start with https://. We left it out.' : '');
    if (first) { q('[data-copy]').addEventListener('click', () => copy(q('[data-o=text]').textContent)); q('[data-save]').addEventListener('click', () => save('robots.txt', q('[data-o=text]').textContent)); }
  },
  odds() {
    const cost = num('fee') + num('raw'), g10 = num('ten') - cost, g9 = num('nine') - cost, g8 = num('eight') - cost, a = num('p10') / 100, b = num('p9') / 100, over = a + b > 1.0001, avg = a * g10 + b * g9 + (1 - a - b) * g8;
    const sign = n => (n > 0 ? '+' : '') + money(n);
    put('g10', sign(g10)); put('g9', sign(g9)); put('g8', sign(g8));
    put('need', g9 >= 0 ? 'None. A 9 already covers it' : g10 <= 0 ? 'Even a 10 loses money' : `${(-g9 / (g10 - g9) * 100).toFixed(1)}%`);
    put('avg', over ? 'Check your odds' : sign(avg));
    put('why', over ? 'The two chances add up to more than 100%.' : g10 <= 0 ? 'Sell it raw. Even a 10 doesn’t cover the costs.' : avg <= 0 ? 'Keep it raw. On average you’d end up behind.' : g9 < 0 ? `Ahead on average, but a 9 loses you ${money(-g9)}. Send it only if you’re sure.` : 'Worth sending. Even a 9 leaves you ahead.');
  },
  grading(run) {
    const usd = v('cur') === 'USD', rate = usd ? num('rate') : 1, cut = 1 - Math.min(num('sell'), 99) / 100, costs = num('fee') + num('post'), raw = num('raw') * cut;
    q('.ratebox').hidden = !usd;
    const net = p => p * rate * cut - costs - raw, hi = net(num('hi')), hasLo = v('lo') !== '', lo = net(num('lo'));
    put('hi', money(hi)); put('lo', hasLo ? money(lo) : 'Not filled in'); put('costs', money(costs)); put('raw', money(raw)); put('even', money((raw + costs) / cut));
    put('verdict', hi <= 0 ? 'Sell it raw' : !hasLo ? 'Ahead, if it gets the grade' : lo >= 0 ? 'Worth sending' : 'Only if it gets the grade');
    put('why', hi <= 0 ? 'Even at the grade you hope for, selling it as it is leaves you better off or level.' : !hasLo ? 'Add the price one grade lower to see what happens if the grader is harsher than you.' : lo >= 0 ? 'You still come out level or ahead if it lands one grade lower.' : `One grade lower costs you ${money(-lo)} compared with selling it raw.`);
    const [l, r, t, b] = ['l', 'r', 't', 'b'].map(num), back = v('side') === 'back', cap = back ? 75 : 55, ratio = (a, c) => a + c ? Math.max(a, c) / (a + c) * 100 : 0;
    const x = ratio(l, r), y = ratio(t, b), show = n => n ? `${n.toFixed(1)} / ${(100 - n).toFixed(1)}` : 'Add both borders';
    put('lr', show(x)); put('tb', show(y)); put('centre', !(l && r && t && b) ? 'Measure all four borders' : Math.max(x, y) <= cap + 1e-9 ? 'Inside the PSA 10 limit' : 'Outside the PSA 10 limit');
    put('cap', `PSA publishes about ${cap}/${100 - cap} for the ${back ? 'back' : 'front'} of a PSA 10.`);
  },
  roi() {
    const each = num('hand') - num('check'), hours = num('tasks') * each / 60 * 52 / 12, value = hours * num('rate'), net = value - num('cost'), setup = num('setup');
    put('net', money(net)); put('hours', `${hours.toFixed(1)} hours`); put('value', money(value)); put('cost', money(num('cost'))); put('year', money(net * 12 - setup));
    put('pay', net <= 0 ? 'Never, at these numbers' : !setup ? 'No setup cost' : setup / net < 1 ? 'Inside the first month' : `${(setup / net).toFixed(1)} months`);
    put('why', each <= 0 ? 'Checking takes as long as doing it by hand, so there is nothing to save.' : net <= 0 ? 'The time saved is worth less than the tool costs.' : 'Time saved, after the time you spend checking the work, less what the AI costs.');
  },
  llms(run, first) {
    const name = v('name'), sum = v('summary').replace(/\s+/g, ' '), more = v('more'), bad = [], out = []; let open = false;
    v('pages').split('\n').map(s => s.trim()).filter(Boolean).forEach(line => {
      if (line.startsWith('#')) { out.push('', `## ${line.replace(/^#+\s*/, '')}`, ''); open = true; return; }
      const [t, u, ...note] = line.split('|').map(s => s.trim()); let ok = false; try { ok = /^https?:$/.test(new URL(u).protocol); } catch {}
      if (!t || !ok) return bad.push(line); if (!open) { out.push('', '## Main pages', ''); open = true; } out.push(`- [${t}](${u})${note.join(' ') ? ': ' + note.join(' ') : ''}`);
    });
    const text = [`# ${name || 'Your business name'}`, ...(sum ? ['', `> ${sum}`] : []), ...(more ? ['', more] : []), ...out].join('\n') + '\n';
    put('text', text); put('warn', bad.length ? `Left out ${bad.length} line${bad.length > 1 ? 's' : ''} without a full web address: ${bad.slice(0, 2).join('; ')}` : '');
    if (first) { q('[data-copy]').onclick = () => copy(q('[data-o=text]').textContent); q('[data-save]').onclick = () => save('llms.txt', q('[data-o=text]').textContent); }
  },
  audit(run, first) {
    const all = qa('.checks input'), left = all.filter(c => !c.checked), text = c => c.parentElement.querySelector('b').textContent;
    put('score', `${all.length - left.length} of ${all.length}`); const next = left.find(c => c.dataset.p === '1') || left[0];
    put('next', next ? text(next) : 'Nothing left on this list. Ask three AI tools about your business again in a month.'); put('nexthead', next ? 'Fix this next' : 'All done');
    if (first) { q('[data-copy]').onclick = () => { const l = all.filter(c => !c.checked); copy(`AEO audit, ${day(new Date())}: ${all.length - l.length} of ${all.length} done.\n` + (l.length ? '\nStill to do:\n' + l.map(c => '- ' + text(c)).join('\n') : '')); }; q('[data-reset]').onclick = () => { all.forEach(c => c.checked = false); run(); }; }
  },
  register(run, first) {
    if (!first) return; const cols = qa('[data-col]').map(e => [e.name, e.dataset.col]), rows = [], safe = s => `"${(/^[=+\-@\t\r]/.test(s) ? "'" : '') + s.replace(/"/g, '""')}"`;
    const draw = () => { const tb = q('tbody'); tb.replaceChildren(...rows.map((r, i) => { const tr = document.createElement('tr'); r.forEach(c => tr.insertCell().textContent = c || '-'); const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Remove'; b.style.textDecoration = 'underline'; b.setAttribute('aria-label', `Remove ${r[0]}`); b.onclick = () => { rows.splice(i, 1); draw(); }; tr.insertCell().append(b); return tr; })); q('.rows').hidden = !rows.length; put('count', rows.length === 1 ? '1 system listed' : `${rows.length} systems listed`); };
    q('form').addEventListener('submit', e => { e.preventDefault(); rows.push(cols.map(([n]) => v(n))); e.target.reset(); q(`[name=${cols[0][0]}]`).focus(); draw(); say('Added. Fill in the next one.'); });
    q('[data-save]').onclick = () => save('ai-system-register.csv', '\ufeff' + [cols.map(c => safe(c[1])), ...rows.map(r => r.map(safe))].map(r => r.join(',')).join('\r\n') + '\r\n', 'text/csv'); draw();
  },
};
// The two email writers share their wiring: tabs pick the email, fields fill the gaps.
const word = (n, gap) => v(n) || `[${gap}]`, long = d => d ? d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) : '[date]';
const writer = (setup, emails) => { let at = 0; const draw = () => { const [subject, body] = emails()[at]; put('subject', subject); put('body', `Hi ${word('client', 'first name')},\n\n${body}\n\n${word('you', 'your name')}\n${word('biz', 'business name')}`); };
  return (run, first) => { if (first) { const set = tabs(i => { at = i; draw(); }); q('[data-copy]').onclick = () => copy(q('[data-o=body]').textContent); q('[data-subject]').onclick = () => copy(q('[data-o=subject]').textContent); setup(set); } draw(); }; };

const late = () => { const d = date('due'); return d ? Math.round((today() - d) / 864e5) : null; };
tools.invoice = writer(set => {
  const pick = () => { const n = late(); set(n === null || n <= 7 ? 0 : n <= 14 ? 1 : 2); }; q('[name=due]').value = iso(plus(today(), -10)); q('[name=due]').addEventListener('input', pick); pick();
}, () => {
  const n = late(), d = long(date('due')), days = n > 0 ? `${n} day${n === 1 ? '' : 's'}` : '[number of] days', no = word('no', 'number'), amt = v('amount') ? '$' + num('amount').toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '$[amount]', ph = word('phone', 'your phone number');
  put('late', n === null ? 'Add the due date.' : n <= 0 ? 'Not overdue yet. Hold off.' : `${days} overdue. ${n <= 7 ? 'Send the first reminder.' : n <= 14 ? 'Send the second, if the first went out a week ago.' : n <= 21 ? 'Send the third, if two have already gone.' : 'If all three have gone, pick up the phone.'}`);
  return [[`Invoice ${no} from ${word('biz', 'business name')}`, `Just a quick reminder that invoice ${no} for ${amt} was due on ${d}. Payment details are on the invoice, and I have attached another copy in case it went astray.\n\nIf it has already been paid, thanks very much and please ignore this.`],
    [`Invoice ${no}, second reminder`, `Following up on invoice ${no} for ${amt}, due ${d}. I have not seen payment come through yet.\n\nIf there is a problem with the invoice or the timing, give me a call on ${ph} and we can work it out. Otherwise, the payment details are on the invoice.\n\nIf it is already on its way, thank you.`],
    [`Invoice ${no}, now ${days} overdue`, `Invoice ${no} for ${amt} is now ${days} past its due date of ${d}, and I have sent two reminders.\n\nCould you let me know when we can expect payment? A reply with a date is all I need. If something is holding it up, please call me on ${ph} so we can sort it out.`]];
});
tools.quote = writer(() => { q('[name=sent]').value = iso(work(today(), -2)); q('[name=until]').value = iso(plus(today(), 28)); }, () => {
  const sent = date('sent'), until = date('until'), no = word('no', 'number'), job = word('job', 'the job'), biz = word('biz', 'business name'), s1 = sent && work(sent, 2), s2 = s1 && work(s1, 5), s3 = until && work(until, -5), s4 = until && work(until, 2);
  [s1, s2, s3, s4].forEach((d, i) => put('d' + (i + 1), d ? day(d) : 'Add the date')); put('note', s2 && s3 && s3 <= s2 ? 'This quote runs out quickly. Skip email 2 and go straight to email 3.' : 'Weekdays only. Public holidays are not taken out.');
  return [[`Your quote from ${biz}`, `Just checking the quote for ${job} came through OK. If you have any questions, I am happy to go through it over the phone or on site.`],
    [`Quote ${no}, any questions?`, `Following up on the quote for ${job}. If anything in it is unclear, or you would like to adjust the scope, let me know and I can rework it.\n\nEasiest way to reach me is ${word('phone', 'your phone number')}.`],
    [`Quote ${no} is valid until ${long(until)}`, `A quick heads up that the quote for ${job} is valid until ${long(until)}. If you would like to go ahead, or need more time to decide, just let me know.`],
    [`Quote ${no}`, `The quote for ${job} has now expired, so I will close it off on our side. If the job comes back up, get in touch any time and I will put together an updated price.\n\nThanks for considering ${biz}.`]];
});

if (root) { const tool = tools[root.dataset.tool], run = () => tool(run, false); tool(run, true); root.addEventListener('input', run); root.addEventListener('change', run); }
