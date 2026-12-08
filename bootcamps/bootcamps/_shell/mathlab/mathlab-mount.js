/* Interstitium Labs — Math Lab mount (mathlab-mount.js).
   Flagship Math Integration · 2026-11-15 · Wave 1.
   Reads the host program's content.json; when it carries a `mathLab`
   field ({family, specVersion, blueprint}), loads that family's MATH
   SPEC from ../_shell/mathlab/specs/ and mounts the Math Lab section
   inside the program's own study surface (#main). Programs without
   the field are untouched — this file is inert there.
   Path convention follows the shell's own precedent (ai-math.js
   fetches '../_shell/math.json'). */
(function () {
  'use strict';
  function boot() {
    var slug = (window.BOOTCAMP_PAGE && window.BOOTCAMP_PAGE.slug) || null;
    if (!slug || !window.ILMathLab) return;
    fetch('content.json').then(function (r) { return r.json(); }).then(function (c) {
      if (!c || !c.mathLab || !c.mathLab.family) return;
      return fetch('../_shell/mathlab/specs/' + c.mathLab.family + '.json')
        .then(function (r) { return r.json(); })
        .then(function (spec) {
          var main = document.getElementById('main') || document.body;
          var sec = document.createElement('section');
          sec.id = 'il-mathlab-section';
          sec.setAttribute('aria-label', 'Math Lab');
          sec.style.maxWidth = '860px';
          sec.style.margin = '28px auto';
          sec.style.padding = '0 16px';
          main.appendChild(sec);
          window.ILMathLab.mount(sec, spec, {});
        });
    }).catch(function () { /* Math Lab is additive: never break the host page */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
