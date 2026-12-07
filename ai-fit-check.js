(function () {
  'use strict';
  var KEY = 'essetech_ai_project_brief_v1';
  var DAY = 24 * 60 * 60 * 1000;
  var choices = {
    goal: { documents: 'Quotes, tenders or document drafting', enquiries: 'Customer enquiries or follow-up', reporting: 'Reports or repeated data entry', rollout: 'Team rollout of Copilot or Claude', 'not-sure': 'Help choosing a workflow' },
    team: { '1-9': '1–9 people', '10-49': '10–49 people', '50-199': '50–199 people', '200+': '200+ people' },
    process: { defined: 'Steps and examples are available', unclear: 'Process needs mapping' },
    data: { approved: 'Tools and permissions reviewed by their IT team', review: 'Known data; review still needed', unknown: 'Data and permissions still to be identified' },
    owner: { yes: 'Pilot owner and reviewer identified', no: 'Owner and reviewer still to be agreed' },
    location: { adelaide: 'Adelaide metro', sa: 'Elsewhere in South Australia', interstate: 'Interstate or multiple states' }
  };
  function valid(answers) {
    return answers && Object.keys(choices).every(function (key) {
      return typeof answers[key] === 'string' && Object.prototype.hasOwnProperty.call(choices[key], answers[key]);
    });
  }
  function recommend(a) {
    if (!valid(a)) return null;
    var title, reason;
    if (a.goal === 'not-sure' || a.process === 'unclear') {
      title = 'Map one workflow before choosing the build';
      reason = 'Agree what happens today, where the information comes from and who approves the result. That gives us something concrete to scope.';
    } else if (a.data !== 'approved') {
      title = 'Review tools and data access before a pilot';
      reason = 'The workflow is clear enough to discuss. The next decision is which business tools and information the pilot may use.';
    } else if (a.owner === 'no') {
      title = 'Agree an owner and reviewer for the pilot';
      reason = 'A person needs to own the workflow, approve access and check whether the output is useful before the team relies on it.';
    } else if (a.goal === 'rollout') {
      title = 'Scope a controlled team rollout';
      reason = 'Start with an agreed group, approved tasks and practical training. Expand after reviewing access, output quality and staff feedback.';
    } else {
      title = 'Scope one reviewed pilot';
      reason = 'You have described the basics needed for a scoping conversation. We still need to confirm technical feasibility, access and cost.';
    }
    var steps = [];
    if (a.goal === 'not-sure' || a.process === 'unclear') steps.push('Choose one repeated task and map its inputs, steps, handoffs and approval points.');
    if (a.data !== 'approved') steps.push('Have the responsible IT person review permissions and the selected provider’s plan, data-use and retention terms.');
    if (a.owner === 'no') steps.push('Nominate a business owner and a person who can review the output against the source.');
    steps.push('Agree a baseline and a test set. Measure time, rework and output quality before deciding whether to extend the pilot.');
    steps.push(a.location === 'adelaide' ? 'Choose an onsite or remote scoping conversation in Adelaide.' : 'Plan remote scoping and training, with appointment times confirmed for your locations.');
    if (a.team === '50-199' || a.team === '200+') steps.push('Include your IT, security and procurement contacts in scoping; start with a defined group rather than the whole organisation.');
    steps.push('Confirm the scope, exclusions, price, account ownership and ongoing care before work begins.');
    var brief = ['AI project planning brief', 'Workflow: ' + choices.goal[a.goal], 'Business size: ' + choices.team[a.team], 'Process: ' + choices.process[a.process], 'Data access: ' + choices.data[a.data], 'Owner: ' + choices.owner[a.owner], 'Location: ' + choices.location[a.location], 'Suggested starting point: ' + title, '', 'Planning guide only; feasibility, security and costs require scoping.'].join('\n');
    return { title: title, reason: reason, steps: steps, brief: brief };
  }
  function readBrief(storage, now) {
    try {
      var value = JSON.parse(storage.getItem(KEY));
      if (!value || value.version !== 1 || !Number.isFinite(value.createdAt) || value.createdAt > now || now - value.createdAt > DAY || !valid(value.answers)) return null;
      if (['/ai-consultant-adelaide.html', '/ai-automation-consultant-australia.html'].indexOf(value.source) === -1) return null;
      return { result: recommend(value.answers), source: value.source };
    } catch (_) { return null; }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { recommend: recommend, readBrief: readBrief, key: KEY };
  if (typeof document === 'undefined') return;
  function init() {
    var form = document.getElementById('aiFitCheck');
    if (form) {
      var answers;
      var submit = form.querySelector('button[type="submit"]');
      submit.hidden = false;
      form.addEventListener('change', function () { answers = null; document.getElementById('aiFitResult').hidden = true; });
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;
        answers = {};
        Object.keys(choices).forEach(function (key) { answers[key] = form.elements[key].value; });
        var result = recommend(answers);
        if (!result) return;
        document.getElementById('aiFitRecommendation').textContent = result.title;
        document.getElementById('aiFitReason').textContent = result.reason;
        document.getElementById('aiFitBrief').textContent = result.brief;
        document.getElementById('aiFitStorageError').textContent = '';
        var steps = document.getElementById('aiFitSteps');
        steps.textContent = '';
        result.steps.forEach(function (step) { var li = document.createElement('li'); li.textContent = step; steps.appendChild(li); });
        var panel = document.getElementById('aiFitResult');
        panel.hidden = false;
        panel.focus();
      });
      document.getElementById('aiFitEnquire').addEventListener('click', function (event) {
        if (!valid(answers)) { event.preventDefault(); return; }
        try {
          sessionStorage.setItem(KEY, JSON.stringify({ version: 1, createdAt: Date.now(), answers: answers, source: location.pathname }));
        } catch (_) {
          event.preventDefault();
          document.getElementById('aiFitStorageError').textContent = 'Your browser could not carry the brief. Copy it from “View your project brief”, then choose “Enquire without the brief” and paste it into your message.';
        }
      });
    }
    var contact = document.getElementById('contactForm');
    if (!contact || new URLSearchParams(location.search).get('topic') !== 'assessment') return;
    var saved;
    try { saved = readBrief(sessionStorage, Date.now()); } catch (_) { return; }
    if (!saved) return;
    function hidden(name, value) { var input = document.createElement('input'); input.type = 'hidden'; input.name = name; input.value = value; contact.appendChild(input); return input; }
    var fields = [hidden('ai_project_brief', saved.result.brief), hidden('ai_fit_check_page', saved.source), hidden('enquiry_topic', 'AI project fit check')];
    var card = document.createElement('div'); card.className = 'ai-brief';
    var details = document.createElement('details');
    var summary = document.createElement('summary'); summary.textContent = 'Your AI project brief is included — review or remove it';
    var pre = document.createElement('pre'); pre.textContent = saved.result.brief;
    details.appendChild(summary); details.appendChild(pre); card.appendChild(details);
    var remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remove brief';
    remove.addEventListener('click', function () {
      fields.forEach(function (field) { field.remove(); });
      try { sessionStorage.removeItem(KEY); } catch (_) {}
      details.remove(); remove.remove();
      var notice = document.createElement('p'); notice.setAttribute('role', 'status'); notice.textContent = 'Project brief removed. You can write your own message below.'; card.appendChild(notice);
    });
    card.appendChild(remove); contact.insertBefore(card, contact.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
