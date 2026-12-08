/**
 * Interstitium Labs — /enroll/success.html state machine (2026-10-21,
 * entitlement lifecycle fix).
 *
 * Every payment return lands here with ?order=<id> (Stripe return handler,
 * PayPal return, NOWPayments success_url). Before this file existed the
 * page was a static waitlist placeholder and NOTHING ever called
 * POST /api/pay/entitlement, so buyers paid and received no access token.
 *
 * Flow with ?order=:
 *   1. GET  /api/pay/status?order=  (polled briefly — the webhook and the
 *      return redirect race; the return handler itself marks Stripe orders
 *      paid, NOWPayments IPN can lag a few seconds)
 *   2. status "paid"  ->  POST /api/pay/entitlement {order}  ->  the worker
 *      sets the signed il_entitlement cookie; render the paid state.
 *   3. status "refunded" -> refunded state (no access claims).
 *   4. anything else after retries -> "not confirmed yet" state; never
 *      claims a payment happened.
 * Without ?order= the page is the email-list confirmation (the waitlist
 * form redirects to the bare URL) and renders that state instead.
 *
 * ADDENDUM (2026-10-23, Lane R, per Lane S's spine build): this file
 * also owns the purchase_complete analytics event now. Lane S made
 * the il-tags.js bridge carry `value` (Meta Purchase + Google
 * conversion) whenever the event carries amount_cents, but the old
 * producer — il-purchase.js, loaded only by this page — fired at
 * page load with { order } only, before the amount was knowable.
 * This file is the one place that learns the amount: the
 * /api/pay/status record it already polls carries amount_cents.
 * So success.html no longer loads il-purchase.js, and
 * firePurchaseComplete() below fires the event from the paid
 * confirmation, through the same ILAnalytics.track path, with
 * il-purchase.js's EXACT once-guard preserved: sessionStorage key
 * "il.purchase.fired." + order, checked before firing and set only
 * after a successful track call — the event still fires exactly
 * once per order per session, never twice. (If an older cached page
 * still loads il-purchase.js, it fires first and sets the guard, and
 * this file then skips — the amount is lost but nothing double-fires.)
 * Deliberate delta: the event now fires only for a CONFIRMED-paid
 * order (previously: any ?order= load, including unconfirmed and
 * refunded ones).
 */
