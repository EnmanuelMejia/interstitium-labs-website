/* CP-2 footer lead capture (Conversion Explosion Program, 2026-10-26).
 * Binds every .il-lead-footer-form on the page: POSTs to the flagship
 * /api/lead endpoint with source "footer" (absolute URL so the same
 * asset works from interstitiumlabs.dev, enmanueldmejia.com and
 * plazadelaluna.com footer placements). Mirrors the CP-1/CP-3 inline
 * handlers: consent gate, honeypot pass-through, 201/200 confirmation
 * swap, 429/400 inline errors. No third-party calls; tracking untouched.
 * W-11 (2026-10-28): a form may carry data-il-source to attribute the
 * capture to its own surface (satellites: "portfolio-footer" /
 * "plaza-footer", both in the worker's LEAD_SOURCES enum); absent the
 * attribute the source stays "footer" — flagship behavior unchanged. */
(function () {
  var LEAD_URL = 'https://interstitiumlabs.dev/api/lead';
  function bind(form) {
    if (form.getAttribute('data-il-bound')) return;
    form.setAttribute('data-il-bound', '1');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var emailEl = form.querySelector('.il-lead-email');
      var consentEl = form.querySelector('.il-lead-consent');
      var hpEl = form.querySelector('.il-lead-hp');
      var msgEl = form.querySelector('.il-lead-msg');
      var btn = form.querySelector('.il-lead-btn');
      var doneEl = form.parentNode ? form.parentNode.querySelector('.il-lead-done') : null;
      function fail(text) { if (msgEl) { msgEl.textContent = text; msgEl.hidden = false; } if (btn) btn.disabled = false; }
      if (msgEl) msgEl.hidden = true;
      var email = emailEl ? (emailEl.value || '').trim() : '';
      if (!email || email.indexOf('@') === -1) { fail('That email doesn\u2019t look right \u2014 check it and try again.'); return; }
      if (consentEl && !consentEl.checked) { fail('Tick the box so we can email your verdict and gap map \u2014 the send only happens with your consent.'); return; }
      if (btn) btn.disabled = true;
      var itEl = form.querySelector('.il-lead-interest');
      var payload = { email: email, source: form.getAttribute('data-il-source') || 'footer', consent: true, honeypot: hpEl ? hpEl.value : '', interest_tag: itEl && itEl.value ? itEl.value : 'other', referrer: location.href };
      try {
        var qs = new URLSearchParams(location.search);
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { var v = qs.get(k); if (v) payload[k] = v; });
      } catch (e) {}
      fetch(LEAD_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (res.status === 201 || res.status === 200) { form.hidden = true; if (doneEl) doneEl.hidden = false; return; }
        if (res.status === 429) { fail('Too many sends right now \u2014 wait a minute and try again.'); return; }
        if (res.status === 400) { fail('That email doesn\u2019t look right \u2014 check it and try again.'); return; }
        fail('Something interrupted the send \u2014 try again in a moment.');
      }).catch(function () { fail('Something interrupted the send \u2014 check your connection and try again.'); });
    });
  }
  function init() {
    var forms = document.querySelectorAll('.il-lead-footer-form');
    for (var i = 0; i < forms.length; i++) bind(forms[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* 3D Spatial Sound (owner order 2026-11-02: on by default, all websites).
 * This footer script runs on the flagship, the cert bootcamps pages and
 * the portfolio, so the spatial layer bootstraps estate-wide from here.
 * Absolute flagship URL on purpose: the same stage serves every surface. */
(function () {
  if (window.__ilSpatial || window.__ilSpatialLoading) return;
  window.__ilSpatialLoading = true;
  var s = document.createElement('script');
  s.src = 'https://interstitiumlabs.dev/assets/il-spatial.js?v=20261102s1';
  s.async = true;
  document.head.appendChild(s);
})();
