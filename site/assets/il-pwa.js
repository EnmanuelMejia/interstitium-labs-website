/**
 * Interstitium Labs — PWA shell behaviours.
 *
 * 1. Registers the versioned, fail-open service worker in /sw.js (the
 *    design the retired-worker note required: "A future worker has to
 *    be versioned and fail-open on purpose"). Keeps the legacy il_heal
 *    one-shot query strip so tabs reloaded by the old kill switch land
 *    on a clean URL. Registration failure never breaks the page.
 * 2. G4 (2026-11-14, connector-fix program): when the installed app
 *    returns to the foreground, re-check for a service-worker update
 *    and force-refresh the account session. If the owner completed
 *    sign-in in the browser while the app was backgrounded, the app
 *    now picks that session up on return (ILAccount re-read +
 *    "il:signedin" broadcast, which il-sync listens to) instead of
 *    staying signed out. Platform limit, stated plainly: a login that
 *    begins inside an Android Custom Tab cannot forcibly re-focus the
 *    installed WebAPK window — the app claims the session on its next
 *    foregrounding, which this handler makes immediate and automatic.
 * 3. G5 (2026-11-14; extended 2026-11-15 to app WebViews, which have
 *    no native pull-to-refresh at all): pull-to-refresh in standalone
 *    display mode. The
 *    estate CSS sets overscroll-behavior:none, which suppresses
 *    Chrome's native pull-to-refresh in the installed app, so the
 *    gesture is implemented here: pull down from the top of the page
 *    (or of a top-scrolled inner scroller) past the threshold to run
 *    an SW update check + account sync + reload, with an estate-styled
 *    indicator pill.
 *
 * External file on purpose: _headers CSP is script-src 'self' plus one
 * sha256 for a legacy inline block, so new inline scripts would be
 * blocked; a same-origin file is allowed. Pages reference it as
 * /assets/il-pwa.js?v=pwa1 (the version query busts the retired file).
 */
