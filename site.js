// Vercel Web Analytics for this static site. No cookies and no personal data.
// Linked from the <head> of every public page.
(function () {
  window.va = window.va || function () {
    (window.vaq = window.vaq || []).push(arguments);
  };

  var script = document.createElement('script');
  script.defer = true;
  script.src = '/_vercel/insights/script.js';
  document.head.appendChild(script);

  // The free Hobby plan has no custom events, so clicks on phone and email links
  // are counted as page views. They appear under Pages as /clicks/phone and /clicks/email.
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href^="tel:"], a[href^="mailto:"]');
    if (!link) return;
    var path = link.protocol === 'tel:' ? '/clicks/phone' : '/clicks/email';
    window.va('pageview', { route: path, path: path });
  });
})();

// Enquiry context uses the current session only. No email or phone enters analytics.
(function () {
  function init() {
    var source = { landing: location.pathname, referrer: '' };
    try {
      if (document.referrer) {
        var host = new URL(document.referrer).hostname;
        if (host.replace(/^www\./, '') !== location.hostname.replace(/^www\./, '')) source.referrer = host;
      }
      var saved = sessionStorage.getItem('essetech_enquiry_source');
      if (saved) source = JSON.parse(saved);
      else sessionStorage.setItem('essetech_enquiry_source', JSON.stringify(source));
    } catch (_) {}
    var params = new URLSearchParams(location.search);
    document.querySelectorAll('form[action*="/api/enquiry"]').forEach(function (form) {
      var context = { landing_page: source.landing, referring_site: source.referrer, enquiry_page: location.pathname };
      Object.keys(context).forEach(function (name) {
        var input = document.createElement('input');
        input.type = 'hidden'; input.name = name; input.value = context[name] || '';
        form.appendChild(input);
      });
      var service = form.querySelector('[name="service"]');
      if (service && ['ai', 'support', 'managed', 'web', 'other', 'security', 'cloud', 'automation', 'fractional'].indexOf(params.get('service')) !== -1) service.value = params.get('service');
      if (params.get('topic') === 'transition') {
        var transitionMessage = form.querySelector('[name="message"]');
        if (transitionMessage) transitionMessage.placeholder = 'Tell us your staff and site count, core systems, current renewal or notice dates and what needs to improve. Please do not include passwords or confidential records.';
        var transitionTopic = document.createElement('input'); transitionTopic.type = 'hidden'; transitionTopic.name = 'enquiry_topic'; transitionTopic.value = 'IT-provider transition'; form.appendChild(transitionTopic);
      }
      if (params.get('topic') === 'remote') {
        var remoteMessage = form.querySelector('[name="message"]');
        if (remoteMessage) remoteMessage.placeholder = 'Tell us your locations, team size, current IT systems and what you need help with. For AI, describe the workflow you want to improve.';
        var remoteTopic = document.createElement('input'); remoteTopic.type = 'hidden'; remoteTopic.name = 'enquiry_topic'; remoteTopic.value = 'Australia-wide remote IT and AI'; form.appendChild(remoteTopic);
      }
      if (params.get('topic') === 'construction') {
        var message = form.querySelector('[name="message"]');
        if (message) message.placeholder = 'What does your business build? Tell us about the tender, RFI or variation admin you want help with, the systems you use and your timeframe.';
        var topic = document.createElement('input'); topic.type = 'hidden'; topic.name = 'enquiry_topic'; topic.value = 'Construction workflow automation'; form.appendChild(topic);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

// Shared page motion (motion.css, motion.js). The homepage has its own.
(function () {
  if (document.getElementById('hero') || !(document.querySelector('.reveal, .hero-mesh') || /^\/blog(\/|$)/.test(location.pathname))) return;
  if (document.querySelector('.lp-hero')) return; // the industry pages have their own motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '/motion.css?v=2';
  css.onload = function () {
    var js = document.createElement('script');
    js.src = '/motion.js?v=2';
    document.head.appendChild(js);
  };
  document.head.appendChild(css);
})();