(function () {
  "use strict";

  /* V-1/V-2 (G3) + REFERRAL V1 (2026-10-23, Lane R): success share-block
     wiring. The block's markup lives in success.html's paid state; its
     script cannot be inline (page CSP), so it wires from here. A
     referral program now exists (payment-routes.js REFERRAL V1): when
     the signed-in buyer's own code can be fetched from
     GET /api/pay/referral, personalizeReferral() below rewrites every
     share target to the Undocumented Lab URL plus ?ref=<their code>,
     so a referred buyer's first paid single-course purchase earns the
     sharer $249 of R5 credit toward Lifetime All-Access (bundles earn
     no referral credit; one credit per buyer). When the fetch fails or
     the visitor is signed out, the constant free-lab URLs carried in
     data-share-url remain exactly as before — sharing is never blocked
     on personalization. */
  (function wireShare() {
    function track(name, props) {
      try {
        if (window.ILAnalytics && window.ILAnalytics.track) window.ILAnalytics.track(name, props || {});
      } catch (e) {}
    }
    var btn = document.querySelector("[data-ilu-share]");
    if (btn) {
      btn.addEventListener("click", function () {
        var url = btn.getAttribute("data-share-url") || "";
        var title = btn.getAttribute("data-share-title") || document.title;
        var text = btn.getAttribute("data-share-text") || title;
        track("ultra_share_click", { surface: "success", method: "native" });
        if (navigator.share) navigator.share({ title: title, text: text, url: url }).catch(function () {});
      });
    }
    var copy = document.querySelector("[data-ilu-copy]");
    if (copy) {
      copy.addEventListener("click", function () {
        var url = copy.getAttribute("data-share-url") || "";
        function done() {
          var p = copy.textContent;
          copy.textContent = "Copied";
          setTimeout(function () { copy.textContent = p; }, 1800);
          track("ultra_share_click", { surface: "success", method: "copy" });
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done).catch(done);
        } else done();
      });
    }
    track("ultra_success_view", { surface: "success" });
  })();

  /* REFERRAL V1 personalization: upgrade the share block to the
     visitor's OWN referral link. The share/copy buttons read
     data-share-url at click time, so rewriting the attribute is
     enough for them; the social intent anchors carry the target in a
     url/u query parameter and are rewritten in place. The free
     Undocumented Lab URL stays the share target (with ref appended) — matching
     the block's existing target. Any failure leaves the constant
     URLs untouched. */
  (function personalizeReferral() {
    var card = document.querySelector(".ilu-card");
    if (!card || !window.fetch) return;
    fetch("/api/pay/referral", {
      credentials: "same-origin",
      headers: { accept: "application/json" },
    })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (data) {
        if (!data || !data.ok || !data.code) return;
        var code = String(data.code);
        if (!/^[A-Za-z0-9_-]{10,64}$/.test(code)) return;
        function withRef(url) {
          try {
            var u = new URL(url, window.location.origin);
            u.searchParams.set("ref", code);
            return u.toString();
          } catch (e) {
            return url;
          }
        }
        var btns = card.querySelectorAll("[data-ilu-share], [data-ilu-copy]");
        for (var i = 0; i < btns.length; i++) {
          var cur = btns[i].getAttribute("data-share-url");
          if (cur) btns[i].setAttribute("data-share-url", withRef(cur));
        }
        var links = card.querySelectorAll("a[href]");
        for (var j = 0; j < links.length; j++) {
          var a = links[j];
          try {
            var href = a.getAttribute("href") || "";
            if (/twitter\.com|linkedin\.com|facebook\.com/.test(href)) {
              var su = new URL(href);
              var key = su.searchParams.has("url") ? "url" : su.searchParams.has("u") ? "u" : null;
              if (key) {
                su.searchParams.set(key, withRef(su.searchParams.get(key)));
                a.setAttribute("href", su.toString());
              }
            } else if (href.indexOf("undocumented-lab-hyperv-pfsense") !== -1) {
              a.setAttribute("href", withRef(href));
            }
          } catch (e) { /* leave this link as the constant fallback */ }
        }
        var note = card.querySelector("[data-ilu-ref-note]");
        if (note) note.hidden = false;
      })
      .catch(function () { /* constant URLs remain the fallback */ });
  })();

  function $(id) { return document.getElementById(id); }

  function show(id) {
    var states = [
      "il-suc-checking", "il-suc-paid", "il-suc-refunded",
      "il-suc-unconfirmed", "il-suc-list",
    ];
    for (var i = 0; i < states.length; i++) {
      var el = $(states[i]);
      if (el) el.hidden = states[i] !== id;
    }
  }

  function money(cents) {
    return "$" + (Number(cents || 0) / 100).toFixed(2).replace(/\.00$/, "");
  }

  var orderId = "";
  try {
    orderId = new URLSearchParams(window.location.search).get("order") || "";
  } catch (e) {}

  if (!orderId) {
    show("il-suc-list");
    return;
  }

  show("il-suc-checking");

  function fetchStatus() {
    return fetch("/api/pay/status?order=" + encodeURIComponent(orderId), {
      headers: { accept: "application/json" },
    }).then(function (r) {
      return r.json().catch(function () { return null; });
    });
  }

  function activate(order) {
    return fetch("/api/pay/entitlement", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ order: orderId }),
    }).then(function (r) {
      return r.ok;
    }).catch(function () {
      return false;
    });
  }

  /* purchase_complete with the amount from the status record (see the
     ADDENDUM note in the header). Guard semantics are il-purchase.js's,
     verbatim: same key, check-then-fire-then-set, and the key is set
     only when the track call was actually made. */
  function firePurchaseComplete(order) {
    try {
      var key = "il.purchase.fired." + orderId;
      try {
        if (window.sessionStorage.getItem(key)) return;
      } catch (e) {}
      if (window.ILAnalytics && typeof window.ILAnalytics.track === "function") {
        var props = { order: orderId };
        var cents = Number(order && order.amount_cents);
        if (isFinite(cents) && cents > 0) props.amount_cents = cents;
        /* Enhanced-conversions readiness (2026-10-24): /api/pay/status
           returns email_sha256 (SHA-256 hex of the buyer email, computed
           server-side — the raw email is never exposed to the client).
           Forward it so il-tags.js can set gtag user_data on the
           Purchase conversion. Hash only; format-checked here. */
        var esh = order && order.email_sha256;
        if (typeof esh === "string" && /^[0-9a-f]{64}$/.test(esh)) props.email_sha256 = esh;
        window.ILAnalytics.track("purchase_complete", props);
        try {
          window.sessionStorage.setItem(key, "1");
        } catch (e) {}
      }
    } catch (e) {}
  }

  function renderPaid(order, activated) {
    firePurchaseComplete(order);
    var itemEl = $("il-suc-item");
    if (itemEl) itemEl.textContent = order.item_name || "Interstitium Labs enrollment";
    var amtEl = $("il-suc-amount");
    if (amtEl) amtEl.textContent = money(order.amount_cents);
    var open = $("il-suc-open");
    var isCourse = typeof order.item === "string" && order.item.indexOf("il-") === 0;
    if (open) {
      if (order.item === "all-courses") {
        /* 2026-12-07 learn Phase 1: post-enrollment success points into
           the learning app (learn.), not the storefront catalog. */
        open.setAttribute("href", "https://learn.interstitiumlabs.dev/");
        open.textContent = "Go to your classroom →";
      } else if (isCourse) {
        open.setAttribute("href", "https://learn.interstitiumlabs.dev/?course=" + encodeURIComponent(order.item));
        open.textContent = "Open your course in the classroom →";
      } else {
        open.setAttribute("href", "https://learn.interstitiumlabs.dev/");
        open.textContent = "Go to your classroom →";
      }
    }
    var upsell = $("il-suc-upsell");
    if (upsell) upsell.hidden = !isCourse;
    var warn = $("il-suc-activate-warn");
    if (warn) warn.hidden = activated;
    var again = $("il-suc-activate-again");
    if (again) again.hidden = activated;
    show("il-suc-paid");
  }

  function renderUnconfirmed(order) {
    var ref = $("il-suc-order-ref");
    if (ref) ref.textContent = orderId;
    var manual = $("il-suc-manual-note");
    if (manual) {
      manual.hidden = !(
        order &&
        (order.provider === "direct" || order.provider === "nowpayments")
      );
    }
    show("il-suc-unconfirmed");
  }

  var attempts = 0;
  function poll() {
    attempts++;
    fetchStatus()
      .then(function (order) {
        if (order && order.ok && order.status === "paid") {
          activate(order).then(function (activated) {
            renderPaid(order, activated);
          });
          return;
        }
        if (order && order.ok && order.status === "refunded") {
          show("il-suc-refunded");
          return;
        }
        if (order && order.ok && (order.status === "failed" || order.status === "expired")) {
          renderUnconfirmed(order);
          return;
        }
        // created / pending / transient read failure: keep polling briefly.
        if (attempts < 9) {
          setTimeout(poll, 1600);
        } else {
          renderUnconfirmed(order);
        }
      })
      .catch(function () {
        if (attempts < 9) {
          setTimeout(poll, 1600);
        } else {
          renderUnconfirmed(null);
        }
      });
  }

  var againBtn = $("il-suc-activate-again");
  if (againBtn) {
    againBtn.addEventListener("click", function () {
      fetchStatus().then(function (order) {
        if (order && order.ok && order.status === "paid") {
          activate(order).then(function (activated) {
            renderPaid(order, activated);
          });
        }
      });
    });
  }

  poll();
})();
