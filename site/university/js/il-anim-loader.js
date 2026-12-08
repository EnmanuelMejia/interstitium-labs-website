/* il-anim-loader.js — Phase 2 of the Animated Resources rollout
   (see /assets/ANIMATED-RESOURCES-STANDARD.md).
   Inserts the per-course animated explainer into the course shell's Brief
   (home) view, directly under the hero. Only courses with a generated spec
   at /university/data/animated/<courseId>.json get a mount; the fetch is
   presence-checked so unspecced courses see nothing. The shell re-renders
   #shell-main on tab navigation, so a MutationObserver re-inserts the
   mount whenever the hero reappears without one. */
(function () {
  "use strict";
  var main = document.getElementById("shell-main");
  if (!main || !window.ILAnim) return;
  var id = new URLSearchParams(location.search).get("course") || "";
  if (!/^[a-z0-9-]+$/i.test(id)) return;
  var specUrl = "/university/data/animated/" + id + ".json";
  var spec = null, fetching = false;

  function ensureSpec(cb) {
    if (spec) { cb(spec); return; }
    if (fetching) return;
    fetching = true;
    fetch(specUrl, { credentials: "omit" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (s) { spec = s; if (s) cb(s); })
      .catch(function () {});
  }

  function maybeInsert() {
    if (main.querySelector(".ila")) return;
    if (!main.querySelector(".hero")) return;
    ensureSpec(function (s) {
      var hero = main.querySelector(".hero");
      if (!hero || !hero.parentNode || main.querySelector(".ila")) return;
      var el = document.createElement("div");
      el.className = "ila";
      el.setAttribute("data-ila", "");
      hero.parentNode.insertBefore(el, hero.nextSibling);
      window.ILAnim.mount(el, s);
    });
  }

  new MutationObserver(maybeInsert).observe(main, { childList: true });
  maybeInsert();
})();
