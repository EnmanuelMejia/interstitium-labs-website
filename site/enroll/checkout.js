/**
 * Interstitium Labs — checkout UI (Phase 4b + paywall 2026-10-08).
 *
 * Flow: pick tier (?tier=) or course (?course=<slug>) -> email -> provider
 * -> POST /api/pay/create -> redirect to the Stripe hosted checkout, or
 * (direct wallet) render the receiving address + QR and collect the
 * on-chain tx hash for manual verification.
 *
 * Crypto history: NOWPayments hosted + direct wallet were REMOVED
 * 2026-10-21 by owner order (see
 * ~/workspace/revenue-20261021-paywall/CRYPTO-REMOVAL.md). The DIRECT
 * wallet rail was RESTORED 2026-10-30 for the SOURCED coin set only
 * (owner wire-up order + designation decision, 2026-10-30): the coin
 * list is fetched at runtime from GET /api/pay/crypto/coins, which
 * serves only coins with a live receiving address — a coin that
 * cannot receive is never rendered here (fail closed), and unsourced
 * coins exist nowhere in this UI. NOWPayments stays removed.
 *
 * Prices are display-only here; the Worker is the price authority.
 * Display prices are FREE for learners. Item ids are unchanged so checkout
 * links and tests keep working. The Worker remains the payment authority
 * at /api/pay/create; this file does not change payment route signatures.
 * No secrets or keys are hardcoded in this file.
 */
