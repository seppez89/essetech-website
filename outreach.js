(function () {
  'use strict';
  var rail = document.querySelector('[data-rail]');
  if (rail) {
    var buttons = Array.prototype.slice.call(rail.querySelectorAll('[data-listing]'));
    var detail = rail.querySelector('.rail-detail');
    var title = detail.querySelector('[data-title]');
    var blurb = detail.querySelector('[data-blurb]');
    var price = detail.querySelector('[data-price]');
    var beds = detail.querySelector('[data-beds]');
    var inspect = detail.querySelector('[data-inspect]');
    var suburb = detail.querySelector('[data-suburb]');
    function show(btn) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      title.textContent = btn.dataset.title;
      blurb.textContent = btn.dataset.blurb;
      price.textContent = btn.dataset.price;
      beds.textContent = btn.dataset.beds;
      inspect.textContent = btn.dataset.inspect;
      suburb.textContent = btn.dataset.suburb;
    }
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { show(btn); });
    });
    rail.addEventListener('keydown', function (e) {
      var i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var next = buttons[(i + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length];
        next.focus();
        show(next);
      }
    });
  }

  var phone = document.querySelector('[data-phone]');
  if (phone) {
    var tabs = Array.prototype.slice.call(phone.querySelectorAll('[data-pane]'));
    var panes = Array.prototype.slice.call(phone.querySelectorAll('[data-panel]'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-pressed', t === tab ? 'true' : 'false'); });
        panes.forEach(function (p) { p.hidden = p.dataset.panel !== tab.dataset.pane; });
      });
    });
  }
})();
