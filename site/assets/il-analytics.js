/**
 * Interstitium Labs — privacy-friendly first-party analytics
 * API: ILAnalytics.track(name, props)
 * Ring buffer: localStorage `il.analytics.v1`
 * Optional beacon: docs/analytics/config.js → endpoint
 * A/B: localStorage `il.exp.v1`
 * Attribution (Lane S, Wave 1): first-touch UTM + referral code from the
 * landing URL are persisted in localStorage `il_utm` / `il_ref` and
 * attached to page_view / checkout_start / purchase_complete events.
 */
(function (global) {
  "use strict";

  var BUF_KEY = "il.analytics.v1";
  var EXP_KEY = "il.exp.v1";
  var UTM_KEY = "il_utm";
  var REF_KEY = "il_ref";
  var UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  var FUNNEL_EVENTS = { page_view: true, checkout_view: true, checkout_start: true, purchase_complete: true, diagnostic_start: true, diagnostic_complete: true, verdict_view: true };
  var cfg = global.IL_ANALYTICS || {};
  var maxBuffer = cfg.maxBuffer || 400;
  var sampleRate = typeof cfg.sampleRate === "number" ? cfg.sampleRate : 1;

  function readBuf() {
    try {
      var raw = global.localStorage.getItem(BUF_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeBuf(arr) {
    try {
      global.localStorage.setItem(BUF_KEY, JSON.stringify(arr.slice(-maxBuffer)));
    } catch (e) {}
  }

  function pagePath() {
    try { return global.location.pathname || "/"; } catch (e) { return "/"; }
  }

  function currentLang() {
    try {
      if (global.ILi18n && typeof global.ILi18n.getLang === "function") return global.ILi18n.getLang();
      return global.localStorage.getItem("il.lang") ||
        (global.document.documentElement && global.document.documentElement.lang) || "en";
    } catch (e) { return "en"; }
  }

  /* ---- First-touch attribution (Lane S, Wave 1) ----
     Read utm_* + ref from location.search on session start (boot) and
     again on every funnel event (track), so a mid-session landing URL
     is still seen. First touch wins: a stored value is NEVER
     overwritten later in the same storage lifetime. Values are trimmed,
     stripped of control/pipe chars and capped at 64 chars; the worker
     re-sanitizes at ingest, so this is hygiene, not the trust border. */
  function cleanAttributionValue(v) {
    if (v == null) return "";
    return String(v).replace(/[\u0000-\u001f\u007f|]/g, " ").trim().slice(0, 64);
  }

  function captureAttribution() {
    try {
      var params = new URLSearchParams(global.location.search || "");
      var utm = {};
      var hasUtm = false;
      for (var i = 0; i < UTM_FIELDS.length; i++) {
        var v = cleanAttributionValue(params.get(UTM_FIELDS[i]));
        if (v) { utm[UTM_FIELDS[i]] = v; hasUtm = true; }
      }
      if (hasUtm && !global.localStorage.getItem(UTM_KEY)) {
        try { global.localStorage.setItem(UTM_KEY, JSON.stringify(utm)); } catch (e) {}
      }
      var ref = cleanAttributionValue(params.get("ref"));
      if (ref && !global.localStorage.getItem(REF_KEY)) {
        try { global.localStorage.setItem(REF_KEY, ref); } catch (e) {}
      }
      /* AFFILIATE PROGRAM (2026-11-08, TATE-DISTILLATE §(b) item 3):
         the canonical affiliate link carries the code ONLY in the UTM
         set (utm_source=affiliate, utm_content=aff_<code>) — there is
         no ?ref= on it, so the first-touch block above never persisted
         it and checkout attribution silently failed. Derive il_ref
         from the affiliate UTM set (or an aff_-shaped ?ref=), LAST-
         CLICK for affiliate codes only: a fresh affiliate landing
         replaces a stored affiliate code and stamps il_ref_at (ms)
         for the 60-day window checkout enforces. REFERRAL V1 codes
         keep the first-touch semantics above, untouched. */
      var affCode = "";
      if (utm.utm_source === "affiliate" && /^aff_[A-Za-z0-9_-]{10,64}$/.test(utm.utm_content || "")) {
        affCode = utm.utm_content;
      } else if (/^aff_[A-Za-z0-9_-]{10,64}$/.test(ref)) {
        affCode = ref;
      }
      if (affCode) {
        try {
          global.localStorage.setItem(REF_KEY, affCode);
          global.localStorage.setItem("il_ref_at", String(Date.now()));
        } catch (e) {}
      }
    } catch (e) {}
  }

  function getAttribution() {
    var out = { utm: null, ref: "" };
    try {
      var raw = global.localStorage.getItem(UTM_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") out.utm = parsed;
      }
    } catch (e) {}
    try { out.ref = global.localStorage.getItem(REF_KEY) || ""; } catch (e) {}
    return out;
  }

  function enrichAttribution(name, props) {
    if (!FUNNEL_EVENTS[name]) return props;
    captureAttribution();
    var a = getAttribution();
    if (!a.utm && !a.ref) return props;
    var out = {};
    for (var k in props) { if (Object.prototype.hasOwnProperty.call(props, k)) out[k] = props[k]; }
    if (a.utm) {
      for (var i = 0; i < UTM_FIELDS.length; i++) {
        var f = UTM_FIELDS[i];
        if (a.utm[f] && out[f] == null) out[f] = a.utm[f];
      }
    }
    if (a.ref) {
      /* page_view already uses props.ref for document.referrer (boot,
         below) — that value is preserved; the referral code rides as
         ref_code there. On the money events, where ref is unused, the
         code is attached as ref as well. Explicit caller props win. */
      if (out.ref_code == null) out.ref_code = a.ref;
      if (name !== "page_view" && out.ref == null) out.ref = a.ref;
    }
    return out;
  }

  function beacon(evt) {
    var endpoint = cfg.endpoint;
    if (!endpoint) return;
    var body = JSON.stringify(evt);
    try {
      if (global.navigator && typeof global.navigator.sendBeacon === "function") {
        if (global.navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }))) return;
      }
    } catch (e) {}
    try {
      fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: body,
        keepalive: true,
        mode: "cors",
        credentials: "same-origin"
      }).catch(function () {});
    } catch (e2) {}
  }

  function track(name, props) {
    if (!name) return null;
    if (sampleRate < 1 && Math.random() > sampleRate) return null;
    var rawProps = props && typeof props === "object" ? props : {};
    var evt = {
      n: String(name),
      t: Date.now(),
      p: pagePath(),
      lang: currentLang(),
      props: enrichAttribution(String(name), rawProps)
    };
    var buf = readBuf();
    buf.push(evt);
    writeBuf(buf);
    beacon(evt);
    try {
      global.document.dispatchEvent(new CustomEvent("il:analytics", { detail: evt }));
    } catch (e) {}
    return evt;
  }

  function getBuffer() { return readBuf(); }
  function clearBuffer() {
    try { global.localStorage.removeItem(BUF_KEY); } catch (e) {}
  }

  function getExperiments() {
    try {
      var raw = global.localStorage.getItem(EXP_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function assignVariant(expId, variants) {
    var list = variants && variants.length ? variants : ["A", "B"];
    var store = getExperiments();
    if (store[expId] && list.indexOf(store[expId]) >= 0) return store[expId];
    var pick = list[Math.floor(Math.random() * list.length)];
    store[expId] = pick;
    try { global.localStorage.setItem(EXP_KEY, JSON.stringify(store)); } catch (e) {}
    track("exp_assign", { exp: expId, variant: pick });
    return pick;
  }

  function applyCTAExperiments() {
    var prepVar = assignVariant("cta_prep_copy", ["A", "B"]);
    var enrollVar = assignVariant("cta_enroll_copy", ["A", "B"]);
    var prepNodes = global.document.querySelectorAll('[data-il-exp="cta_prep_copy"]');
    for (var i = 0; i < prepNodes.length; i++) {
      prepNodes[i].setAttribute("data-il-variant", prepVar);
      if (prepVar === "B" && prepNodes[i].childElementCount === 0) {
        prepNodes[i].textContent = prepNodes[i].getAttribute("data-il-exp-b") || "Crush Prep";
      }
    }
    var enNodes = global.document.querySelectorAll('[data-il-exp="cta_enroll_copy"]');
    for (var j = 0; j < enNodes.length; j++) {
      enNodes[j].setAttribute("data-il-variant", enrollVar);
      if (enrollVar === "B" && enNodes[j].childElementCount === 0) {
        enNodes[j].textContent = enNodes[j].getAttribute("data-il-exp-b") || "Join the cohort";
      }
    }
  }

  function bindAuto() {
    global.document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var el = t.closest("[data-il-track], a[href]");
      if (!el) return;
      var href = el.getAttribute("href") || "";
      var explicit = el.getAttribute("data-il-track");
      var name = explicit;
      if (!name) {
        if (/\/enroll\/?/.test(href)) name = "enroll_click";
        else if (/\/paths\//.test(href) || href === "/topics/" || href === "/paths") name = "path_open";
        else if (el.classList.contains("il-cta") || el.hasAttribute("data-il-exp")) name = "cta_click";
        else if (/^\/(university|topics|bootcamps|bootcamp-catalog|jobs|academy)(\/|$)/.test(href)) name = "cta_click";
        else if (/\/(prep|learn|play|founders|about)\//.test(href) && el.closest("main")) name = "cta_click";
        else return;
      }
      track(name, {
        href: href,
        id: el.id || null,
        exp: el.getAttribute("data-il-exp") || null,
        variant: el.getAttribute("data-il-variant") || null,
        text: (el.textContent || "").trim().slice(0, 80)
      });
    }, true);

    global.document.addEventListener("change", function (e) {
      var el = e.target;
      if (!el || el.type !== "checkbox") return;
      if (el.hasAttribute("data-il-progress") || el.closest(".check-row") || el.closest("[data-il-checklist]")) {
        track("checklist_tick", {
          id: el.id || el.getAttribute("data-il-progress") || null,
          checked: !!el.checked
        });
      }
    }, true);

    global.document.addEventListener("il:game", function (ev) {
      var d = (ev && ev.detail) || {};
      if (d.type === "quest_claim" || d.event === "quest_claim") track("quest_claim", d);
      if (d.type === "level_up" || d.event === "hud_level_up" || d.leveled) track("hud_level_up", d);
    });

    // Bridge lang picker
    global.document.addEventListener("il:lang", function (ev) {
      var d = (ev && ev.detail) || {};
      track("lang_select", { lang: d.lang || currentLang() });
    });
  }

  function detectFriction() {
    try {
      var k = "il.analytics.reload";
      var arr = JSON.parse(global.sessionStorage.getItem(k) || "[]");
      var t = Date.now();
      arr = arr.filter(function (x) { return t - x < 60000; });
      arr.push(t);
      global.sessionStorage.setItem(k, JSON.stringify(arr));
      if (arr.length >= 4) track("friction_reload", { count: arr.length, windowMs: 60000 });
    } catch (e) {}
  }

  function maybeCloudflareBeacon() {
    var token = cfg.cloudflareBeaconToken;
    if (!token || /PASTE|PLACEHOLDER|null/i.test(String(token))) return;
    if (global.document.getElementById("il-cf-wa")) return;
    var s = global.document.createElement("script");
    s.id = "il-cf-wa";
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: token }));
    (global.document.head || global.document.documentElement).appendChild(s);
  }

  function boot() {
    captureAttribution();
    track("page_view", {
      title: global.document.title || "",
      ref: (global.document.referrer || "").slice(0, 200)
    });
    bindAuto();
    applyCTAExperiments();
    detectFriction();
    maybeCloudflareBeacon();
  }

  global.ILAnalytics = {
    track: track,
    getBuffer: getBuffer,
    clearBuffer: clearBuffer,
    assignVariant: assignVariant,
    getExperiments: getExperiments,
    getAttribution: getAttribution
  };

  if (global.document.readyState === "loading") {
    global.document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);

