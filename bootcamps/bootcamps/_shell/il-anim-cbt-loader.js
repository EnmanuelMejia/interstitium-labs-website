/* il-anim-cbt-loader.js — Phase 3 of the Animated Resources rollout
   (see /assets/ANIMATED-RESOURCES-STANDARD.md).
   Deployed to /bootcamps/_shell/ and loaded by every CBT page that has a
   generated animated.json beside it (one Tracer Tour sheet per domain,
   built from the CBT's own published content). Appends an "Animated
   explainers" section to the Learn view; learn.js re-renders that view,
   so a MutationObserver re-appends the section whenever it is wiped.
   Silent no-op when animated.json is absent or ILAnim failed to load. */
(function () {
  "use strict";
  function start() {
    if (!window.ILAnim) return;
    var view = document.getElementById("view-learn");
    if (!view) return;
    fetch("animated.json", { credentials: "omit" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var specs = data && data.resources;
        if (!specs || !specs.length) return;
        function ensureSection() {
          if (view.querySelector(".ila-cbt-sec")) return;
          if (!view.children.length) return; /* learn view not rendered yet */
          var sec = document.createElement("section");
          sec.className = "ila-cbt-sec";
          sec.setAttribute("aria-label", "Animated explainers");
          var h = document.createElement("h2");
          h.className = "ila-cbt-h";
          h.textContent = "Animated explainers — one sheet per domain";
          sec.appendChild(h);
          var p = document.createElement("p");
          p.className = "ila-cbt-sub";
          p.textContent = "Each sheet distills one domain of this bootcamp — definitions, mechanism, a worked example, and a scored check — while a tracer walks the page in reading order.";
          sec.appendChild(p);
          specs.forEach(function (spec) {
            var el = document.createElement("div");
            el.className = "ila";
            el.setAttribute("data-ila", "");
            sec.appendChild(el);
            window.ILAnim.mount(el, spec);
          });
          view.appendChild(sec);
        }
        new MutationObserver(ensureSection).observe(view, { childList: true });
        ensureSection();
      })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
