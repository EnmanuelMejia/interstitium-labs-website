/**
 * Interstitium Labs — platform advertising tags (Google Ads + Meta + OpenAI + Microsoft UET).
 *
 * LIVE 2026-10-16 under the owner-approved CSP exception (owner ruling
 * 2026-10-16 07:50 EDT: "Implement"). Prepared per ADS-CAMPAIGN-REPORT.md
 * §4 fixes T-1 (Google tag + conversions) and T-2 (Meta pixel + events);
 * staged by deploy window #2 and shipped by the CSP-exception window after
 * the zone ruleset "IL Security Headers" (eeb4af75fdcd4eb5938490c301859de7)
 * and the four funnel-page meta CSPs received exactly the approved
 * script-src/connect-src ad origins. Record:
 * revenue-20261016/CSP-EXCEPTION-REPORT-20261016.md.
 *
 * Wiring: loads gtag.js (AW-18516170708) + the Meta pixel
 * (1650817906593774 — the operative Interstitium Labs dataset; NOT
 * 1119643387266595), fires PageView, and bridges the first-party
 * ILAnalytics money events (each ILAnalytics.track dispatches a document
 * "il:analytics" CustomEvent), so events fire exactly at the handlers
 * the reports name:
 *   enroll_click      -> Google conversion AW-18516170708/Ph0FCOCfy54dENSvmf1E (Enroll Click, secondary)
 *   waitlist_signup   -> Google conversion AW-18516170708/PzWSCN2fy54dENSvmf1E (Waitlist Signup, primary)
 *                        + Meta Lead (pixel-fix 2026-11-08: when the
 *                        /api/lead response's lead_event_id rides the
 *                        ILAnalytics props, the fbq Lead carries it as
 *                        eventID so it deduplicates against the
 *                        server-side CAPI Lead handleLead sends with
 *                        the same id; without one it fires bare,
 *                        exactly as before)
 *   checkout_view     -> first-party only, NO ad-network fire (F-9,
 *                        2026-10-24: page-load funnel step; keeps
 *                        checkout_start's submit meaning intact)
 *   checkout_start    -> Meta InitiateCheckout
 *   purchase_complete -> Google conversion AW-18516170708/_OmbCOOfy54dENSvmf1E (Purchase, primary)
 *                        + Meta Purchase + OpenAI order_created (the Ads
 *                        Manager conversion named purchase_complete, base
 *                        event Order created; options.event_id = order id,
 *                        the dedupe key the CAPI POST from the Stripe
 *                        webhook handler carries as its event id) — all
 *                        carry `value` (dollars)
 *                        when the purchase event carries an amount
 *                        (Lane S, Wave 1); without one they fire exactly
 *                        as they always have — no value is fabricated.
 * ViewContent: fires on pages whose copy of this script tag carries
 * data-il-viewcontent (bootcamp-catalog/index.html).
 * Placement: included AFTER il-analytics.js on index.html,
 * enroll/index.html, enroll/checkout.html, enroll/success.html,
 * bootcamp-catalog/index.html.
 */