/* ---- Learning telemetry + feedback mount (owner order 2026-12-08:
   "measure everything" + the cybernetics feedback loop) ----
   On a flagship course page (/university/course?course=<slug>) this
   section emits, through ILAnalytics.track -> POST /api/analytics/ingest:
     learn_view     — the course was opened
     learn_start    — first interaction (or 10s of visible time)
     learn_heartbeat— every 30s of visible time, props.sec = seconds
     learn_complete — il-progress-v1 shows the course complete (once)
   The worker folds these into per-day, per-slug aggregates (learn /
   learnTime maps in analytics:day:* — see TELEMETRY-BASELINE.md).
   Aggregates only: no user ids, no IPs, nothing personal is sent.
   It also mounts the in-site feedback widget (assets/il-feedback.js)
   on every page this file loads on. Bootcamp pages run the mirrored
   section in the cert shell (bootcamps/_shell/shell-core.js). */
(function (global) {
  "use strict";
  try {
    var doc = global.document;
    /* Feedback widget mount (all surfaces loading this file). */
    try {
      if (!doc.querySelector('script[src*="il-feedback.js"]')) {
        var fs = doc.createElement("script");
        fs.src = "/assets/il-feedback.js";
        fs.defer = true;
        (doc.head || doc.documentElement).appendChild(fs);
      }
    } catch (e) {}

    var slug = "";
    var m = /[?&]course=([a-z0-9-]+)/i.exec(global.location.search || "");
    if (m && /\/university\/course/.test(global.location.pathname)) slug = m[1].toLowerCase();
    if (!slug) return; /* not a learning surface — page_view already covers it */
    var surface = "course";
    var started = false;
    var lastBeat = Date.now();
    var completed = false;

    function track(name, props) {
      try { if (global.ILAnalytics) global.ILAnalytics.track(name, props); } catch (e) {}
    }
    function beatProps(sec) { return { slug: slug, surface: surface, sec: sec }; }

    track("learn_view", { slug: slug, surface: surface });

    function start() {
      if (started) return;
      started = true;
      track("learn_start", { slug: slug, surface: surface });
    }
    global.addEventListener("pointerdown", start, { once: true });
    global.addEventListener("keydown", start, { once: true });
    setTimeout(function () { if (doc.visibilityState !== "hidden") start(); }, 10000);

    function progressComplete() {
      try {
        var raw = global.localStorage.getItem("il-progress-v1");
        if (!raw) return false;
        var data = JSON.parse(raw);
        var e = data && (data[slug] || (data.courses && data.courses[slug]) || (data.programs && data.programs[slug]));
        if (!e || typeof e !== "object") return false;
        if (e.completed === true || e.complete === true) return true;
        if (typeof e.pct === "number" && e.pct >= 100) return true;
        if (typeof e.percent === "number" && e.percent >= 100) return true;
        if (typeof e.done === "number" && typeof e.total === "number" && e.total > 0 && e.done >= e.total) return true;
        return false;
      } catch (err) { return false; }
    }

    setInterval(function () {
      if (doc.visibilityState === "hidden") { lastBeat = Date.now(); return; }
      var now = Date.now();
      var sec = Math.round((now - lastBeat) / 1000);
      lastBeat = now;
      if (sec >= 5) track("learn_heartbeat", beatProps(Math.min(sec, 120)));
      if (!completed && progressComplete()) {
        completed = true;
        track("learn_complete", { slug: slug, surface: surface });
      }
    }, 30000);
    doc.addEventListener("visibilitychange", function () {
      if (doc.visibilityState === "hidden") {
        var sec = Math.round((Date.now() - lastBeat) / 1000);
        if (sec >= 5) track("learn_heartbeat", beatProps(Math.min(sec, 120)));
        lastBeat = Date.now();
      }
    });
  } catch (e) {}
})(typeof window !== "undefined" ? window : this);
