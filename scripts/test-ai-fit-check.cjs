const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const context = { module: { exports: {} } };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'ai-fit-check.js'), 'utf8'), context);
const { recommend, readBrief, key } = context.module.exports;
const baseline = { goal: 'documents', team: '50-199', process: 'defined', data: 'approved', owner: 'yes', location: 'interstate' };
const now = Date.parse('2026-12-07T06:00:00Z');
function stored(overrides = {}) {
  return { version: 1, createdAt: now, answers: baseline, source: '/ai-automation-consultant-australia.html', ...overrides };
}
const storage = value => ({ getItem: () => JSON.stringify(value) });

test('unknown process and unreviewed data lead to preparation rather than a rollout promise', () => {
  assert.match(recommend({ ...baseline, process: 'unclear' }).title, /Map one workflow/);
  const result = recommend({ ...baseline, data: 'unknown', owner: 'no' });
  assert.match(result.title, /Review tools and data access/);
  assert.ok(result.steps.some(s => /Nominate a business owner/.test(s)));
  assert.ok(result.steps.some(s => /data-use and retention/.test(s)));
});
test('a defined business use case remains subject to scoping and human approval', () => {
  const result = recommend(baseline);
  assert.match(result.title, /Scope one reviewed pilot/);
  assert.match(result.reason, /confirm technical feasibility, access and cost/);
  assert.ok(result.steps.some(s => /IT, security and procurement/.test(s)));
  assert.ok(result.steps.some(s => /remote scoping/.test(s)));
});
test('all 720 valid answer combinations retain measurement and commercial scoping safeguards', () => {
  let checked = 0;
  for (const goal of ['documents','enquiries','reporting','rollout','not-sure'])
  for (const team of ['1-9','10-49','50-199','200+'])
  for (const process of ['defined','unclear'])
  for (const data of ['approved','review','unknown'])
  for (const owner of ['yes','no'])
  for (const location of ['adelaide','sa','interstate']) {
    const result = recommend({goal,team,process,data,owner,location});
    assert.ok(result.steps.some(s => /baseline and a test set/.test(s)));
    assert.ok(result.steps.some(s => /scope, exclusions, price, account ownership/.test(s)));
    assert.match(result.brief, /Planning guide only/);
    if (data !== 'approved') assert.ok(result.steps.some(s => /data-use and retention/.test(s)));
    if (owner === 'no') assert.ok(result.steps.some(s => /Nominate a business owner/.test(s)));
    checked++;
  }
  assert.equal(checked,720);
});
test('invalid or incomplete answers cannot become an enquiry brief', () => {
  assert.equal(recommend(null), null);
  assert.equal(recommend({}), null);
  for (const value of ['<img src=x onerror=alert(1)>','constructor','__proto__',42]) {
    assert.equal(recommend({...baseline,goal:value}),null);
  }
});
test('brief handoff accepts a recent, valid result and rebuilds the summary from preset choices', () => {
  const result = readBrief(storage(stored({ brief: '<script>untrusted stored summary</script>' })), now);
  assert.equal(result.source, '/ai-automation-consultant-australia.html');
  assert.match(result.result.brief, /Interstate or multiple states/);
  assert.doesNotMatch(result.result.brief, /<script>|untrusted/);
});
test('expired, future, malformed and foreign-source data is not attached to an enquiry', () => {
  for (const value of [null,stored({version:2}),stored({createdAt:now-86400001}),stored({createdAt:now+1}),stored({source:'https://example.com/'}),stored({answers:{...baseline,team:'malicious'}})]) {
    assert.equal(readBrief(storage(value),now),null);
  }
  assert.equal(readBrief({getItem:()=>'{broken'},now),null);
  assert.equal(readBrief({getItem:()=>{throw new Error('Storage blocked');}},now),null);
  assert.equal(typeof key,'string');
});