(function () {
  "use strict";

  /* AUDIT FIX 2026-10-21: the legacy prep-sprint / mastery / academy tiers are retired. The ids are
     kept only as aliases so old ?tier= links land on the current bundle offer;
     the resolution block below rewrites the item id to "all-courses" before
     any order is created, so the server never sees a legacy id from this UI. */
  var TIERS = {
    "prep-sprint": { name: "Lifetime All-Access (IL-01\u2013IL-32)", price: "FREE", blurb: "Every course and the full bootcamp library — one payment, lifetime access." },
    "devsecops-mastery": { name: "Lifetime All-Access (IL-01\u2013IL-32)", price: "FREE", blurb: "Every course and the full bootcamp library — one payment, lifetime access." },
    "full-academy": { name: "Lifetime All-Access (IL-01\u2013IL-32)", price: "FREE", blurb: "Every course and the full bootcamp library — one payment, lifetime access." },
  };

  /* Catalog items display FREE for learners. Item ids match server ITEMS
     keys exactly (the course JSON slugs). The Worker remains the payment
     authority; this UI does not change payment route signatures. */
  var COURSES = {
    "il-01-esoteric-foundations": { name: "IL-01 · Esoteric Foundations", price: "FREE" },
    "il-02-mathematical-maturity-engine": { name: "IL-02 · Mathematical Maturity Engine", price: "FREE" },
    "il-03-programming-language-forge": { name: "IL-03 · Programming Language Forge", price: "FREE" },
    "il-04-systems-linux-windows-networks": { name: "IL-04 · Systems, Linux, Windows & Networks", price: "FREE" },
    "il-05-cloud-devsecops-platform-sre": { name: "IL-05 · Cloud, DevSecOps, Platform & SRE", price: "FREE" },
    "il-06-cybersecurity-secure-engineering": { name: "IL-06 · Cybersecurity & Secure Engineering", price: "FREE" },
    "il-07-data-engineering-analytics-ai": { name: "IL-07 · SQL, Data Engineering, Analytics & AI", price: "FREE" },
    "il-08-algorithms-compilers-distributed-formal": { name: "IL-08 · Algorithms, Compilers, Distributed & Formal", price: "FREE" },
    "il-09-adaptive-certification-command": { name: "IL-09 · Adaptive Certification Command", price: "FREE" },
    "il-10-portfolio-career-professional-practice": { name: "IL-10 · Portfolio, Career & Professional Practice", price: "FREE" },
    "il-11-zero-trust-endpoint-defense": { name: "IL-11 · Zero Trust & Endpoint Defense", price: "FREE" },
    "il-12-ai-engineering": { name: "IL-12 · AI Engineering", price: "FREE" },
    "il-13-software-engineering-interview-prep": { name: "IL-13 · Software Engineering Interview Prep", price: "FREE" },
    "il-14-sre-devops-cloud-security-interview-prep": { name: "IL-14 · SRE, DevOps, Cloud & Security Interview Prep", price: "FREE" },
    "il-15-data-engineering-analytics-interview-prep": { name: "IL-15 · Data Engineering & Analytics Interview Prep", price: "FREE" },
    "il-16-machine-learning-ai-engineering": { name: "IL-16 · Machine Learning & AI Engineering", price: "FREE" },
    "il-17-agentic-ai-engineering": { name: "IL-17 · Agentic AI Engineering", price: "FREE" },
    "il-18-technical-leadership-interview-prep": { name: "IL-18 · Technical Leadership Interview Prep", price: "FREE" },
    "il-19-multicloud-devops-ai-bootcamp": { name: "IL-19 · MultiCloud, DevOps & AI Bootcamp", price: "FREE" },
    "il-20-mathematics": { name: "IL-20 · Mathematics for Engineers & Scientists", price: "FREE" },
    "il-21-humanities": { name: "IL-21 · Humanities for Technologists", price: "FREE" },
    "il-22-esoteric-secret-knowledge": { name: "IL-22 · The Deep Library — Esoteric & Secret Knowledge", price: "FREE" },
    "il-23-frontier-knowledge": { name: "IL-23 · The Frontier — Cutting-Edge Research Distilled", price: "FREE" },
    "il-24-zero-trust-assessment-prep-cbt": { name: "IL-24 · Zero-Trust Assessment Prep CBT", price: "FREE" },
    "il-25-cybersecurity-professional-certificate": { name: "IL-25 · Professional Certificate in Cybersecurity", price: "FREE" },
    "il-26-data-analyst-certification-senior-mastery": { name: "IL-26 · Data Analyst Certification & Senior Mastery Bootcamp", price: "FREE" },
    "il-27-it-infrastructure-specialist-zero-trust-mastery": { name: "IL-27 · IT Infrastructure Specialist — Zero Trust Infrastructure Mastery", price: "FREE" },
    "il-28-devsecops-cloud-infrastructure-mastery": { name: "IL-28 · DevSecOps & Cloud Infrastructure — Production Mastery Bootcamp", price: "FREE" },
    "il-29-zero-trust-ai-cybersecurity-mastery": { name: "IL-29 · Zero-Trust CBT with AI — Cybersecurity Mastery Bootcamp", price: "FREE" },
    "il-30-post-quantum-cryptography-quantum-safe": { name: "IL-30 · Post-Quantum Cryptography & Quantum-Safe Engineering", price: "FREE" },
    "il-31-ai-red-teaming-safety-evals": { name: "IL-31 · AI Red-Teaming & Safety Evals Engineering", price: "FREE" },
    "il-32-ai-workflows-responsible-adoption": { name: "IL-32 · AI-Powered Workflows & Responsible Adoption", price: "FREE" },
    "il-48-memetic-warfare-hyperstition": { name: "IL-48 · Memetic Warfare & Hyperstition: How Fictions Become Real", price: "FREE" },
    "il-49-digital-sorcery-culture-engineering": { name: "IL-49 · Digital Sorcery: Psyops, Mind Control, and the Engineering of Culture", price: "FREE" },
    "il-50-schizos-journey-digital-initiation": { name: "IL-50 · The Schizo's Journey: Initiation and Awakening in the Digital Age", price: "FREE" },
    "il-51-sacred-secretion-sexual-transmutation": { name: "IL-51 · The Sacred Secretion: Sexual Transmutation and the Inner Alchemy of the Body", price: "FREE" },
    "il-52-chaos-magick-language-virus": { name: "IL-52 · Chaos Magick and the Language Virus: From Burroughs to the Sigil Age", price: "FREE" },
    "security-plus-gap-sprint": { name: "Security+ Gap Sprint (14-day)", price: "$39" },
    "all-courses": { name: "All Courses Bundle (IL-01–IL-32)", price: "FREE" },
    "bundle-security": { name: "Cybersecurity Track Bundle (5 courses)", price: "FREE" },
    "bundle-programming": { name: "Programming & Languages Track Bundle (6 courses)", price: "FREE" },
    "bundle-interview-prep": { name: "Interview Prep Track Bundle (4 courses)", price: "FREE" },
    "bundle-cloud-devsecops": { name: "Cloud & DevSecOps Track Bundle (3 courses)", price: "FREE" },
    "bundle-foundations-esoteric": { name: "Esoteric Foundations Track Bundle (3 courses)", price: "FREE" },
  };

  var PROVIDERS = [
    {
      id: "stripe",
      title: "Card, Apple Pay, Google Pay & more",
      sub: "Card · Apple Pay · Google Pay · Link · Klarna · Amazon Pay · Cash App Pay — you choose on Stripe's secure page; every method your account offers is presented there.",
    },
    /* Direct wallet (restored 2026-10-30, SOURCED set only): this card
       is rendered ONLY after GET /api/pay/crypto/coins returns at
       least one coin with a live receiving address (see the boot
       fetch) — payments surface law: nothing unlive is shown. */
    {
      id: "direct",
      title: "Crypto — direct wallet",
      sub: "Pay from your own wallet. We show the receiving address and a QR code; you send, paste the transaction hash, and we verify on-chain manually.",
      crypto: true,
    },
    /* Direct PayPal (server rail restored 2026-11-01; card wired
       2026-11-02): rendered ONLY after GET /api/pay/paypal/status
       reports the rail configured (the PAYPAL_* env is planted) —
       the same fail-closed boot pattern as the direct card, so the
       method is never offered before it can actually charge. The
       create call returns PayPal's hosted-checkout URL; Venmo is
       presented to eligible US buyers inside that hosted checkout
       (the site renders no Venmo button of its own). */
    {
      id: "paypal",
      title: "PayPal & Venmo",
      sub: "Pay with your PayPal balance, bank, or card on PayPal's secure page — Venmo is offered there to eligible US buyers.",
      gated: true,
    },
  ];

  var root = document.getElementById("il-root");
  var params = new URLSearchParams(window.location.search);
  /* ?course=<slug> for paywalled courses (paywall page links here);
     ?tier= retained for the legacy prep tiers. */
  var requestedItem = params.get("course") || params.get("tier");
  var itemId = requestedItem || "all-courses";
  var tier = null;
  var isCourseItem = false;
  var unknownItem = false;
  /* ASF-18 / GAP-13 (2026-11-26): the paywall 402 body links here with
     the SHORT course id (?course=il-26), while COURSES is keyed by the
     full slug. A short id must resolve to the COURSES key carrying that
     prefix — never fall through to the bundle substitution below. */
  if (/^il-\d+$/.test(itemId)) {
    var shortPrefix = itemId + "-";
    for (var ck in COURSES) {
      if (Object.prototype.hasOwnProperty.call(COURSES, ck) && ck.indexOf(shortPrefix) === 0) { itemId = ck; break; }
    }
  }
  /* Own-property lookups only, and copy the catalog entry before use:
     a query value such as "__proto__" or "constructor" must never
     resolve through the prototype chain — COURSES["__proto__"] IS
     Object.prototype, and the tier.blurb assignment below would then
     write onto every object on the page (prototype pollution). The
     copy also keeps display edits off the shared catalog objects. */
  /* D-FUNNEL-20261122-0030 (2026-11-22): the Undocumented Lab is part of
     the free catalog (owner total-paywall, 2026-11-04) — its paywall
     checkout link (?course=undocumented-lab-hyperv-pfsense) must buy the
     FREE bootcamp item, never silently fall back to Lifetime FREE. The
     server resolves "bootcamp:<slug>" against assets/bootcamp-slugs.json,
     which now carries this slug. */
  if (itemId === "undocumented-lab-hyperv-pfsense") {
    tier = { name: "The Undocumented Lab — Windows 10 + pfSense on Hyper-V", price: "FREE", blurb: "The Undocumented Lab: the complete hands-on Hyper-V + pfSense lab program — one payment, lifetime access." };
    itemId = "bootcamp:undocumented-lab-hyperv-pfsense";
  } else if (Object.prototype.hasOwnProperty.call(COURSES, itemId)) {
    tier = Object.assign({}, COURSES[itemId]);
    isCourseItem = true;
  } else if (Object.prototype.hasOwnProperty.call(TIERS, itemId)) {
    tier = Object.assign({}, TIERS[itemId]);
  } else if (!requestedItem) {
    itemId = "all-courses";
    tier = Object.assign({}, COURSES[itemId]);
    isCourseItem = true;
  } else {
    /* ASF-18 / GAP-13 (2026-11-26): an explicitly requested item that
       matches nothing (e.g. ?course=il-37 — a gated slug the server
       itself rejects item_invalid) must show an honest error state.
       Silently substituting the FREE bundle would order/charge the
       buyer for a product they never clicked. No order can be created
       from this state: the initial render below routes here instead
       of renderForm(). */
    unknownItem = true;
    tier = { name: "Course not found", price: "—", blurb: "" };
  }
  if (isCourseItem) tier.blurb = "A full Interstitium Labs course: the complete interactive CBT with all modules, labs, and the Noah AI tutor.";
  /* A3 / F5 (2026-11-05): the Sprint is NOT a full course — bounded
     terms only, never the lifetime course blurb above. */
  if (itemId === "security-plus-gap-sprint") tier.blurb = "A 14-day sprint through the CompTIA Security+ (SY0-701) program: the Day 1 timed diagnostic (40 items, 60 minutes) with a scored verdict and gap map, 14 days of gap-ordered work in the program with Noah AI and Genesis AI, and the Day 14 diagnostic re-take with your domain-by-domain delta. Sprint access only — this is not the full program and ends after 14 days. No exam voucher. No pass guarantee.";
  /* 2026-10-25 (owner order): IL-24 is paid like every other course —
     the 2026-10-21 free redirect is revoked; checkout proceeds normally. */
  /* AUDIT FIX 2026-10-21: legacy tier ids buy the bundle, at bundle price. */
  if (!isCourseItem && TIERS[itemId]) itemId = "all-courses";

  /* ORDER BUMP map (conversion plays, 2026-11-08): display mirror of
     the server pairs in payment-routes.js — the checkbox renders only
     for a base item with a legal bump; the SERVER re-validates the
     pair and prices the swap (display prices here are never charged).
       course in a track -> that track's FREE bundle ("bundle-upgrade")
       track bundle      -> FREE Lifetime All-Access ("lifetime-upgrade")
     The bump price shown is the higher tier's full price — the honest
     "upgrade" framing: one payment at the higher tier instead of the
     lower tier's price, i.e. only the difference more than the base. */
  var BUMP_FOR_COURSE = {
    "il-06-cybersecurity-secure-engineering": "bundle-security",
    "il-11-zero-trust-endpoint-defense": "bundle-security",
    "il-25-cybersecurity-professional-certificate": "bundle-security",
    "il-29-zero-trust-ai-cybersecurity-mastery": "bundle-security",
    "il-30-post-quantum-cryptography-quantum-safe": "bundle-security",
    "il-03-programming-language-forge": "bundle-programming",
    "il-08-algorithms-compilers-distributed-formal": "bundle-programming",
    "il-12-ai-engineering": "bundle-programming",
    "il-16-machine-learning-ai-engineering": "bundle-programming",
    "il-17-agentic-ai-engineering": "bundle-programming",
    "il-32-ai-workflows-responsible-adoption": "bundle-programming",
    "il-13-software-engineering-interview-prep": "bundle-interview-prep",
    "il-14-sre-devops-cloud-security-interview-prep": "bundle-interview-prep",
    "il-15-data-engineering-analytics-interview-prep": "bundle-interview-prep",
    "il-18-technical-leadership-interview-prep": "bundle-interview-prep",
    "il-05-cloud-devsecops-platform-sre": "bundle-cloud-devsecops",
    "il-19-multicloud-devops-ai-bootcamp": "bundle-cloud-devsecops",
    "il-28-devsecops-cloud-infrastructure-mastery": "bundle-cloud-devsecops",
    "il-01-esoteric-foundations": "bundle-foundations-esoteric",
    "il-21-humanities": "bundle-foundations-esoteric",
    "il-22-esoteric-secret-knowledge": "bundle-foundations-esoteric",
  };
  function bumpOffer() {
    /* TRIPWIRE BUMP (conversion research item #7, 2026-11-08): the
       $39 Security+ Gap Sprint bumps to its source program's full
       FREE course ("course-upgrade" — the server validates this pair
       in payment-routes.js and resolves the bootcamp item against the
       slug registry; display values here are never charged). The diff
       is the honest FREE − $39 = $210 more than the Sprint alone, in
       the same one-payment-at-the-higher-tier shape as the bumps
       below; no $39 credit is applied or promised (OD1). */
    if (itemId === "security-plus-gap-sprint") {
      return { id: "course-upgrade", target: "bootcamp:comptia-security-plus", name: "CompTIA Security+ (full program)", price: "FREE", diff: "FREE" };
    }
    if (Object.prototype.hasOwnProperty.call(BUMP_FOR_COURSE, itemId)) {
      var b = COURSES[BUMP_FOR_COURSE[itemId]];
      return { id: "bundle-upgrade", target: BUMP_FOR_COURSE[itemId], name: b.name, price: b.price, diff: "FREE" };
    }
    if (itemId.indexOf("bundle-") === 0 && Object.prototype.hasOwnProperty.call(COURSES, itemId)) {
      return { id: "lifetime-upgrade", target: "all-courses", name: COURSES["all-courses"].name, price: "FREE", diff: "FREE" };
    }
    return null;
  }

  var state = {
    provider: "stripe",
    email: "",
    busy: false,
    bump: false,
    /* Direct rail: coins come from GET /api/pay/crypto/coins at boot
       (sourced + resolvable only). Empty = the direct card never
       renders. coin = the selected coin code. */
    coins: [],
    coin: null,
    /* PayPal rail: true only after GET /api/pay/paypal/status reports
       configured at boot. false = the PayPal card never renders. */
    paypal: false,
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showLoading(msg) {
    root.innerHTML =
      '<div class="il-state" role="status"><div class="il-spinner" aria-hidden="true"></div>' +
      "<p>" + esc(msg || "Working…") + "</p></div>";
  }

  function friendlyError(code, detail) {
    var map = {
      provider_unavailable:
        "NOT_LIVE:This payment method isn't available. Please try another method, or reach us through the support page at /support/ and we'll sort it out.",
      payments_not_configured:
        "NOT_LIVE:Checkout hit a snag on our side — your card was not charged. Please reach us through the support page at /support/ and we'll complete your enrollment directly.",
      store_unavailable:
        "Our order store is temporarily unreachable. Please wait a minute and try again.",
      provider_error:
        "The payment provider returned an error. Please try again, or choose a different method.",
      email_invalid: "That email doesn't look right — check it and try again. Checkout starts with your email so your receipt, course access, and any open-checkout reminder reach you.",
      bad_json: "Something went wrong preparing your order. Please reload and try again.",
      coin_invalid:
        "That coin isn't accepted. Please pick one of the coins listed, or pay by card.",
      item_unknown:
        "NOT_LIVE:We couldn't find the course in that checkout link, so no order has been started and nothing was charged. Please pick your course from the enrollment page, or reach us through the support page at /support/ and we'll complete your enrollment directly.",
      coin_address_missing:
        "NOT_LIVE:That coin can't receive payments right now. Please pick another coin or pay by card, or reach us through the support page at /support/ and we'll sort it out.",
    };
    var v = map[code] || "Something went wrong. Please try again.";
    if (detail && code !== "provider_unavailable") v += " (" + detail + ")";
    return v;
  }

  function showError(code, detail, retry) {
    var f = friendlyError(code, detail);
    var notLive = f.indexOf("NOT_LIVE:") === 0;
    var msg = notLive ? f.slice("NOT_LIVE:".length) : f;
    var html =
      '<div class="' + (notLive ? "il-notlive" : "il-error") + '" role="alert">' +
      (notLive ? "" : '<p class="il-error__title">Payment couldn\u2019t start</p>') +
      '<p class="' + (notLive ? "" : "il-error__msg") + '">' + esc(msg) + "</p>" +
      (notLive
        ? '<a class="il-btn" href="/enroll/">Back to enrollment</a>'
        : '<button class="il-error__retry" id="il-retry" type="button">Try again</button>') +
      "</div>";
    root.innerHTML = html;
    if (!notLive) {
      var b = document.getElementById("il-retry");
      if (b) b.addEventListener("click", retry || renderForm);
    }
  }

  function providerCards() {
    return PROVIDERS.filter(function (p) {
      /* The direct card exists only when the coins endpoint served at
         least one receivable coin, and the PayPal card only when the
         status probe reported the rail configured (fail closed — see
         the boot fetches). */
      return (!p.crypto || state.coins.length > 0) && (!p.gated || state.paypal);
    }).map(function (p) {
      var on = state.provider === p.id;
      return (
        '<button type="button" class="il-provider" data-provider="' + p.id + '" aria-pressed="' + on + '">' +
        '<span class="il-provider__radio" aria-hidden="true"></span>' +
        '<span><span class="il-provider__title">' + esc(p.title) + "</span>" +
        '<span class="il-provider__sub" style="display:block">' + esc(p.sub) + "</span></span>" +
        "</button>"
      );
    }).join("");
  }

  /* Coin picker for the direct rail — rendered from state.coins, which
     the server populated with sourced, receivable coins only. */
  function coinGrid() {
    return state.coins.map(function (c) {
      var on = state.coin === c.code;
      return (
        '<button type="button" class="il-coin" data-coin="' + esc(c.code) + '" aria-pressed="' + on + '">' +
        '<span class="il-coin__code">' + esc(c.code) + "</span>" +
        '<span class="il-coin__name">' + esc(c.name) + "</span>" +
        "</button>"
      );
    }).join("");
  }

  function selectedCoin() {
    for (var i = 0; i < state.coins.length; i++) {
      if (state.coins[i].code === state.coin) return state.coins[i];
    }
    return null;
  }

  function bumpBlock() {
    var offer = bumpOffer();
    if (!offer) return "";
    return (
      '<div class="il-field"><label class="il-bump" style="display:flex;gap:.6rem;align-items:flex-start;border:1px solid rgba(201,162,39,.45);border-radius:.75rem;padding:.85rem 1rem;cursor:pointer">' +
      '<input type="checkbox" id="il-bump" ' + (state.bump ? "checked" : "") + ' style="margin-top:.2rem"/>' +
      '<span><strong>Upgrade to ' + esc(offer.name) + " — " + esc(offer.price) + " total</strong>" +
      '<span style="display:block;font-size:.85rem;opacity:.85">One checkbox, ' + esc(offer.diff) + ' more than this item alone — the full higher tier instead, same one-time lifetime terms. The server applies the upgrade; nothing is added silently.</span></span>' +
      "</label></div>"
    );
  }

  function renderForm() {
    var offer = bumpOffer();
    var payPrice = state.bump && offer ? offer.price : tier.price;
    var html =
      '<section class="il-card" aria-label="Order summary"><div class="il-order">' +
      "<div><h2 class='il-order__tier'>" + esc(state.bump && offer ? offer.name : tier.name) + "</h2>" +
      '<p class="il-order__blurb">' + esc(tier.blurb) + "</p></div>" +
      '<div><span class="il-order__price">' + esc(payPrice) + '</span><span class="il-order__per">one-time · USD</span></div>' +
      "</div></section>" +
      /* Instalment framing slot (conversion plays, 2026-11-08): filled
         ONLY by the capability probe in enroll/checkout.html when the
         Stripe account reports a BNPL method enabled AND this order's
         total is FREE or FREE. Empty = no instalment claim is made. */
      '<p class="il-hint" id="il-installments" hidden></p>' +
      '<form id="il-form" novalidate>' +
      /* TWO-STEP CHECKOUT (conversion plays, 2026-11-08; research §8):
         Step 1 = email. The email is REQUIRED here (it was optional
         pre-plays): it is captured to /api/lead (source checkout-step1)
         AND carried on the order, so an abandoned payment step can be
         emailed — the abandon flow's whole premise. Step 2 = the
         payment method + the hosted Stripe page, unchanged. */
      '<p class="il-label" style="margin:0 0 .35rem">Step 1 of 2 — your email</p>' +
      '<div class="il-field"><label class="il-label" for="il-email">' + "Email for your receipt and course access" + '</label>' +
      '<input class="il-input" id="il-email" name="email" type="email" required autocomplete="email" inputmode="email" placeholder="you@example.com" value="' + esc(state.email) + '"/>' +
      '<p class="il-hint">Step 2 is payment, on the next screen. If you stop before paying, we email this address your open checkout — no charge is ever made without the payment step.</p></div>' +
      bumpBlock() +
      '<p class="il-label" style="margin:0 0 .35rem">Step 2 of 2 — payment method</p>' +
      '<div class="il-field"><span class="il-label" id="il-paywith">Pay with</span>' +
      '<div class="il-providers" role="group" aria-labelledby="il-paywith">' + providerCards() + "</div></div>" +
      (state.provider === "direct"
        ? '<div class="il-field"><span class="il-label" id="il-coinlabel">Coin</span>' +
          '<div class="il-coins" role="group" aria-labelledby="il-coinlabel">' + coinGrid() + "</div>" +
          (selectedCoin()
            ? '<p class="il-hint">Network: ' + esc(selectedCoin().network) + " — " + esc(selectedCoin().network_note) + "</p>"
            : "") +
          "</div>"
        : "") +
      '<button class="il-pay" id="il-paybtn" type="submit">' +
      (state.provider === "direct" ? "Show payment address" : "Pay " + esc(payPrice)) + "</button>" +
      /* V-3 (2026-10-21, G3): checkout reassurance line (copy only, no link). */
      '<p class="il-secure">Every purchase is backed by the same teaching as the Zero Trust prep course.</p>' +
      (state.provider === "direct"
        ? '<p class="il-secure">Direct crypto is verified on-chain by our team — no automatic confirmation, no custodial wallet service in between.</p>'
        : state.provider === "paypal"
          ? '<p class="il-secure">Secured by PayPal. Interstitium Labs never sees your PayPal credentials.</p>'
          : '<p class="il-secure">Secured by Stripe. Interstitium Labs never sees your card number.</p>') +
      "</form>";
    root.innerHTML = html;

    var form = document.getElementById("il-form");
    form.addEventListener("submit", onSubmit);

    var bumpBox = document.getElementById("il-bump");
    if (bumpBox) {
      bumpBox.addEventListener("change", function () {
        state.bump = !!bumpBox.checked;
        renderForm();
      });
    }

    root.querySelectorAll("[data-provider]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.provider = b.getAttribute("data-provider");
        renderForm();
      });
    });
    root.querySelectorAll("[data-coin]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.coin = b.getAttribute("data-coin");
        renderForm();
      });
    });
  }


  async function onSubmit(ev) {
    ev.preventDefault();
    if (state.busy) return;
    var emailInput = document.getElementById("il-email");
    /* TWO-STEP CHECKOUT (conversion plays, 2026-11-08): step 1 makes
       the email REQUIRED — superseding V-4's optional-email rule for
       this form — because the abandon flow can only email an address
       the buyer actually gave. The format check gives a field-level
       error and keeps the typed value (never a dead end: the field
       stays on screen with its hint). On submit the address is ALSO
       captured via /api/lead (source checkout-step1, consent = the
       act of checking out — the lead record's consent flag documents
       that this address was given for order communications; the drip
       sender's suppression model applies to it identically). The
       capture is best-effort and never blocks the payment step. */
    state.email = (emailInput.value || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) {
      showError("email_invalid", "checkout now starts with your email", renderForm);
      return;
    }
    try {
      fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: state.email, source: "checkout-step1", consent: true, referrer: window.location.href }),
        keepalive: true,
      }).catch(function () {});
    } catch (e) { /* capture is best-effort; payment proceeds */ }
    state.busy = true;
    showLoading("Creating your secure order…");
    var provider = state.provider;
    var payload = { provider: provider, item: itemId };
    /* ORDER BUMP (conversion plays, 2026-11-08): forward the buyer's
       checkbox choice; the server validates the pair and prices the
       swap — an unchecked box sends nothing. */
    if (state.bump) {
      var offer2 = bumpOffer();
      if (offer2) payload.bump = offer2.id;
    }
    if (provider === "direct") {
      if (!state.coin) {
        state.busy = false;
        showError("coin_invalid", "", renderForm);
        return;
      }
      payload.coin = state.coin;
    }
    if (state.email) payload.email = state.email;
    /* REFERRAL V1 (Lane R): forward the referral code Lane S's
       il-analytics.js persists from ?ref= into localStorage `il_ref`.
       Attribution only — the server validates the code and the price
       never depends on it. Absent/blocked storage simply omits it. */
    try {
      var ilRef = window.localStorage.getItem("il_ref");
      if (ilRef) {
        ilRef = String(ilRef).trim();
        /* AFFILIATE PROGRAM (2026-11-08, spec §(b)): affiliate codes
           ride a 60-day last-click window — il-analytics stamps
           il_ref_at when an affiliate landing persists the code; a
           code older than the window is omitted here. REFERRAL V1
           codes are not windowed. */
        if (/^aff_/.test(ilRef)) {
          var ilRefAt = Number(window.localStorage.getItem("il_ref_at") || 0);
          if (ilRefAt && (Date.now() - ilRefAt) > 60 * 86400000) ilRef = "";
        }
        if (ilRef) payload.ref = ilRef;
      }
    } catch (e) { /* storage unavailable — checkout proceeds unattributed */ }
    /* Meta match identifiers (pixel-fix 2026-11-08): forward the
       _fbp/_fbc cookies so the order record carries them for the
       server-side Purchase CAPI's user_data. Absent cookies omit. */
    try {
      var ckP = document.cookie || "";
      var mFbpP = ckP.match(/(?:^|;\s*)_fbp=([^;]+)/);
      var mFbcP = ckP.match(/(?:^|;\s*)_fbc=([^;]+)/);
      if (mFbpP) payload.fbp = decodeURIComponent(mFbpP[1]);
      if (mFbcP) payload.fbc = decodeURIComponent(mFbcP[1]);
    } catch (e) { /* cookies unavailable — checkout proceeds unmatched */ }
    if (window.ILAnalytics) window.ILAnalytics.track("checkout_start", { provider: provider, item: itemId });
    var res, data;
    try {
      res = await fetch("/api/pay/create", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      data = await res.json().catch(function () { return null; });
    } catch (e) {
      state.busy = false;
      showError("network", "network_unreachable", renderForm);
      return;
    }
    state.busy = false;
    if (!res.ok || !data || !data.ok) {
      var code = (data && data.error) || "provider_error";
      var hint = (data && data.hint) || "";
      if (hint === "payments_not_configured") code = "provider_unavailable";
      showError(code, (data && data.detail) || "", renderForm);
      return;
    }
    if (data.redirect_url) {
      window.location.href = data.redirect_url;
      return;
    }
    if (provider === "direct" && data.direct) {
      renderDirect(data);
      return;
    }
    showError("provider_error", "unexpected_response", renderForm);
  }

  function copyText(text, btn) {
    function done() {
      var old = btn.textContent;
      btn.textContent = "Copied ✓";
      setTimeout(function () { btn.textContent = old; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }

  function renderQr(el, text) {
    if (!el) return;
    el.innerHTML = "";
    try {
      // vendored qrcode-generator (MIT, Kazuhiko Arase), loaded via vendor/qrcode.js
      var qr = qrcode(0, "M");
      qr.addData(text);
      qr.make();
      el.innerHTML = qr.createImgTag(6, 8);
    } catch (e) {
      el.innerHTML = '<p class="il-hint">QR unavailable — copy the address above.</p>';
    }
  }

  /* Direct-wallet panel: the server returns the receiving address, its
     network, and the QR payload for the coin the buyer picked. The
     network note is shown verbatim — for XDC it is the guard against
     sending on the wrong chain. After sending, the buyer pastes the
     tx hash (and optionally the sending address, which the server
     sanctions-screens) and the order goes to manual review. */
  function renderDirect(data) {
    var d = data.direct;
    var coinName = data.coin_name || data.coin;
    var emailLine = state.email
      ? "your receipt and course access follow by email at <strong>" + esc(state.email) + "</strong>"
      : "keep your order id below — your receipt and course access follow once we verify";
    var html =
      '<section class="il-card il-direct" aria-label="Direct wallet payment">' +
      "<h2 class='il-order__tier'>Pay with " + esc(coinName) + "</h2>" +
      '<p class="il-hint">Network: <strong>' + esc(d.network || "") + "</strong></p>" +
      '<div class="il-qr" id="il-qr" role="img" aria-label="QR code for the receiving address"></div>' +
      '<p class="il-hint">Receiving address</p>' +
      '<p class="il-addr">' + esc(d.address) + "</p>" +
      '<button class="il-copy" type="button" data-copy="' + esc(d.address) + '">Copy address</button>' +
      '<p class="il-order__price" style="margin:0.6rem 0 0">' + esc(tier.price) + ' <span style="font-size:0.75rem;color:var(--il-muted)">USD-equivalent in ' + esc(data.coin) + "</span></p>" +
      '<p class="il-wait">Send the USD-equivalent of <strong>' + esc(tier.price) + "</strong> in " + esc(data.coin) +
      " to the address above. <strong>" + esc(d.network_note || "") + "</strong>" +
      " Direct payments are verified by our team — " + emailLine + ".</p>" +
      '<p class="il-hint">Order <span style="font-family:monospace">' + esc(data.order_id) + "</span> · status: awaiting payment</p>" +
      '<form id="il-txform">' +
      '<div class="il-field"><label class="il-label" for="il-txhash">Transaction hash — after you send</label>' +
      '<input class="il-input" id="il-txhash" name="txhash" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="Paste the on-chain transaction hash" style="font-family:monospace"/>' +
      '<p class="il-hint">Direct crypto has no automatic confirmation. Paste the hash and we verify the transfer on-chain manually.</p></div>' +
      '<div class="il-field"><label class="il-label" for="il-fromaddr">Your sending address (optional)</label>' +
      '<input class="il-input" id="il-fromaddr" name="from_address" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="The wallet address you sent from" style="font-family:monospace"/>' +
      '<p class="il-hint">Optional — speeds up verification. Sending addresses are screened against sanctions lists.</p></div>' +
      '<button class="il-pay" id="il-txbtn" type="submit">I sent it — record transaction</button>' +
      '<p class="il-hint" id="il-txstatus" role="status"></p>' +
      "</form>" +
      "</section>";
    root.innerHTML = html;
    renderQr(document.getElementById("il-qr"), d.qr_payload || d.address);
    root.querySelectorAll("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () { copyText(b.getAttribute("data-copy"), b); });
    });
    var txform = document.getElementById("il-txform");
    if (txform) {
      txform.addEventListener("submit", function (ev) { submitTx(ev, data.order_id); });
    }
  }

  function friendlyTxError(code) {
    var map = {
      tx_hash_invalid:
        "That doesn't look like a transaction hash — paste the full hash from your wallet.",
      tx_already_submitted:
        "A transaction hash was already recorded for this order. If you sent a replacement, reach us through the support page at /support/ with your order id.",
      already_paid: "This order is already paid.",
      sanctions_blocked:
        "This transaction can't be accepted. If you believe this is a mistake, reach us through the support page at /support/ with your order id.",
      not_found: "Order not found — please reload the checkout page and start again.",
    };
    return map[code] || "Couldn't record the transaction. Please try again.";
  }

  async function submitTx(ev, orderId) {
    ev.preventDefault();
    var input = document.getElementById("il-txhash");
    var fromInput = document.getElementById("il-fromaddr");
    var status = document.getElementById("il-txstatus");
    var btn = document.getElementById("il-txbtn");
    if (!input || !status || !btn) return;
    var tx = (input.value || "").trim();
    if (!/^[A-Za-z0-9]{16,160}$/.test(tx)) {
      status.textContent = friendlyTxError("tx_hash_invalid");
      return;
    }
    var payload = { order: orderId, tx_hash: tx };
    var from = fromInput ? (fromInput.value || "").trim() : "";
    if (from) payload.from_address = from;
    btn.disabled = true;
    status.textContent = "Recording…";
    try {
      var res = await fetch("/api/pay/tx-submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      var data = await res.json().catch(function () { return null; });
      if (!res.ok || !data || !data.ok) {
        status.textContent = friendlyTxError((data && data.error) || "provider_error");
        btn.disabled = false;
        return;
      }
      status.textContent = state.email
        ? "Recorded. Our team verifies the transfer on-chain manually — your receipt and course access follow by email at " + state.email + "."
        : "Recorded. Our team verifies the transfer on-chain manually — keep your order id for follow-up.";
      input.disabled = true;
      if (fromInput) fromInput.disabled = true;
      btn.disabled = true;
    } catch (e) {
      status.textContent = "Network error — please try again.";
      btn.disabled = false;
    }
  }

  /* ASF-18 / GAP-13: an unmatched explicit item renders the honest
     error state instead of the order form — no order can be created. */
  if (unknownItem) {
    showError("item_unknown", "", null);
  } else {
    renderForm();
  }
  /* PayPal rail boot (2026-11-02): fetch the configured probe. Only a
     configured response adds the PayPal provider card (the form
     re-renders if it is still on screen); any failure leaves checkout
     exactly as it was — no dead PayPal UI. */
  fetch("/api/pay/paypal/status")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (j && j.ok && j.configured) {
        state.paypal = true;
        if (!state.busy && document.getElementById("il-form")) renderForm();
      }
    })
    .catch(function () {});
  /* Direct rail boot (2026-10-30): fetch the receivable coin list.
     Only a non-empty response adds the direct provider card (the form
     re-renders if it is still on screen); any failure leaves checkout
     exactly as it was — card-only, no dead crypto UI. */
  fetch("/api/pay/crypto/coins")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (j && j.ok && Array.isArray(j.coins) && j.coins.length > 0) {
        state.coins = j.coins;
        if (!state.coin) state.coin = j.coins[0].code;
        if (!state.busy && document.getElementById("il-form")) renderForm();
      }
    })
    .catch(function () {});
  /* F-9 (2026-10-24): checkout_view fires once at page load so pre-submit
     abandonment is measurable. checkout_start keeps its historical
     meaning (payment-creation attempt, at form submit, in onSubmit) —
     the two events are distinct funnel steps, never merged. */
  /* WS-B Break 1 fix (2026-10-28): this script loads SYNCHRONOUSLY while
     il-analytics.js is DEFERRED, so window.ILAnalytics was still undefined
     at IIFE execution and the guarded track below silently never fired —
     checkout_view recorded 0 on every day of the funnel flight despite
     real checkout page views. Deferred scripts execute before
     DOMContentLoaded, so firing on DOMContentLoaded (or immediately if
     parsing already finished) makes the event reachable. */
  function fireCheckoutView() {
    if (window.ILAnalytics) window.ILAnalytics.track("checkout_view", { item: itemId });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fireCheckoutView);
  } else {
    fireCheckoutView();
  }
})();
