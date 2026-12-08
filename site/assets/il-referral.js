/* =====================================================================
 * il-referral.js — W-10 (2026-10-28, cybernetics machine wiring audit)
 *
 * "Refer & Earn" block on /account/: the member-facing discovery
 * surface for the referral program (payment-routes.js REFERRAL V1).
 * The success page was previously the only surface that ever showed a
 * member their code; this block makes it reachable from the account
 * page at any time.
 *
 * Built ONLY on the endpoint that exists today:
 *   GET /api/pay/referral -> { ok, code, referral_url,
 *     referred_paid_count, referral_credit_earned_cents,
 *     referral_credit_issued_cents, referral_credit_clawed_cents,
 *     referral_credit_shortfall_cents,
 *     referral_credit_available_cents, credit_available_cents }
 *   (signed-in session only; anonymous -> 401 fail-closed)
 *
 * Truth rules: the link and stats render ONLY from a 200 response.
 * A 401 renders the sign-in prompt (the signed-out state) — never an
 * error. Any other failure renders a neutral unavailable note.
 * Mounts: [data-il-referral] (/account/).
 * ===================================================================== */
(function () {
  "use strict";

  var CODE_RE = /^[A-Za-z0-9_-]{10,64}$/;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function money(cents) {
    return "$" + (Number(cents || 0) / 100).toFixed(2).replace(/\.00$/, "");
  }

  function paintSignedOut(root) {
    root.innerHTML =
      '<p class="il-auth-hint">Sign in above to see your personal referral link and credit. ' +
      "When someone you refer buys their first single course, you earn $249 in credit " +
      "toward Lifetime All-Access.</p>";
  }

  function paintUnavailable(root) {
    root.innerHTML =
      '<p class="il-auth-hint">Referral details are unavailable right now.</p>';
  }

  function paintSignedIn(root, data) {
    var link = "";
    if (typeof data.referral_url === "string" && data.referral_url) {
      link = data.referral_url;
    } else if (typeof data.code === "string" && CODE_RE.test(data.code)) {
      link = "https://interstitiumlabs.dev/?ref=" + data.code;
    }
    if (!link) { paintUnavailable(root); return; }
    root.innerHTML =
      '<p class="il-auth-hint">Share your link — when a referred learner buys their ' +
      "first single course, you earn $249 in credit toward Lifetime All-Access.</p>" +
      '<p class="il-referral-link"><a data-il-referral-link href="' + esc(link) + '">' +
      esc(link) + "</a></p>" +
      '<div class="il-auth-actions">' +
      '<button class="il-btn il-btn-ghost" type="button" data-il-referral-copy>Copy link</button>' +
      "</div>" +
      '<div class="il-referral-stats">' +
      "<div><span>Referred purchases</span><strong>" +
      esc(Number(data.referred_paid_count) || 0) + "</strong></div>" +
      "<div><span>Credit earned</span><strong>" +
      esc(money(data.referral_credit_earned_cents)) + "</strong></div>" +
      "<div><span>Referral credit available</span><strong>" +
      esc(money(data.referral_credit_available_cents)) + "</strong></div>" +
      "</div>" +
      '<p class="il-auth-hint" data-il-referral-status role="status" aria-live="polite"></p>';
    var copy = root.querySelector("[data-il-referral-copy]");
    var status = root.querySelector("[data-il-referral-status]");
    if (copy) {
      copy.addEventListener("click", function () {
        function done() { if (status) status.textContent = "Copied."; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(done).catch(done);
        } else done();
      });
    }
  }

  function boot() {
    var root = document.querySelector("[data-il-referral]");
    if (!root || !window.fetch) return;
    fetch("/api/pay/referral", {
      credentials: "same-origin",
      headers: { accept: "application/json" },
    })
      .then(function (r) {
        if (r.status === 401) { paintSignedOut(root); return null; }
        if (!r.ok) { paintUnavailable(root); return null; }
        return r.json().catch(function () { return null; });
      })
      .then(function (data) {
        if (!data) return;
        if (data.ok && (data.referral_url || data.code)) paintSignedIn(root, data);
        else paintSignedOut(root);
      })
      .catch(function () { paintUnavailable(root); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