(function (global) {
  "use strict";
  try {
    try {
      var here = new URL(global.location.href);
      if (here.searchParams.get("il_heal") === "1") {
        here.searchParams.delete("il_heal");
        var next = here.pathname + here.search + here.hash;
        global.history.replaceState(global.history.state, "", next);
      }
    } catch (eUrl) {}
    if ("serviceWorker" in navigator) {
      var register = function () {
        navigator.serviceWorker
          .register("/sw.js", { scope: "/" })
          .catch(function () {});
      };
      if (document.readyState === "complete") {
        register();
      } else {
        global.addEventListener("load", register);
      }
    }
  } catch (_) {}

  function swUpdate() {
    try {
      if (!("serviceWorker" in navigator)) return;
      navigator.serviceWorker.getRegistration("/").then(function (reg) {
        if (reg) reg.update().catch(function () {});
      }).catch(function () {});
    } catch (e) {}
  }

  function sessionRecheck() {
    try {
      var A = global.ILAccount;
      if (!A || typeof A.me !== "function") return;
      A.me(true).then(function (email) {
        if (email) {
          try {
            global.dispatchEvent(new CustomEvent("il:signedin", { detail: { email: email, via: "pwa-foreground" } }));
          } catch (e) {}
        }
      }).catch(function () {});
    } catch (e) {}
  }

  try {
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") {
        swUpdate();
        sessionRecheck();
      }
    });
    global.addEventListener("pageshow", function (ev) {
      if (ev && ev.persisted) sessionRecheck();
    });
  } catch (eFg) {}

  /* ------------- G5: pull-to-refresh (standalone + WebView) ------- */
  try {
    var standalone = false;
    try {
      standalone =
        (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) ||
        global.navigator.standalone === true;
    } catch (eDm) {}
    /* 2026-11-15 (owner escalation): the gesture also arms inside app
       WebViews ("; wv)" UA marker / Capacitor shell). A WebView has NO
       native pull-to-refresh and the estate CSS suppresses overscroll,
       so without this handler the owner could not refresh at all in
       the app — his 2026-11-15 report. In a regular browser tab the
       native gesture is left alone. */
    var inWebView = false;
    try {
      var ua = (global.navigator && global.navigator.userAgent) || "";
      inWebView = /;\s*wv\)/.test(ua) || !!global.Capacitor;
    } catch (eWv) {}
    if ((standalone || inWebView) && "ontouchstart" in global) {
      var THRESHOLD = 80;
      var startY = null;
      var pull = 0;
      var scroller = null;
      var pill = null;

      function ensurePill() {
        if (pill) return pill;
        pill = document.createElement("div");
        pill.setAttribute("aria-hidden", "true");
        pill.style.cssText =
          "position:fixed;left:50%;top:0;z-index:2147483000;transform:translate(-50%,-64px);" +
          "background:#06080c;color:#f2ede1;border:1px solid rgba(242,237,225,.28);" +
          "border-radius:999px;padding:.45rem 1rem;font:600 .8rem/1.2 system-ui,sans-serif;" +
          "letter-spacing:.04em;box-shadow:0 6px 24px rgba(0,0,0,.45);opacity:0;" +
          "transition:opacity .15s ease;pointer-events:none;white-space:nowrap";
        document.body.appendChild(pill);
        return pill;
      }
      function showPill(text, dy) {
        var p = ensurePill();
        p.textContent = text;
        p.style.opacity = "1";
        p.style.transform = "translate(-50%," + Math.min(Math.max(dy - 56, -56), 18) + "px)";
      }
      function hidePill() {
        if (!pill) return;
        pill.style.opacity = "0";
        pill.style.transform = "translate(-50%,-64px)";
      }
      function nearestScroller(node) {
        var el = node;
        while (el && el !== document.body && el !== document.documentElement) {
          try {
            var cs = global.getComputedStyle(el);
            if ((cs.overflowY === "auto" || cs.overflowY === "scroll") &&
                el.scrollHeight > el.clientHeight) return el;
          } catch (e) {}
          el = el.parentElement;
        }
        return null;
      }
      function refreshNow() {
        showPill("↻ Refreshing…", THRESHOLD);
        swUpdate();
        try {
          if (global.ILSync && typeof global.ILSync.syncNow === "function") {
            global.ILSync.syncNow();
          }
        } catch (e) {}
        sessionRecheck();
        global.setTimeout(function () { global.location.reload(); }, 550);
      }

      document.addEventListener("touchstart", function (ev) {
        startY = null; pull = 0; scroller = null;
        if (!ev.touches || ev.touches.length !== 1) return;
        var t = ev.target;
        if (t && t.closest && t.closest("input,textarea,select,[data-il-no-ptr]")) return;
        if (global.scrollY > 0) return;
        scroller = nearestScroller(t);
        if (scroller && scroller.scrollTop > 0) return;
        startY = ev.touches[0].clientY;
      }, { passive: true });

      document.addEventListener("touchmove", function (ev) {
        if (startY == null || !ev.touches || ev.touches.length !== 1) return;
        if (scroller && scroller.scrollTop > 0) { startY = null; hidePill(); return; }
        if (global.scrollY > 0 && !scroller) { startY = null; hidePill(); return; }
        var dy = ev.touches[0].clientY - startY;
        if (dy <= 0) { pull = 0; hidePill(); return; }
        pull = dy;
        if (dy > 10 && ev.cancelable) ev.preventDefault();
        showPill(dy >= THRESHOLD ? "Release to refresh" : "↓ Pull to refresh", dy);
      }, { passive: false });

      function endTouch() {
        if (startY == null) return;
        var go = pull >= THRESHOLD;
        startY = null; pull = 0; scroller = null;
        if (go) refreshNow(); else hidePill();
      }
      document.addEventListener("touchend", endTouch, { passive: true });
      document.addEventListener("touchcancel", function () {
        startY = null; pull = 0; scroller = null; hidePill();
      }, { passive: true });
    }
  } catch (ePtr) {}
})(typeof window !== "undefined" ? window : this);