(function () {
  "use strict";

  var AW_ID = "AW-18516170708";
  var LABELS = {
    waitlist_signup: "AW-18516170708/PzWSCN2fy54dENSvmf1E",
    enroll_click: "AW-18516170708/Ph0FCOCfy54dENSvmf1E",
    purchase_complete: "AW-18516170708/_OmbCOOfy54dENSvmf1E",
  };
  var PIXEL_ID = "1650817906593774";

  /* ---- Google tag (gtag.js) ---- */
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };
  window.gtag("js", new Date());
  window.gtag("config", AW_ID);
  var gs = document.createElement("script");
  gs.async = true;
  gs.src = "https://www.googletagmanager.com/gtag/js?id=" + AW_ID;
  (document.head || document.documentElement).appendChild(gs);

  /* ---- Meta pixel base code ---- */
  var fbqStub = function () {
    var n = window.fbq;
    if (typeof n === "function" && n.callMethod) return n;
    n = function () {
      if (n.callMethod) n.callMethod.apply(n, arguments);
      else n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = false;
    n.version = "2.0";
    n.queue = [];
    window.fbq = n;
    var t = document.createElement("script");
    t.async = true;
    t.src = "https://connect.facebook.net/en_US/fbevents.js";
    (document.head || document.documentElement).appendChild(t);
    return n;
  };
  var fbq = fbqStub();
  fbq("init", PIXEL_ID);
  fbq("track", "PageView");

  /* ---- OpenAI (ChatGPT Ads) measurement pixel ----
     Added 2026-10-25 per estate-architecture/ai-platform-presence/
     PACKAGE.md §1.5: the oaiq loader beside gtag/fbq under the same
     consent/deploy path. OAI_PIXEL_ID is the Ads Manager Web data
     source for interstitiumlabs.dev (advertiser account
     adacct_6ade73dcc5ec81929335ee9b934a7459). Snippet shape is OpenAI's
     documented install (developers.openai.com/ads/measurement-pixel):
     queue stub + async SDK from bzrcdn.openai.com + init. CSP: the
     zone ruleset and the funnel-page meta CSPs admit bzrcdn.openai.com
     (script-src), bzr.openai.com + bzrcdn.openai.com (connect-src) and
     bzr.openai.com (img-src) alongside the Google/Meta origins. */
  var OAI_PIXEL_ID = "5YyWV9BJK7DsSRGPXMHNbH";
  (function (w, d, s, u) {
    if (w.oaiq) return;
    var q = function () {
      q.q.push(arguments);
    };
    q.q = [];
    w.oaiq = q;
    var js = d.createElement(s);
    js.async = true;
    js.src = u;
    var f = d.getElementsByTagName(s)[0];
    if (f && f.parentNode) f.parentNode.insertBefore(js, f);
    else (d.head || d.documentElement).appendChild(js);
  })(window, document, "script", "https://bzrcdn.openai.com/sdk/oaiq.min.js");
  window.oaiq("init", { pixelId: OAI_PIXEL_ID });

  /* ---- Microsoft (Bing) UET tag ----
     Added 2026-10-26 (Conversion Explosion Program, wave 1): the UET
     tag "Interstitium Labs UET", ti 343281305, created in Microsoft
     Advertising (account G145M2MX) on 2026-10-25 with goals Purchase
     72593046 (in the account's Conversions set) and Signup 72593047.
     Loader shape is Microsoft's documented install (queue stub +
     async bat.js); the base tag fires pageLoad on every page this
     file loads on, and the bridge below mirrors the money events:
       waitlist_signup   -> UET custom event "signup" (Signup goal)
       enroll_click      -> UET custom event "enroll_click" (audience
                            signal; no goal bound to it yet)
       diagnostic_start / diagnostic_complete / verdict_view
                         -> UET custom events of the same names
                            (measurement spine, 2026-10-26; audience /
                            funnel signals, no goals bound yet)
       purchase_complete -> UET custom event "purchase" with
                            revenue_value + currency when the event
                            carries an amount (Purchase goal)
     CSP: https://bat.bing.com admitted to script-src + connect-src in
     the zone ruleset "IL Security Headers" (eeb4af75…) and the four
     funnel-page meta CSPs in the same change, per the flagship
     engineering rule that both carriers move together. Goal
     event-action mapping inside Microsoft Ads is console state: the
     "purchase"/"signup" actions above follow the goals' names; a
     console read-back verification is queued (see
     estate-architecture/conversion-explosion/LEDGER.md). */
  var UET_ID = "343281305";
  (function (w, d, t, r, u) {
    var f, n, i;
    w[u] = w[u] || [];
    f = function () {
      var o = { ti: UET_ID, enableAutoSpaTracking: true };
      o.q = w[u];
      w[u] = new w.UET(o);
      w[u].push("pageLoad");
    };
    n = d.createElement(t);
    n.src = r;
    n.async = 1;
    n.onload = n.onreadystatechange = function () {
      var s = this.readyState;
      if (s && s !== "loaded" && s !== "complete") return;
      f();
      n.onload = n.onreadystatechange = null;
    };
    i = d.getElementsByTagName(t)[0];
    if (i && i.parentNode) i.parentNode.insertBefore(n, i);
    else (d.head || d.documentElement).appendChild(n);
  })(window, document, "script", "https://bat.bing.com/bat.js", "uetq");
  function uetPush() {
    try {
      (window.uetq = window.uetq || []).push.apply(window.uetq, arguments);
    } catch (e) {}
  }

  /* ---- ViewContent on marked pages ---- */
  var selfTag = document.querySelector("script[data-il-viewcontent]");
  if (selfTag) {
    fbq("track", "ViewContent", {
      content_type: selfTag.getAttribute("data-il-viewcontent") || "page",
    });
  }

  /* ---- Purchase value (Lane S, Wave 1) ----
     Amount contract for the purchase_complete event's props:
       amount_cents — cents; this is the field the order record carries
                      (GET /api/pay/status returns it and il-success.js
                      renders money(order.amount_cents)). Converted to
                      dollars here.
       value        — already dollars.
       amount       — already dollars (fallback only).
     Returns dollars as a number, or null when the event carries no
     usable amount. NOTE (corrected 2026-10-24): the live producer is
     il-success.js (il-purchase.js is orphaned and loaded by no page);
     it fires purchase_complete with { order } plus amount_cents when
     the confirmed-paid status record carries one, so value DOES flow
     today. The bridge additionally sends, when present on the event:
       order        — as Google transaction_id and Meta eventID
                      (dedupe keys; added 2026-10-24 — previously no
                      transaction id reached either network);
       email_sha256 — server-computed SHA-256 of the buyer email
                      (/api/pay/status, paid orders only), set as gtag
                      user_data for Enhanced Conversions. The raw email
                      never reaches this file or the networks. */
  function purchaseValueDollars(props) {
    if (!props || typeof props !== "object") return null;
    var cents = Number(props.amount_cents);
    if (isFinite(cents) && cents > 0) return Math.round(cents) / 100;
    var dollars = Number(props.value != null ? props.value : props.amount);
    if (isFinite(dollars) && dollars > 0) return dollars;
    return null;
  }

  /* ---- First-party money-event bridge ---- */
  document.addEventListener("il:analytics", function (ev) {
    var d = (ev && ev.detail) || {};
    var name = d.n;
    var props = d.props || {};
    try {
      if (name === "waitlist_signup") {
        window.gtag("event", "conversion", { send_to: LABELS.waitlist_signup });
        if (typeof props.event_id === "string" && props.event_id) fbq("track", "Lead", {}, { eventID: props.event_id });
        else fbq("track", "Lead");
        uetPush("event", "signup", {});
      } else if (name === "enroll_click") {
        window.gtag("event", "conversion", { send_to: LABELS.enroll_click });
        uetPush("event", "enroll_click", {});
      } else if (name === "diagnostic_start") {
        /* Measurement spine (Conversion Explosion, 2026-10-26): the
           diagnostic funnel mirrors to UET custom events only — no
           Google conversion label or Meta standard event exists for
           these, and none is fabricated. */
        uetPush("event", "diagnostic_start", {});
      } else if (name === "diagnostic_complete") {
        var diagUet = {};
        if (typeof props.score_pct === "number" && isFinite(props.score_pct)) diagUet.score_pct = props.score_pct;
        if (typeof props.passed === "boolean") diagUet.passed = props.passed;
        uetPush("event", "diagnostic_complete", diagUet);
      } else if (name === "verdict_view") {
        uetPush("event", "verdict_view", {});
      } else if (name === "checkout_start") {
        fbq("track", "InitiateCheckout");
      } else if (name === "purchase_complete") {
        var purchaseValue = purchaseValueDollars(props);
        var gParams = { send_to: LABELS.purchase_complete };
        var mParams = { currency: "USD" };
        if (purchaseValue != null) {
          gParams.value = purchaseValue;
          gParams.currency = "USD";
          mParams.value = purchaseValue;
        }
        var txnId = props.order != null ? String(props.order) : "";
        var metaOpts = null;
        if (txnId) {
          gParams.transaction_id = txnId;
          metaOpts = { eventID: txnId };
        }
        if (typeof props.email_sha256 === "string" && /^[0-9a-f]{64}$/.test(props.email_sha256)) {
          window.gtag("set", "user_data", { sha256_email_address: props.email_sha256 });
        }
        window.gtag("event", "conversion", gParams);
        if (metaOpts) fbq("track", "Purchase", mParams, metaOpts);
        else fbq("track", "Purchase", mParams);
        /* OpenAI: the same purchase as order_created, the standard
           event behind the Ads Manager conversion named
           purchase_complete. amount is integer cents (the contents
           data shape's minor unit); options.event_id is the order id,
           identical to the CAPI event id the Stripe webhook handler
           POSTs server-side, so browser + server deduplicate to ONE
           conversion. Fires with or without an id, like Meta above;
           only the dedupe key is conditional. */
        var oaiData = { type: "contents", currency: "USD" };
        if (purchaseValue != null) oaiData.amount = Math.round(purchaseValue * 100);
        if (txnId) window.oaiq("measure", "order_created", oaiData, { event_id: txnId });
        else window.oaiq("measure", "order_created", oaiData);
        /* Microsoft UET: the same purchase as the "purchase" custom
           event behind the Purchase goal 72593046, with revenue when
           the event carries an amount. */
        var uetPurchase = {};
        if (purchaseValue != null) {
          uetPurchase.revenue_value = purchaseValue;
          uetPurchase.currency = "USD";
        }
        uetPush("event", "purchase", uetPurchase);
      }
    } catch (e) {}
  });
})();
