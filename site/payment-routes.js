/**
 * Interstitium Labs — payment layer (Stripe + direct crypto for the
 * SOURCED coin set since 2026-10-30).
 *
 * BUNDLE RECIPE (verified 2026-10-22, audit M2-2; four-part form
 * restored 2026-10-30): the live worker module is a plain concatenation
 * — THIS file first, then docs/sanctions-data.js, then
 * docs/address-validation.js, then docs/_worker.js — with the
 * `import { handlePay }` line and the _worker.js file header stripped
 * at bundle time. There is NO wrangler relative import of this file:
 * the sources share one scope, and top-level function declarations
 * hoist across the seams (_worker.js calls this file's safeEqual; this
 * file calls _worker.js helpers such as guardedFetch, readSession,
 * getCookie and verifyEntitlementToken at request time only — nothing
 * in this file's top-level evaluation may call across a seam).
 * sanctions-data.js + address-validation.js were archived out of the
 * bundle on 2026-10-22 and restored to docs/ on 2026-10-30 with the
 * direct rail, so the OFAC screen (screenAddress over SDN_ADDR) is
 * live in the bundle again.
 *
 * Providers:
 *   stripe — Checkout Sessions (cards + Apple Pay + Google Pay via Stripe
 *            Checkout automatically). Webhook: checkout.session.*,
 *            charge.refunded, refund.* (HMAC-verified, fail-closed).
 *   direct — direct-wallet crypto for the SOURCED coin set only (ETH,
 *            USDC, QNT, XDC, XMR — see CRYPTO_COINS below; owner wire-up
 *            order 2026-10-30 + designation decision 2026-10-30).
 *            Orders carry a public receiving address + QR payload; the
 *            buyer submits the on-chain tx hash (POST /api/pay/tx-submit)
 *            and confirmation is manual review by the owner. A coin with
 *            no sourced address fails closed (503 coin_address_missing)
 *            and never appears on any surface. BTC, XRP, XLM, ADA, ALGO,
 *            HBAR and IOTA have no sourced address anywhere and stay
 *            DARK: unlisted, unselectable, rejected by the API.
 *   PayPal and NOWPayments stay REMOVED (owner order 2026-10-21,
 *   archived 2026-10-22 to .work/archive-20261022/retired-payment-rails.js).
 *   NOWPayments' own "crypto" availability on the Stripe account was
 *   verified false on 2026-10-30 and it is not restored.
 *
 * Storage: order + entitlement records live in the IL_ACCOUNTS KV binding
 * under `pay:` key prefixes. When no KV binding is present (local test),
 * an in-memory Map is used instead — documented as NOT durable;
 * production requires IL_ACCOUNTS.
 *
 * Secrets: every SECRET is read from env at request time. No key,
 * token, or webhook secret is hardcoded anywhere in this file. The one
 * deliberate exception is a PUBLIC receiving address (EVM_RECEIVING_
 * ADDRESS in the direct-rail section): a public address is published
 * by design — it appears in the enmanuelmejia.crypto public records —
 * and receiving funds to it requires no secret. The XMR receiving
 * address is NOT in source: it is read from the WALLET_XMR worker
 * secret at request time, exactly as wired 2026-10-13.
 * Required env (see PAYMENTS-SETUP.md):
 *   STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
 *   WALLET_XMR          (Monero receiving address for the direct rail)
 *   ENTITLEMENT_SECRET  (HMAC key for the il_entitlement cookie — REQUIRED for the paywall)
 *   ADMIN_TOKEN         (break-glass Bearer for the manual admin-confirm hook)
 *
 * After ANY paid order, the client calls POST /api/pay/entitlement to
 * receive the signed il_entitlement cookie the course paywall checks.
 * Since 2026-10-22 (audit S-8) minting is bound to proof, not the bare
 * order id: the Stripe return handler sets a short-lived signed proof
 * cookie after server-side paid verification, and handleEntitlement
 * accepts that cookie or a signed-in session matching the order email.
 */

"use strict";

/* ---------------- catalog: server-side price authority ---------------- */
/* Client-submitted amounts are NEVER trusted; the item id maps to a price
   here. Tiers mirror docs/enroll/config.js publishable prices. */

/* 2026-10-21 (G3 integrator, audit NOTES §2): the legacy tier items
   (prep-sprint $149 / devsecops-mastery $499 / full-academy $799) are
   RETIRED server-side — a crafted POST to /api/pay/create can no longer
   buy at retired prices. ITEMS is populated below from COURSES plus the
   all-courses bundle only. */
var ITEMS = {};

/* ---------------- course paywall pricing (2026-10-08) ---------------- */
/* PAYWALL_CONFIG — RESEARCHED PRICES (market analysis 2026-10-08).
   $249/course: below CompTIA CertMaster Learn ($599 list), below premium
   third-party bundles ($349), far above discount-marketplace impulse pricing
   ($15-30 video-only);
   buys 400+ honest hours of interactive sim content per course — a depth no
   competitor sells at consumer prices. Accessible for a price-sensitive
   audience (career changers, students), credible for the depth.
   $999 bundle: the catalog is 37 courses, all of them paid; the 32 on
   sale today total $7,968 bought singly ($9,213 at the full 37); $999
   is ~= 87% off today's purchasable total
   ("everything for the price of 4 courses"). Positioned below OffSec Learn
   One ($2,749/yr) and HTB Academy Gold ($1,400/yr), above mass-market subs
   (TCM $300/yr, DataCamp ~$165-330/yr) — premium, one-time lifetime, no
   subscription tier (solo operator; keep it operable).
   2026-10-25 (owner order): IL-24 is gated and purchasable like every
   other course — the Zero Trust free exception is revoked; the
   Undocumented Lab bootcamp is the estate's only free item. */
var PAYWALL_CONFIG = {
  default_course_price_cents: 24900, // $249 per course (researched 2026-10-08)
  all_courses_bundle_cents: 99900,   // $999 all-access bundle (researched 2026-10-08)
};

/* CANONICAL SOURCE (audit M2-3): the source of truth for the course
   catalog is university/curriculum-sequence.json (served from
   docs/university/data/). This COURSES list and _worker.js's OG_PROFILES,
   GATED_COURSE_SLUGS and PAYWALL_COURSE_NAMES are hand-maintained mirrors
   of it — keep the slug sets in sync by hand until a bundle-time
   generation step exists. IL-24 is present here and in OG_PROFILES /
   PAYWALL_COURSE_NAMES AND in GATED_COURSE_SLUGS — gated and
   purchasable since 2026-10-25 (owner order, paywall-all). IL-32 is staged-not-live and is deliberately absent from
   ALL four lists until its integration deploy. Cross-checked 2026-10-22
   (Lane A2): COURSES == OG_PROFILES == PAYWALL_COURSE_NAMES (IL-01..31);
   GATED == the same set, plus one non-course slug
   ("il-build-content") that has no catalog counterpart — reported in
   the lane log, not edited here. */
var COURSES = [
  { slug: "il-01-esoteric-foundations", code: "IL-01", title: "Esoteric Foundations" },
  { slug: "il-02-mathematical-maturity-engine", code: "IL-02", title: "Mathematical Maturity Engine" },
  { slug: "il-03-programming-language-forge", code: "IL-03", title: "Programming Language Forge" },
  { slug: "il-04-systems-linux-windows-networks", code: "IL-04", title: "Systems, Linux, Windows & Networks" },
  { slug: "il-05-cloud-devsecops-platform-sre", code: "IL-05", title: "Cloud, DevSecOps, Platform & SRE" },
  { slug: "il-06-cybersecurity-secure-engineering", code: "IL-06", title: "Cybersecurity & Secure Engineering" },
  { slug: "il-07-data-engineering-analytics-ai", code: "IL-07", title: "SQL, Data Engineering, Analytics & AI" },
  { slug: "il-08-algorithms-compilers-distributed-formal", code: "IL-08", title: "Algorithms, Compilers, Distributed & Formal" },
  { slug: "il-09-adaptive-certification-command", code: "IL-09", title: "Adaptive Certification Command" },
  { slug: "il-10-portfolio-career-professional-practice", code: "IL-10", title: "Portfolio, Career & Professional Practice" },
  { slug: "il-11-zero-trust-endpoint-defense", code: "IL-11", title: "Zero Trust & Endpoint Defense" },
  { slug: "il-12-ai-engineering", code: "IL-12", title: "AI Engineering" },
  { slug: "il-13-software-engineering-interview-prep", code: "IL-13", title: "Software Engineering Interview Prep" },
  { slug: "il-14-sre-devops-cloud-security-interview-prep", code: "IL-14", title: "SRE, DevOps, Cloud & Security Interview Prep" },
  { slug: "il-15-data-engineering-analytics-interview-prep", code: "IL-15", title: "Data Engineering & Analytics Interview Prep" },
  { slug: "il-16-machine-learning-ai-engineering", code: "IL-16", title: "Machine Learning & AI Engineering" },
  { slug: "il-17-agentic-ai-engineering", code: "IL-17", title: "Agentic AI Engineering" },
  { slug: "il-18-technical-leadership-interview-prep", code: "IL-18", title: "Technical Leadership Interview Prep" },
  { slug: "il-19-multicloud-devops-ai-bootcamp", code: "IL-19", title: "MultiCloud, DevOps & AI Bootcamp" },
  { slug: "il-20-mathematics", code: "IL-20", title: "Mathematics for Engineers & Scientists" },
  { slug: "il-21-humanities", code: "IL-21", title: "Humanities for Technologists" },
  { slug: "il-22-esoteric-secret-knowledge", code: "IL-22", title: "The Deep Library — Esoteric & Secret Knowledge" },
  { slug: "il-23-frontier-knowledge", code: "IL-23", title: "The Frontier — Cutting-Edge Research Distilled" },
  { slug: "il-24-zero-trust-assessment-prep-cbt", code: "IL-24", title: "IL-24 · Zero-Trust Assessment Prep CBT" },
  { slug: "il-25-cybersecurity-professional-certificate", code: "IL-25", title: "IL-25 · Professional Certificate in Cybersecurity" },
  { slug: "il-26-data-analyst-certification-senior-mastery", code: "IL-26", title: "IL-26 · Data Analyst Certification & Senior Mastery Bootcamp" },
  { slug: "il-27-it-infrastructure-specialist-zero-trust-mastery", code: "IL-27", title: "IT Infrastructure Specialist — Zero Trust Infrastructure Mastery" },
  { slug: "il-28-devsecops-cloud-infrastructure-mastery", code: "IL-28", title: "DevSecOps & Cloud Infrastructure — Production Mastery Bootcamp" },
  { slug: "il-29-zero-trust-ai-cybersecurity-mastery", code: "IL-29", title: "Zero-Trust CBT with AI — Cybersecurity Mastery Bootcamp" },
  { slug: "il-30-post-quantum-cryptography-quantum-safe", code: "IL-30", title: "Post-Quantum Cryptography & Quantum-Safe Engineering" },
  { slug: "il-31-ai-red-teaming-safety-evals", code: "IL-31", title: "AI Red-Teaming & Safety Evals Engineering" },
  { slug: "il-32-ai-workflows-responsible-adoption", code: "IL-32", title: "AI-Powered Workflows & Responsible Adoption" },
  { slug: "il-48-memetic-warfare-hyperstition", code: "IL-48", title: "Memetic Warfare & Hyperstition: How Fictions Become Real" },
  { slug: "il-49-digital-sorcery-culture-engineering", code: "IL-49", title: "Digital Sorcery: Psyops, Mind Control, and the Engineering of Culture" },
  { slug: "il-50-schizos-journey-digital-initiation", code: "IL-50", title: "The Schizo's Journey: Initiation and Awakening in the Digital Age" },
  { slug: "il-51-sacred-secretion-sexual-transmutation", code: "IL-51", title: "The Sacred Secretion: Sexual Transmutation and the Inner Alchemy of the Body" },
  { slug: "il-52-chaos-magick-language-virus", code: "IL-52", title: "Chaos Magick and the Language Virus: From Burroughs to the Sigil Age" }
];

for (var ci = 0; ci < COURSES.length; ci++) {
  var c0 = COURSES[ci];
  /* 2026-10-25 (owner order, paywall-all): IL-24 is sellable at the
     standard $249 course price like every other course — the 2026-10-21
     never-sellable skip is revoked together with its free status. */
  ITEMS[c0.slug] = {
    name: c0.code + " · " + c0.title,
    amount_cents: PAYWALL_CONFIG.default_course_price_cents,
    kind: "course",
  };
}
ITEMS["all-courses"] = {
  name: "All Courses Bundle (IL-01–IL-32)",
  amount_cents: PAYWALL_CONFIG.all_courses_bundle_cents,
  kind: "bundle",
};
/* A3 / F1 (2026-11-05, finality queue): the $39 Security+ Gap Sprint
   tripwire. Server-side price authority ONLY — the client never names
   an amount. kind "tripwire-sprint" mints the bounded scope
   "sprint:comptia-security-plus" with a 14-day token expiry (F2);
   sprint_credit_cents stays null per OD1 (no credit implemented or
   advertised anywhere). Spec:
   estate-architecture/conversion-explosion/tripwire/CHECKOUT-WIRING.md */
ITEMS["security-plus-gap-sprint"] = {
  name: "Security+ Gap Sprint (14-day, CompTIA Security+ SY0-701)",
  amount_cents: 3900,
  kind: "tripwire-sprint",
  source_program: "comptia-security-plus",
  access_window_days: 14,
};

/* ================= SET B (2026-10-22, pricing S1/S3) =================
   Two mechanisms added on top of the existing order/entitlement store.
   Nothing below changes the price of a single course ($249) or of
   All-Access for an uncredited account ($999).

   S3 TRACK BUNDLES: one bundle per registry track holding 3–6 PAID
   flagship courses, $549. The canonical definition lives in
   mech/bundles.json (staging) — TRACK_BUNDLES below is its in-code
   mirror, hand-synced the same way COURSES mirrors the registry.
   Tracks with <3 paid courses are deliberately NOT bundled ($549
   would exceed their singly-bought total). The security track has 6
   paid courses and is capped at 5 in registry order (IL-31 stays
   single / All-Access only).
   FLAGSHIP-ONLY: a bundle grants flagship courses only. It does NOT
   unlock the CBT/bootcamp library — /api/pay/cbt-check in _worker.js
   still recognises only the "all-courses" scope. Copy must say so.

   S1 UPGRADE CREDIT: see the credit section after saveOrder(). ====== */
var BUNDLE_PRICE_CENTS = 54900;
var TRACK_BUNDLES = [
  { track: "security", track_name: "Cybersecurity", courses: ["il-06-cybersecurity-secure-engineering", "il-11-zero-trust-endpoint-defense", "il-25-cybersecurity-professional-certificate", "il-29-zero-trust-ai-cybersecurity-mastery", "il-30-post-quantum-cryptography-quantum-safe"] },
  { track: "programming", track_name: "Programming & Languages", courses: ["il-03-programming-language-forge", "il-08-algorithms-compilers-distributed-formal", "il-12-ai-engineering", "il-16-machine-learning-ai-engineering", "il-17-agentic-ai-engineering", "il-32-ai-workflows-responsible-adoption"] },
  { track: "interview-prep", track_name: "Interview Prep", courses: ["il-13-software-engineering-interview-prep", "il-14-sre-devops-cloud-security-interview-prep", "il-15-data-engineering-analytics-interview-prep", "il-18-technical-leadership-interview-prep"] },
  { track: "cloud-devsecops", track_name: "Cloud & DevSecOps", courses: ["il-05-cloud-devsecops-platform-sre", "il-19-multicloud-devops-ai-bootcamp", "il-28-devsecops-cloud-infrastructure-mastery"] },
  { track: "foundations-esoteric", track_name: "Esoteric Foundations", courses: ["il-01-esoteric-foundations", "il-21-humanities", "il-22-esoteric-secret-knowledge"] },
];
/* Stripe Product/Price objects for the bundles exist ONLY in Stripe
   TEST mode (created by the sibling Stripe lane; the connector-visible
   account context is livemode:false — coordinator update 2026-10-22).
   They are deliberately NOT consumed here: like every other offer in
   this file, bundle checkout uses inline price_data at
   BUNDLE_PRICE_CENTS with the track carried in session metadata.
   Do not wire test-mode price ids into this checkout — they will not
   exist on the live account. */
function trackBundleByTrack(track) {
  for (var bi = 0; bi < TRACK_BUNDLES.length; bi++) {
    if (TRACK_BUNDLES[bi].track === track) return TRACK_BUNDLES[bi];
  }
  return null;
}
function trackBundleCourses(scope) {
  var m = /^track:([a-z0-9-]+)$/.exec(String(scope || ""));
  if (!m) return null;
  var b = trackBundleByTrack(m[1]);
  return b ? b.courses.slice() : null;
}
/* The entitlement scope an order item mints: a course slug for a
   single course, "all-courses" for lifetime, "track:<slug>" for a
   track bundle. Single source for handleEntitlement / admin-confirm /
   entitlements listing so the three can never drift apart. */
function entitlementScopeForItem(item) {
  if (BOOTCAMP_ITEM_RE.test(String(item || ""))) return String(item);
  var spec = ITEMS[item];
  if (!spec) return String(item || "");
  if (item === "all-courses") return "all-courses";
  if (spec.kind === "track-bundle") return "track:" + spec.track;
  if (spec.kind === "tripwire-sprint") return "sprint:" + spec.source_program;
  return String(item || "");
}
/* ============ BOOTCAMP ITEMS (2026-10-30, funnel rebuild F-E2E-01) =====
   Every cert-tree bootcamp is purchasable individually at the canon
   $249 as item "bootcamp:<slug>". The sellable-slug registry is a
   GENERATED asset (docs/assets/bootcamp-slugs.json, built from the
   cert tree's site/bootcamps/ directories); existence is validated at
   create time against it, fail-closed. (The Undocumented Lab's former
   free-forever exclusion was retired 2026-11-22 — see D-FUNNEL note
   below; it is in the registry and sellable at $249.)
   A paid bootcamp order mints scope "bootcamp:<slug>", which
   /api/pay/cbt-check honours alongside "all-courses" — closing the
   gap where the cert paywall quoted $249 the API rejected (422 on
   675/675 bootcamp slugs, funnel E2E sweep 2026-10-29).
   D-FUNNEL-20261122-0030 (2026-11-22): the "free forever" exclusion
   above was superseded by the owner's 2026-11-04 total paywall — the
   content gate 402s the Undocumented Lab while the registry exclusion
   made it unpurchasable (422 item_invalid). The slug is now IN the
   registry (assets/bootcamp-slugs.json) and sells at the canon $249
   like every other bootcamp. ============ */
var BOOTCAMP_PRICE_CENTS = 24900;
var BOOTCAMP_ITEM_RE = /^bootcamp:([a-z0-9][a-z0-9-]{1,80})$/;
var _bootcampSlugCache = null;
async function loadBootcampSlugs(env, request) {
  if (_bootcampSlugCache) return _bootcampSlugCache;
  var map = null;
  try {
    if (env && env.ASSETS && typeof env.ASSETS.fetch === "function" && request) {
      var regUrl = new URL("/assets/bootcamp-slugs.json", request.url);
      var rr = await env.ASSETS.fetch(new Request(regUrl.toString()));
      if (rr && rr.ok) {
        var reg = await rr.json();
        if (reg && reg.slugs && typeof reg.slugs === "object") map = reg.slugs;
      }
    }
  } catch (e) { map = null; }
  if (map && Object.keys(map).length > 0) { _bootcampSlugCache = map; return map; }
  return {};
}
async function resolveBootcampSpec(env, request, item) {
  var m = BOOTCAMP_ITEM_RE.exec(String(item || ""));
  if (!m) return null;
  var slugs = await loadBootcampSlugs(env, request);
  var title = slugs[m[1]];
  if (!title) return null;
  return { name: String(title).slice(0, 120), amount_cents: BOOTCAMP_PRICE_CENTS, kind: "bootcamp", slug: m[1] };
}
for (var tbi = 0; tbi < TRACK_BUNDLES.length; tbi++) {
  var tb0 = TRACK_BUNDLES[tbi];
  ITEMS["bundle-" + tb0.track] = {
    name: tb0.track_name + " Track Bundle (" + tb0.courses.length + " courses)",
    amount_cents: BUNDLE_PRICE_CENTS,
    kind: "track-bundle",
    track: tb0.track,
    courses: tb0.courses.slice(),
  };
}
/* ================= end SET B catalog block ================= */

function courseItemSlugs() {
  var out = [];
  for (var k in ITEMS) {
    if (Object.prototype.hasOwnProperty.call(ITEMS, k) && ITEMS[k].kind === "course") out.push(k);
  }
  return out;
}

var CURRENCY = "usd";
/* §3 Egress allowlist wrapper: routes through _worker.js's guardedFetch
   (concatenated bundle scope). Falls back to direct fetch when run
   standalone in node tests, where the bundle scope is absent. */
function payFetch(env, url, init) {
  if (typeof guardedFetch === "function") return guardedFetch(env, url, init);
  return fetch(url, init);
}

/* 2026-10-21 (owner order): crypto providers REMOVED — "nowpayments" and
   "direct" no longer validated, so /api/pay/create refused crypto orders
   (provider_invalid). See CRYPTO-REMOVAL.md.
   2026-10-21 (G4 flip): "paypal" REMOVED the same way — it was offered in
   the checkout UI but never configured (no PayPal credentials were ever
   planted).
   2026-10-22 (audit M2-5): the retired rail code (PayPal / NOWPayments /
   direct-wallet handlers, USER_CONFIG, COINS, screenAddress, UD
   resolution) was extracted from this file to
   .work/archive-20261022/retired-payment-rails.js.
   2026-10-30 (owner orders: wire-up 2026-10-30 15:17 + designation
   decision 2026-10-30 16:24): "direct" is RESTORED through the factory
   for the SOURCED coin set only (CRYPTO_COINS below), together with the
   OFAC screen and the tx-submit + admin re-screen paths. "paypal" and
   "nowpayments" stay retired. Unknown providers keep the clean
   provider_invalid error. */
var PROVIDERS = ["stripe", "direct", "paypal"];
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------------- tiny helpers ---------------- */

/* S-7: the shared SECURITY_HEADERS set is defined in _worker.js (later in
   the concatenated bundle). It is read here at REQUEST time only — no
   top-level evaluation path in this file calls payJson, so the seam is
   never crossed during module evaluation. The typeof guard keeps this
   file runnable standalone in node tests, where the set is absent. */
function paySecurityHeaders() {
  var out = {};
  if (typeof SECURITY_HEADERS !== "undefined") {
    for (var k in SECURITY_HEADERS) out[k] = SECURITY_HEADERS[k];
  }
  return out;
}

function payJson(data, status) {
  var headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  };
  var sec = paySecurityHeaders();
  for (var k in sec) headers[k] = sec[k];
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: headers,
  });
}

function randHex(n) {
  var a = new Uint8Array(n);
  crypto.getRandomValues(a);
  var s = "";
  for (var i = 0; i < a.length; i++) s += ("0" + a[i].toString(16)).slice(-2);
  return s;
}

function nowIso() {
  return new Date().toISOString();
}

async function hmacHex(algo, keyStr, msgStr) {
  var enc = new TextEncoder();
  var key = await crypto.subtle.importKey(
    "raw",
    enc.encode(keyStr),
    { name: "HMAC", hash: algo },
    false,
    ["sign"]
  );
  var sig = await crypto.subtle.sign("HMAC", key, enc.encode(msgStr));
  var b = new Uint8Array(sig);
  var out = "";
  for (var i = 0; i < b.length; i++) out += ("0" + b[i].toString(16)).slice(-2);
  return out;
}

/* Best-effort constant-time string compare (hex digests). */
function safeEqual(a, b) {
  a = String(a || "");
  b = String(b || "");
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function safeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/* ---------------- base64url ---------------- */

function b64uEncodeBytes(bytes) {
  var bin = "";
  for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64uEncode(str) {
  return b64uEncodeBytes(new TextEncoder().encode(String(str)));
}

function b64uDecodeBytes(s) {
  var b64 = String(s || "").replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  var bin = atob(b64);
  var out = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function b64uDecodeToString(s) {
  return new TextDecoder().decode(b64uDecodeBytes(s));
}

async function hmacRaw(algo, keyStr, msgStr) {
  var enc = new TextEncoder();
  var key = await crypto.subtle.importKey(
    "raw",
    enc.encode(keyStr),
    { name: "HMAC", hash: algo },
    false,
    ["sign"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(msgStr)));
}

/* ---------------- course entitlement tokens ---------------- */
/* Cookie contract for the course paywall (_worker.js):
     token = base64url(payload) + "." + base64url(HMAC-SHA256(secret, base64url(payload)))
     payload = { course: "<slug>" | "all-courses", iat, exp, oid? }
   Since 2026-10-21 the payload also carries `oid` (the order id the token
   was minted for) so a refund can revoke exactly that order's tokens: the
   webhook writes pay:revoked:<oid> and the gate (hasCourseEntitlement in
   _worker.js, mirrored logic) denies revoked oids. Tokens minted before
   2026-10-21 have no oid and cannot be revoked per-order.
   The secret comes ONLY from env.ENTITLEMENT_SECRET — never hardcoded.
   Callers must fail closed when the secret is unset. */

var ENTITLEMENT_COOKIE = "il_entitlement";
var ENTITLEMENT_TTL = 365 * 24 * 60 * 60; // 1 year, seconds

/* A3 / F2b (2026-11-05): bounded-access items (kind "tripwire-sprint")
   mint tokens that expire access_window_days after issuance instead of
   the lifetime TTL. The expiry rides the token's own exp claim, which
   verifyEntitlementToken already enforces on every check (flagship
   course gate, /api/pay/cbt-check, entitlements listing), and refund
   revocation (pay:revoked:<oid>) applies unchanged. Single mechanism:
   every issuance path builds its claims + cookie through
   entitlementClaimsForOrder / entitlementSetCookieHeader below, so the
   bounded window can never drift between paths. */
function entitlementTtlForItem(item) {
  var spec = ITEMS[item];
  if (spec && spec.kind === "tripwire-sprint") {
    var days = parseInt(spec.access_window_days, 10);
    if (!(days > 0)) days = 14;
    return days * 24 * 60 * 60;
  }
  return ENTITLEMENT_TTL;
}
function entitlementClaimsForOrder(order) {
  var claims = { oid: order.id };
  var ttl = entitlementTtlForItem(order.item);
  if (ttl !== ENTITLEMENT_TTL) {
    claims.exp = Math.floor(Date.now() / 1000) + ttl;
  }
  return claims;
}

async function signEntitlement(secret, courseScope, extraClaims) {
  var nowS = Math.floor(Date.now() / 1000);
  var payload = {
    course: String(courseScope),
    iat: nowS,
    exp: nowS + ENTITLEMENT_TTL,
  };
  if (extraClaims && typeof extraClaims === "object") {
    for (var ek of Object.keys(extraClaims)) {
      if (extraClaims[ek] !== undefined && extraClaims[ek] !== null && extraClaims[ek] !== "") {
        payload[ek] = extraClaims[ek];
      }
    }
  }
  var body = b64uEncode(JSON.stringify(payload));
  var sig = b64uEncodeBytes(await hmacRaw("SHA-256", secret, body));
  return body + "." + sig;
}

/* M2-4 (2026-10-22): collapsed to a delegation. The single implementation
   of the entitlement-token contract is verifyEntitlementToken in
   _worker.js (an `async function` declaration — hoisted across the
   concatenated bundle scope, called here at request time only). This
   alias keeps the exported name and every in-file caller unchanged.
   Standalone (node tests, no bundle scope) it fails closed instead of
   re-implementing the verifier a second time. */
async function verifyEntitlement(secret, token) {
  if (typeof verifyEntitlementToken === "function") {
    return verifyEntitlementToken(secret, token);
  }
  return { ok: false, reason: "verifier_unavailable" };
}

function entitlementSetCookieHeader(token, maxAgeSec) {
  return (
    ENTITLEMENT_COOKIE +
    "=" +
    token +
    "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=" +
    (typeof maxAgeSec === "number" && maxAgeSec > 0 ? maxAgeSec : ENTITLEMENT_TTL)
  );
}

/* ---------------- post-checkout entitlement proof (S-8, 2026-10-22) ----------------
   Minting an entitlement is bound to proof, not the bare order id. After
   the Stripe return handler verifies a Checkout Session server-side as
   paid, it sets this short-lived signed proof cookie (HMAC-SHA256 with
   ENTITLEMENT_SECRET over a payload of { oid, iat, exp }, ~15-minute
   TTL, HttpOnly/Secure/SameSite=Lax, Path scoped to /api/pay).
   handleEntitlement accepts EITHER a valid proof cookie for the order
   OR a signed-in session whose verified email matches the order email. */
var PAY_PROOF_COOKIE = "il_pay_proof";
var PAY_PROOF_TTL = 15 * 60; // 15 minutes, seconds

async function signPayProof(secret, orderId) {
  var nowS = Math.floor(Date.now() / 1000);
  var payload = { oid: String(orderId), iat: nowS, exp: nowS + PAY_PROOF_TTL };
  var body = b64uEncode(JSON.stringify(payload));
  var sig = b64uEncodeBytes(await hmacRaw("SHA-256", secret, body));
  return body + "." + sig;
}

async function verifyPayProof(secret, token, orderId) {
  if (!secret || !token) return false;
  var parts = String(token).split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  var expected, got;
  try {
    expected = await hmacRaw("SHA-256", secret, parts[0]);
    got = b64uDecodeBytes(parts[1]);
  } catch (e) {
    return false;
  }
  if (!safeEqualBytes(expected, got)) return false;
  var payload;
  try {
    payload = JSON.parse(b64uDecodeToString(parts[0]));
  } catch (e) {
    return false;
  }
  var nowS = Math.floor(Date.now() / 1000);
  if (!payload || payload.oid !== String(orderId)) return false;
  if (typeof payload.exp !== "number" || payload.exp <= nowS) return false;
  if (typeof payload.iat !== "number" || payload.iat > nowS + 300) return false;
  return true;
}

function payProofSetCookieHeader(token) {
  return (
    PAY_PROOF_COOKIE +
    "=" +
    token +
    "; HttpOnly; Secure; SameSite=Lax; Path=/api/pay; Max-Age=" +
    PAY_PROOF_TTL
  );
}

/* Cookie read delegated to _worker.js's getCookie (bundle scope, request
   time only — signature-compatible: (request, name) -> value | null).
   Standalone in node tests the bundle scope is absent and this returns
   null, i.e. cookie-based proofs fail closed outside the bundle. */
function payCookie(request, name) {
  if (typeof getCookie === "function") return getCookie(request, name);
  return null;
}

/* Stripe webhook signature: header "t=...,v1=...[,v0=...]".
   expected = HMAC-SHA256(webhook_secret, t + "." + rawBody). */
function parseStripeSigHeader(header) {
  var out = { t: null, v1: [] };
  var parts = String(header || "").split(",");
  for (var i = 0; i < parts.length; i++) {
    var kv = parts[i].split("=");
    if (kv[0] === "t") out.t = kv.slice(1).join("=");
    else if (kv[0] === "v1") out.v1.push(kv.slice(1).join("="));
  }
  return out;
}

async function verifyStripeSignature(rawBody, sigHeader, webhookSecret) {
  if (!rawBody || !sigHeader || !webhookSecret) return false;
  var p = parseStripeSigHeader(sigHeader);
  if (!p.t || !p.v1.length) return false;
  var t = parseInt(p.t, 10);
  if (!isFinite(t)) return false;
  // Reject absurd clock skew (> 5 minutes) to blunt replay.
  if (Math.abs(Date.now() / 1000 - t) > 300) return false;
  var expected = await hmacHex("SHA-256", webhookSecret, p.t + "." + rawBody);
  for (var i = 0; i < p.v1.length; i++) {
    if (safeEqual(expected, p.v1[i])) return true;
  }
  return false;
}

/* ---------------- order store ---------------- */
/* Production backing: IL_ACCOUNTS KV (already bound). Local/test fallback:
   a per-module in-memory Map — NOT durable across isolates/restarts, never
   rely on it in production. */

var memStore = new Map();

function makeStore(env) {
  if (env && env.IL_ACCOUNTS && typeof env.IL_ACCOUNTS.get === "function") {
    return {
      backend: "kv",
      get: function (k) { return env.IL_ACCOUNTS.get(k); },
      put: function (k, v, opts) { return opts ? env.IL_ACCOUNTS.put(k, v, opts) : env.IL_ACCOUNTS.put(k, v); },
      /* AFFILIATE PROGRAM (2026-11-08): ledger scans (bounded, capped
         pages at every call site) ride the native KV list. */
      list: function (o) { return env.IL_ACCOUNTS.list(o); },
      delete: function (k) { return env.IL_ACCOUNTS.delete(k); },
    };
  }
  return {
    backend: "memory",
    get: async function (k) { return memStore.has(k) ? memStore.get(k) : null; },
    put: async function (k, v) { memStore.set(k, v); },
    list: async function (o) {
      var pref = (o && o.prefix) || "";
      var names = [];
      memStore.forEach(function (v, k) { if (k.indexOf(pref) === 0) names.push({ name: k }); });
      return { keys: names, list_complete: true, cursor: "" };
    },
    delete: async function (k) { memStore.delete(k); },
  };
}

async function getOrder(store, id) {
  if (!id || !/^[A-Za-z0-9_-]{1,80}$/.test(id)) return null;
  var raw = await store.get("pay:order:" + id);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

async function saveOrder(store, order) {
  order.updated_at = nowIso();
  await store.put("pay:order:" + order.id, JSON.stringify(order));
  // Entitlement index: latest paid order per (email,item).
  if (order.status === "paid" && order.email && order.item) {
    await store.put(
      "pay:entitle:" + order.email.toLowerCase() + ":" + order.item,
      JSON.stringify({
        order_id: order.id,
        item: order.item,
        provider: order.provider,
        paid_at: order.paid_at,
      })
    );
  }
}

/* ================= SET B S1: upgrade credit (2026-10-22) =================
   Makes the enroll promise true (enroll/config.js: "every course is
   $249 toward the catalog"): each PAID single-course order earns
   PAYWALL_CONFIG.default_course_price_cents (24900) of credit for its
   account, and an All-Access checkout for that account charges the
   current lifetime price minus the available credit.

   Store: the same IL_ACCOUNTS-backed store as orders, one record per
   account email:  pay:credit:<email> =
     { email, entries: [ { order_id, slug, cents_available,
                           state: "available"|"spent"|"revoked" } ],
       allocations: [ { order_id (the all-courses order), cents,
                        at } ], refund_conflict: bool, updated_at }
   An entry is keyed by ORDER ID, so credit applies exactly once per
   owned course purchase and re-delivered webhooks cannot double it.

   Who earns: kind==="course" orders only. Track-bundle courses earn
   NO credit (they were not bought at $249 singly) and a bundle
   purchase never spends credit. Lifetime orders earn none.

   Spend: computed at /api/pay/create for "all-courses" (see
   handleCreate), recorded on the order as credit_applied_cents +
   credit_allocations, and CONSUMED only when that order transitions
   to paid in markPaid — an abandoned checkout consumes nothing.
   Cap: applied credit never exceeds lifetime price − 100 cents, so
   an upgrade never charges less than $1 total (floor).

   Refund guard (no double-spend): markRefunded, full refund of a
   single course, revokes that order's STILL-AVAILABLE credit. If the
   credit was already spent on a paid All-Access order it is NOT
   clawed back and NOT re-earnable from that order: the entry stays
   counted as spent and refund_conflict is flagged on the record for
   owner review (the buyer keeps lifetime; the estate eats at most
   one $249, and the refunded course's own entitlement is revoked by
   the existing pay:revoked path as usual). Refunding the All-Access
   order itself never resurrects spent credit. Partial refunds change
   no credit (access was partially paid for — same rule as the order).

   Legacy buyers: syncUpgradeCredit backfills entries from the
   existing pay:entitle:<email>:<item> index (written by saveOrder
   for every paid order), verifying each indexed order is still
   status "paid" — so courses bought before this shipped still count,
   and refunded courses (whose index row survives) do NOT.

   Identity: credit is keyed by the order email, exactly like the
   entitlement index. A checkout with no email (Stripe collects it)
   cannot claim credit at create time — the enroll checkout already
   collects the email field; when a signed-in session exists its
   verified email is used as the fallback (handleCreate). ======== */
var UPGRADE_CREDIT_FLOOR_CENTS = 100; // an upgrade never totals < $1

function creditKey(email) {
  return "pay:credit:" + String(email || "").toLowerCase();
}
async function loadCreditRecord(store, email) {
  var em = String(email || "").toLowerCase();
  var raw = null;
  try { raw = await store.get(creditKey(em)); } catch (e) {}
  if (raw) {
    try {
      var rec = JSON.parse(raw);
      if (rec && Array.isArray(rec.entries)) return rec;
    } catch (e) {}
  }
  return { email: em, entries: [], allocations: [], refund_conflict: false, updated_at: "" };
}
async function saveCreditRecord(store, rec) {
  rec.updated_at = nowIso();
  await store.put(creditKey(rec.email), JSON.stringify(rec));
}
function creditAvailableCents(rec) {
  var sum = 0;
  for (var i = 0; i < rec.entries.length; i++) {
    if (rec.entries[i].state === "available") sum += Number(rec.entries[i].cents_available) || 0;
  }
  return sum;
}
function creditEntryForOrder(rec, orderId) {
  for (var i = 0; i < rec.entries.length; i++) {
    if (rec.entries[i].order_id === orderId) return rec.entries[i];
  }
  return null;
}
/* Backfill + reconcile from the paid-order entitlement index. */
async function syncUpgradeCredit(store, email) {
  var em = String(email || "").toLowerCase();
  if (!em) return loadCreditRecord(store, em);
  var rec = await loadCreditRecord(store, em);
  var changed = false;
  var slugs = courseItemSlugs();
  for (var si = 0; si < slugs.length; si++) {
    var idxRaw = null;
    try { idxRaw = await store.get("pay:entitle:" + em + ":" + slugs[si]); } catch (e) {}
    if (!idxRaw) continue;
    var idx = null;
    try { idx = JSON.parse(idxRaw); } catch (e) {}
    if (!idx || !idx.order_id || creditEntryForOrder(rec, idx.order_id)) continue;
    var ord = await getOrder(store, idx.order_id);
    if (!ord || ord.status !== "paid" || ord.item !== slugs[si]) continue;
    if (String(ord.email || "").toLowerCase() !== em) continue;
    rec.entries.push({
      order_id: ord.id,
      slug: slugs[si],
      cents_available: PAYWALL_CONFIG.default_course_price_cents,
      state: "available",
    });
    changed = true;
  }
  if (changed) await saveCreditRecord(store, rec);
  return rec;
}
/* Earn: called from markPaid for a freshly paid single-course order. */
async function recordCourseCredit(store, order) {
  if (!order || !order.email) return;
  if ((ITEMS[order.item] || {}).kind !== "course") return;
  var rec = await syncUpgradeCredit(store, order.email);
  if (creditEntryForOrder(rec, order.id)) return; // once per order, ever
  rec.entries.push({
    order_id: order.id,
    slug: order.item,
    cents_available: PAYWALL_CONFIG.default_course_price_cents,
    state: "available",
  });
  await saveCreditRecord(store, rec);
}
/* Plan a spend without consuming: FIFO allocations totalling
   min(available, lifetimePrice − floor). Pure on the record. */
function planUpgradeCredit(rec, lifetimePriceCents) {
  var cap = Math.max(0, Number(lifetimePriceCents) - UPGRADE_CREDIT_FLOOR_CENTS);
  var want = Math.min(creditAvailableCents(rec), cap);
  var allocations = [];
  var left = want;
  for (var i = 0; i < rec.entries.length && left > 0; i++) {
    var e = rec.entries[i];
    if (e.state !== "available" || !(Number(e.cents_available) > 0)) continue;
    var take = Math.min(left, Number(e.cents_available));
    allocations.push({ order_id: e.order_id, cents: take });
    left -= take;
  }
  return { applied_cents: want - left, allocations: allocations };
}
/* Consume: called from markPaid for a paid all-courses order that
   carries credit_allocations. Idempotent per all-courses order id. */
async function consumeUpgradeCredit(store, order) {
  if (!order || order.item !== "all-courses" || !order.email) return;
  var allocs = Array.isArray(order.credit_allocations) ? order.credit_allocations : [];
  if (!allocs.length || !(Number(order.credit_applied_cents) > 0)) return;
  var rec = await loadCreditRecord(store, order.email);
  for (var ai = 0; ai < rec.allocations.length; ai++) {
    if (rec.allocations[ai].order_id === order.id) return; // already spent
  }
  var spent = 0;
  for (var i = 0; i < allocs.length; i++) {
    var e = creditEntryForOrder(rec, allocs[i].order_id);
    if (!e || e.state !== "available") continue;
    var take = Math.min(Number(allocs[i].cents) || 0, Number(e.cents_available) || 0);
    if (take <= 0) continue;
    e.cents_available -= take;
    if (e.cents_available <= 0) { e.cents_available = 0; e.state = "spent"; }
    spent += take;
  }
  if (spent > 0) {
    rec.allocations.push({ order_id: order.id, cents: spent, at: nowIso() });
    await saveCreditRecord(store, rec);
  }
}
/* Revoke on full refund of a single course (see header guard). */
async function revokeCourseCredit(store, order) {
  if (!order || !order.email) return;
  if ((ITEMS[order.item] || {}).kind !== "course") return;
  var rec = await loadCreditRecord(store, order.email);
  var e = creditEntryForOrder(rec, order.id);
  if (!e || e.state === "revoked") return;
  if (e.state === "available") {
    e.cents_available = 0;
    e.state = "revoked";
  } else if (e.state === "spent") {
    /* Already converted into lifetime access: do not claw back, do
       not free the credit for a second spend — flag for the owner. */
    rec.refund_conflict = true;
    e.state = "spent_refunded";
  }
  await saveCreditRecord(store, rec);
}
/* True when the account already holds a paid all-courses order —
   a lifetime holder re-buying All-Access gets NO credit applied
   (and, with the floor, never a negative or sub-$1 price). */
async function accountOwnsAllAccess(store, email) {
  var em = String(email || "").toLowerCase();
  if (!em) return false;
  var raw = null;
  try { raw = await store.get("pay:entitle:" + em + ":all-courses"); } catch (e) {}
  if (!raw) return false;
  var idx = null;
  try { idx = JSON.parse(raw); } catch (e) {}
  if (!idx || !idx.order_id) return false;
  var ord = await getOrder(store, idx.order_id);
  return !!(ord && ord.status === "paid" && ord.item === "all-courses");
}
/* ================= end SET B S1 credit ================= */

/* ================= REFERRAL V1 (2026-10-23, Lane R) =================
   Minimal referral program, tracking + credit accounting ONLY: no
   payouts, no cash, no money movement. Design of record:
   IMPLEMENTATION-PROGRAM-20261022.md §5.1 — per-user referral links +
   credit-against-lifetime rewards reusing the R5 credit keyspace.

   Identity is the account email, exactly like the entitlement index
   and the R5 credit record. The caller of the referral endpoint is
   identified the same way handleEntitlement identifies a session
   holder: readSession (in _worker.js, bundle scope, request time
   only) -> sess.email. Standalone (node tests without the bundle)
   readSession is absent and the endpoint fails closed with 401.

   Records (same IL_ACCOUNTS-backed store as orders):
     pay:referral:code:<code>     = { email, code, created_at }
                                     (owner identity for a code)
     pay:referral:byuser:<email>  = "<code>"  (fetch-or-mint index)
     pay:referral:buyer:<email>   = { order_id, referrer, code, at }
                                     (the buyer's one attributed slot:
                                     the FIRST paid order attributed to
                                     any referrer consumes it, forever)
     pay:referral:event:<orderId> = { order_id, code, referrer, buyer,
                                     item, amount_cents, reason, at,
                                     clawback: null | { at,
                                       reversed_cents, shortfall_cents } }
                                     (idempotency + audit: ANY prior
                                     event for an order — issued or not —
                                     makes re-delivery a no-op)
     pay:referral:stats:<email>   = { email, referred_paid_count,
                                     credit_issued_cents (gross),
                                     credit_clawed_cents (reversed),
                                     credit_shortfall_cents, updated_at }

   Earning rule (mirrors the disclosed R5 bundle rule): a paid order
   earns its referrer PAYWALL_CONFIG.default_course_price_cents
   ($249) of credit in the SAME pay:credit:<referrer> record R5 uses
   (entry source:"referral", keyed by the referred order id, so it
   spends through planUpgradeCredit / consumeUpgradeCredit exactly
   like own-purchase credit) — but ONLY when:
     - the order item kind is "course" (single course). Track-bundle
       and all-courses purchases earn NO referral credit.
     - buyer != referrer (self-referral earns 0), and
     - this buyer has no prior paid order attributed to any referrer
       (one referral credit per buyer, ever — first referrer wins).
   Cap (mirrors the R5 lifetime cap): the issued amount is clipped so
   the referrer's available credit balance after issuance never
   exceeds (lifetime price - UPGRADE_CREDIT_FLOOR_CENTS); a referrer
   already at the cap is issued 0 with reason "capped_zero" (the
   buyer's attribution slot is still consumed — first referrer wins
   the attribution even when the reward is capped away).

   Pricing: a referral code NEVER changes any price. validateCreate
   accepts `ref` as attribution only; handleCreate resolves it to
   (ref_code, ref_email) on the order; an invalid or absent ref
   leaves the order unattributed and checkout proceeds with no error
   surfaced to the buyer. Server price authority is untouched.

   Clawback (mirrors revokeCourseCredit's guard): a FULL refund of a
   referred order reverses its referral credit — the still-available
   portion is removed from the referrer's record; any portion already
   spent is NOT recovered (no invented recovery mechanics): the
   unreversed remainder is recorded as shortfall_cents on the event
   record and refund_conflict is flagged on the referrer's credit
   record for owner review, exactly as R5 flags spent-credit refunds.
   Partial refunds change no referral credit (same rule as R5). ===== */
var REFERRAL_CODE_RE = /^[A-Za-z0-9_-]{10,64}$/;

function referralCodeKey(code) {
  return "pay:referral:code:" + String(code || "");
}
function referralByUserKey(email) {
  return "pay:referral:byuser:" + String(email || "").toLowerCase();
}
function referralEventKey(orderId) {
  return "pay:referral:event:" + String(orderId || "");
}
function referralBuyerKey(email) {
  return "pay:referral:buyer:" + String(email || "").toLowerCase();
}
function referralStatsKey(email) {
  return "pay:referral:stats:" + String(email || "").toLowerCase();
}

/* Unguessable code: "ref_" + 20 hex chars from crypto.getRandomValues
   (80 bits of entropy via the same randHex helper order ids use).
   URL-safe by construction and matches REFERRAL_CODE_RE. */
function newReferralCode() {
  return "ref_" + randHex(10);
}

/* Resolve a code to its owner email, or null. Tolerates a plain-string
   stored value as well as the JSON record this lane writes. */
async function resolveReferralCode(store, code) {
  if (!code || !REFERRAL_CODE_RE.test(String(code))) return null;
  var raw = null;
  try { raw = await store.get(referralCodeKey(code)); } catch (e) {}
  if (!raw) return null;
  try {
    var rec = JSON.parse(raw);
    if (rec && rec.email) return String(rec.email).toLowerCase();
  } catch (e) {}
  var s = String(raw).trim().toLowerCase();
  return EMAIL_RE.test(s) ? s : null;
}

/* Fetch-or-mint: idempotent — a user who already has a code always
   gets the same code back. Both index directions are written at mint. */
async function getOrMintReferralCode(store, email) {
  var em = String(email || "").toLowerCase();
  if (!em || !EMAIL_RE.test(em)) return null;
  var existing = null;
  try { existing = await store.get(referralByUserKey(em)); } catch (e) {}
  if (existing) {
    var code = String(existing).trim();
    try {
      var parsed = JSON.parse(code);
      if (parsed && parsed.code) code = String(parsed.code);
    } catch (e) {}
    if (REFERRAL_CODE_RE.test(code)) {
      var owner = await resolveReferralCode(store, code);
      if (!owner) {
        /* Heal a torn mint (byuser written, code record missing). */
        try {
          await store.put(referralCodeKey(code), JSON.stringify({ email: em, code: code, created_at: nowIso() }));
        } catch (e) {}
      }
      return code;
    }
  }
  for (var attempt = 0; attempt < 5; attempt++) {
    var fresh = newReferralCode();
    var taken = null;
    try { taken = await store.get(referralCodeKey(fresh)); } catch (e) {}
    if (taken) continue;
    await store.put(referralCodeKey(fresh), JSON.stringify({ email: em, code: fresh, created_at: nowIso() }));
    await store.put(referralByUserKey(em), fresh);
    return fresh;
  }
  return null;
}

async function loadReferralStats(store, email) {
  var em = String(email || "").toLowerCase();
  var raw = null;
  try { raw = await store.get(referralStatsKey(em)); } catch (e) {}
  if (raw) {
    try {
      var rec = JSON.parse(raw);
      if (rec && typeof rec === "object") {
        return {
          email: em,
          referred_paid_count: Number(rec.referred_paid_count) || 0,
          credit_issued_cents: Number(rec.credit_issued_cents) || 0,
          credit_clawed_cents: Number(rec.credit_clawed_cents) || 0,
          credit_shortfall_cents: Number(rec.credit_shortfall_cents) || 0,
          updated_at: rec.updated_at || "",
        };
      }
    } catch (e) {}
  }
  return {
    email: em,
    referred_paid_count: 0,
    credit_issued_cents: 0,
    credit_clawed_cents: 0,
    credit_shortfall_cents: 0,
    updated_at: "",
  };
}

async function saveReferralStats(store, rec) {
  rec.updated_at = nowIso();
  await store.put(referralStatsKey(rec.email), JSON.stringify(rec));
}

/* Available credit that came from referral entries only. */
function referralCreditAvailableCents(rec) {
  var sum = 0;
  if (!rec || !Array.isArray(rec.entries)) return 0;
  for (var i = 0; i < rec.entries.length; i++) {
    var e = rec.entries[i];
    if (e.source === "referral" && e.state === "available") sum += Number(e.cents_available) || 0;
  }
  return sum;
}

/* Earn: called from markPaid for a freshly paid order (the exactly-once
   paid transition, same hook point as recordCourseCredit). Every
   outcome — issued, capped, self, duplicate buyer, bundle — writes the
   event record, so webhook / return-path replays never double-issue
   and every attributed order leaves an audit trail. */
async function issueReferralCredit(store, order) {
  if (!order || !order.id || !order.ref_code || !order.email) return;
  var evKey = referralEventKey(order.id);
  var priorEv = null;
  try { priorEv = await store.get(evKey); } catch (e) {}
  if (priorEv) return; /* already processed — replay-safe */
  var buyer = String(order.email).toLowerCase();
  var code = String(order.ref_code);
  var referrer = await resolveReferralCode(store, code);
  if (!referrer && order.ref_email) {
    /* Codes are never deleted in v1; this fallback only covers a torn
       code record, using the identity resolved at create time. */
    referrer = String(order.ref_email).toLowerCase();
  }
  var ev = {
    order_id: order.id,
    code: code,
    referrer: referrer || "",
    buyer: buyer,
    item: order.item || "",
    amount_cents: 0,
    reason: "",
    at: nowIso(),
    clawback: null,
  };
  async function saveEvent() {
    try { await store.put(evKey, JSON.stringify(ev)); } catch (e) {}
  }
  if (!referrer) { ev.reason = "code_unresolvable"; await saveEvent(); return; }
  if (buyer === referrer) { ev.reason = "self_referral"; await saveEvent(); return; }
  if ((ITEMS[order.item] || {}).kind !== "course") {
    ev.reason = "bundle_excluded";
    await saveEvent();
    return;
  }
  var bKey = referralBuyerKey(buyer);
  var priorBuyer = null;
  try { priorBuyer = await store.get(bKey); } catch (e) {}
  if (priorBuyer) { ev.reason = "buyer_already_attributed"; await saveEvent(); return; }
  var rec = await syncUpgradeCredit(store, referrer);
  var cap = Math.max(0, PAYWALL_CONFIG.all_courses_bundle_cents - UPGRADE_CREDIT_FLOOR_CENTS);
  var headroom = Math.max(0, cap - creditAvailableCents(rec));
  var amount = Math.min(PAYWALL_CONFIG.default_course_price_cents, headroom);
  if (amount > 0) {
    rec.entries.push({
      order_id: order.id,
      slug: order.item,
      cents_available: amount,
      state: "available",
      source: "referral",
      buyer: buyer,
      ref_code: code,
    });
    await saveCreditRecord(store, rec);
  }
  try {
    await store.put(bKey, JSON.stringify({ order_id: order.id, referrer: referrer, code: code, at: nowIso() }));
  } catch (e) {}
  ev.amount_cents = amount;
  ev.reason = amount <= 0 ? "capped_zero" : amount < PAYWALL_CONFIG.default_course_price_cents ? "issued_capped" : "issued";
  await saveEvent();
  var stats = await loadReferralStats(store, referrer);
  stats.referred_paid_count += 1;
  stats.credit_issued_cents += amount;
  await saveReferralStats(store, stats);
}

/* Clawback: called from markRefunded on a FULL refund (same hook point
   as revokeCourseCredit). Reverses the still-available part of the
   referral credit; an already-spent part is recorded as a shortfall
   on the event record only — no recovery mechanics beyond accounting. */
async function clawbackReferralCredit(store, order) {
  if (!order || !order.id) return;
  var evKey = referralEventKey(order.id);
  var raw = null;
  try { raw = await store.get(evKey); } catch (e) {}
  if (!raw) return;
  var ev = null;
  try { ev = JSON.parse(raw); } catch (e) { return; }
  if (!ev || !(Number(ev.amount_cents) > 0)) return;
  if (ev.clawback) return; /* already clawed back — replay-safe */
  var referrer = String(ev.referrer || "").toLowerCase();
  var amount = Number(ev.amount_cents) || 0;
  var reversed = 0;
  if (referrer) {
    var rec = await loadCreditRecord(store, referrer);
    var entry = null;
    for (var i = 0; i < rec.entries.length; i++) {
      if (rec.entries[i].order_id === order.id && rec.entries[i].source === "referral") {
        entry = rec.entries[i];
        break;
      }
    }
    if (entry && entry.state === "available") {
      reversed = Math.min(Number(entry.cents_available) || 0, amount);
      entry.cents_available = (Number(entry.cents_available) || 0) - reversed;
      if (entry.cents_available <= 0) {
        entry.cents_available = 0;
        entry.state = "revoked";
      }
      if (reversed < amount) rec.refund_conflict = true; /* part was spent */
      await saveCreditRecord(store, rec);
    } else if (entry) {
      /* spent / spent_refunded / already revoked: nothing to reverse.
         Flag for owner review exactly as R5 does for spent credit. */
      rec.refund_conflict = true;
      await saveCreditRecord(store, rec);
    }
    /* entry missing entirely: reversed stays 0, full amount shortfalls. */
  }
  var shortfall = amount - reversed;
  ev.clawback = { at: nowIso(), reversed_cents: reversed, shortfall_cents: shortfall };
  try { await store.put(evKey, JSON.stringify(ev)); } catch (e) {}
  if (referrer) {
    var stats = await loadReferralStats(store, referrer);
    stats.credit_clawed_cents += reversed;
    stats.credit_shortfall_cents += shortfall;
    await saveReferralStats(store, stats);
  }
}

/* GET|POST /api/pay/referral — fetch-or-mint the caller's referral
   code + the caller's referral stats. Auth: signed-in session only
   (readSession -> verified email), the same identity handleEntitlement
   trusts. No session -> 401, nothing minted. */
async function handleReferral(request, env, store) {
  if (request.method !== "GET" && request.method !== "POST") {
    return payJson({ ok: false, error: "method_not_allowed" }, 405);
  }
  var sess = null;
  try {
    if (typeof readSession === "function") sess = await readSession(request, env);
  } catch (e) { sess = null; }
  if (!sess || !sess.email) {
    return payJson({ ok: false, error: "unauthorized" }, 401);
  }
  var email = String(sess.email).toLowerCase();
  var code = await getOrMintReferralCode(store, email);
  if (!code) return payJson({ ok: false, error: "referral_unavailable" }, 503);
  var stats = await loadReferralStats(store, email);
  var rec = await loadCreditRecord(store, email);
  var origin = "";
  try { origin = new URL(request.url).origin; } catch (e) {}
  return payJson({
    ok: true,
    code: code,
    referral_url: (origin || "https://interstitiumlabs.dev") + "/?ref=" + code,
    referred_paid_count: stats.referred_paid_count,
    referral_credit_earned_cents: Math.max(0, stats.credit_issued_cents - stats.credit_clawed_cents),
    referral_credit_issued_cents: stats.credit_issued_cents,
    referral_credit_clawed_cents: stats.credit_clawed_cents,
    referral_credit_shortfall_cents: stats.credit_shortfall_cents,
    referral_credit_available_cents: referralCreditAvailableCents(rec),
    credit_available_cents: creditAvailableCents(rec),
  });
}
/* ================= end REFERRAL V1 ================= */

/* Transition an order to paid exactly once (webhook re-delivery safe).
   A refunded order is terminal: a late or re-delivered paid event must
   never resurrect it. Also maintains the Stripe payment-intent index
   (pay:pi:<payment_intent> -> order id) the refund handler resolves
   charge.refunded events through (Charge objects carry no order metadata). */
async function markPaid(store, order, providerRef, extra) {
  if (!order) return { already: false };
  var piForIndex =
    (extra && extra.stripe_payment_intent) || order.stripe_payment_intent || "";
  if (order.status === "paid" || order.status === "refunded") {
    if (piForIndex) {
      try { await store.put("pay:pi:" + piForIndex, order.id); } catch (e) {}
    }
    return { already: order.status === "paid" };
  }
  order.status = "paid";
  order.paid_at = nowIso();
  if (providerRef) order.provider_ref = String(providerRef);
  if (extra && typeof extra === "object") {
    for (var k of Object.keys(extra)) order[k] = extra[k];
  }
  await saveOrder(store, order);
  if (order.stripe_payment_intent) {
    try { await store.put("pay:pi:" + order.stripe_payment_intent, order.id); } catch (e) {}
  }
  /* SET B S1: credit bookkeeping rides the paid transition (the one
     exactly-once point every rail passes through). Best-effort: a
     credit-store failure must never un-pay an order — the create-time
     sync backfill reconciles from the entitlement index later. */
  try { await recordCourseCredit(store, order); } catch (e) {}
  try { await consumeUpgradeCredit(store, order); } catch (e) {}
  /* REFERRAL V1: a paid attributed order earns its referrer credit at
     this same exactly-once transition. Best-effort like the R5 hooks:
     a referral-store failure must never un-pay an order. */
  try { await issueReferralCredit(store, order); } catch (e) {}
  /* AFFILIATE PROGRAM: a paid affiliate-attributed order accrues its
     cash commission at this same exactly-once transition. Best-effort
     like the referral hook — a ledger failure never un-pays an order. */
  try { await accrueAffiliateCommission(store, order); } catch (e) {}
  /* TRIPWIRE BUYER TAG (item #7, 2026-11-08): a paid tripwire order
     tags its buyer on the lead record so the drip sender can branch
     them to the $249 full-course close (send_drip.py tripwire branch).
     Best-effort like every hook above — a tag failure never un-pays. */
  try { await tagTripwireBuyer(store, order); } catch (e) {}
  return { already: false };
}

/* TRIPWIRE BUYER TAG (conversion research item #7 completion,
   2026-11-08): when a tripwire order (final item kind
   "tripwire-sprint" — a bumped order bought the full course instead
   and is NOT tagged) reaches the exactly-once paid transition, stamp
   the buyer's EXISTING lead record (same IL_ACCOUNTS store, key
   lead:<sha256(lowercased email)>, the /api/lead record shape) with
   buyer_tag "tripwire-buyer" plus the same value in its tags[] list,
   and the tripwire item / order / paid-at snapshot. Update-only by
   design: a buyer with no consented lead capture gets no record
   created here, so this hook can never enrol anyone into the drip
   who did not opt in — the checkout's step-1 capture
   (source "checkout-step1") is what normally creates the record this
   stamps. Drip state, consent and suppression fields are untouched. */
async function tagTripwireBuyer(store, order) {
  if (!order || !order.email) return;
  if ((ITEMS[order.item] || {}).kind !== "tripwire-sprint") return;
  var hash = await payEmailSha256(order.email);
  if (!hash) return;
  var key = "lead:" + hash;
  var raw = await store.get(key);
  if (!raw) return;
  var lead = null;
  try { lead = JSON.parse(raw); } catch (e) { lead = null; }
  if (!lead || typeof lead !== "object") return;
  lead.buyer_tag = "tripwire-buyer";
  if (!Array.isArray(lead.tags)) lead.tags = [];
  if (lead.tags.indexOf("tripwire-buyer") === -1) lead.tags.push("tripwire-buyer");
  lead.tripwire_item = order.item;
  lead.tripwire_order_id = order.id;
  lead.tripwire_paid_at = order.paid_at || nowIso();
  lead.updated_at = nowIso();
  await store.put(key, JSON.stringify(lead));
}

/* OpenAI Conversions API (ChatGPT Ads) — server-side Purchase
   (2026-10-25, estate-architecture/ai-platform-presence/PACKAGE.md
   §1.5). Called ONLY from the Stripe webhook's verified-paid branch
   when markPaid reports a fresh transition (already === false), so
   webhook re-deliveries can never double-send. The event id is the
   order id — the same dedupe key the browser pixel passes as
   options.event_id on its order_created measure (il-tags.js) — so
   pixel + CAPI resolve to ONE conversion in Ads Manager.
   KEY: env.OPENAI_CAPI_KEY, a worker secret generated in Ads Manager
   → Conversions (it displays exactly once; generate it in that
   session and set it via wrangler secret — never in the repo).
   Until the secret exists this is a deliberate no-op: the code path
   ships first and the key drops in with NO further code change.
   Egress: bzr.openai.com is in EGRESS_ALLOW_STATIC (§3) and the
   third-party register, and the POST rides payFetch/guardedFetch.
   Best-effort like the other paid-transition hooks: a CAPI failure
   must never fail the webhook ack or un-pay an order. */
var OPENAI_PIXEL_ID = "5YyWV9BJK7DsSRGPXMHNbH";
async function openAiCapiPurchase(env, order) {
  var key = env && env.OPENAI_CAPI_KEY;
  if (!key || !order || !order.id) return;
  var ev = {
    id: String(order.id),
    type: "order_created",
    timestamp_ms: Date.now(),
    action_source: "web",
    source_url: "https://interstitiumlabs.dev/enroll/success.html",
    data: { type: "contents", currency: "USD" },
  };
  var cents = Math.round(Number(order.amount_cents));
  if (isFinite(cents) && cents > 0) ev.data.amount = cents;
  try {
    var emailHash = await payEmailSha256(order.email);
    if (emailHash) ev.user = { emails_sha256: [emailHash] };
  } catch (e) {}
  var resp = await payFetch(env, "https://bzr.openai.com/v1/events?pid=" + OPENAI_PIXEL_ID, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ integration_source: "il-flagship-worker", events: [ev] }),
  });
  if (!resp.ok) console.log("openai capi purchase: HTTP " + resp.status + " order " + order.id);
}

/* Meta Conversions API (server-side Purchase + InitiateCheckout) —
   pixel-fix 2026-11-08. Root cause it closes: until now Meta had NO
   server-side event path at all — Purchase depended entirely on the
   browser fbq on /enroll/success.html (a page the buyer may never
   reach in the same browser state, and one ad blockers strip), and
   Events Manager shows Purchase NEVER received in full history. The
   events below are fired ONLY from verified server state:
   - Purchase: the Stripe webhook's verified-paid branch AND the
     Stripe return handler, in both cases only when markPaid reports
     a FRESH transition (already === false), so webhook re-deliveries
     and return/webhook races can never double-send. event_id = the
     order id — the same dedupe key il-tags.js passes as the browser
     Purchase's eventID — so browser + server resolve to ONE Purchase.
   - InitiateCheckout: handleCreate, only after the provider session
     exists and the order is stored pending (session-creation failure
     never fires it). event_id = "ic_" + order id. The browser
     checkout_start fbq (il-tags.js) carries no event id and fires
     far less reliably (Events Manager: 1 event in full history);
     the server event is the dependable pool-builder for the
     IL-RT-META-CHECKOUT-* audiences.
   KEY: env.META_CAPI_TOKEN (shared with the Lead sender in
   _worker.js), a worker secret — until it exists both senders are
   deliberate no-ops, mirroring openAiCapiPurchase above: the code
   path ships first, the token drops in with NO further code change.
   Egress: graph.facebook.com is in EGRESS_ALLOW_STATIC (§3) and the
   third-party register; POSTs ride payFetch/guardedFetch. The token
   travels in the POST body, never in a URL. Best-effort throughout:
   a CAPI failure must never fail a webhook ack, a return redirect,
   or a checkout create. */
var META_PIXEL_ID = "1650817906593774";
async function metaCapiSend(env, ev) {
  var token = env && env.META_CAPI_TOKEN;
  if (!token || !ev) return;
  try {
    var resp = await payFetch(env, "https://graph.facebook.com/v21.0/" + META_PIXEL_ID + "/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [ev], access_token: token }),
    });
    if (!resp.ok) console.log("meta capi " + ev.event_name + ": HTTP " + resp.status + " event " + ev.event_id);
  } catch (e) { /* best-effort */ }
}
async function metaCapiUserData(order) {
  var ud = {};
  try {
    var emailHash = await payEmailSha256(order && order.email);
    if (emailHash) ud.em = [emailHash];
  } catch (e) {}
  if (order && order.fbp) ud.fbp = order.fbp;
  if (order && order.fbc) ud.fbc = order.fbc;
  return ud;
}
async function metaCapiPurchase(env, order) {
  if (!env || !env.META_CAPI_TOKEN || !order || !order.id) return;
  var cents = Math.round(Number(order.amount_cents));
  var cd = { currency: "USD", content_type: "product", content_ids: [String(order.item || "")] };
  if (isFinite(cents) && cents > 0) cd.value = cents / 100;
  await metaCapiSend(env, {
    event_name: "Purchase",
    event_time: Math.floor(Date.now() / 1000),
    event_id: String(order.id),
    action_source: "website",
    event_source_url: "https://interstitiumlabs.dev/enroll/success.html",
    user_data: await metaCapiUserData(order),
    custom_data: cd,
  });
}
async function metaCapiInitiateCheckout(env, order, request) {
  if (!env || !env.META_CAPI_TOKEN || !order || !order.id) return;
  var cents = Math.round(Number(order.amount_cents));
  var cd = { currency: "USD", content_type: "product", content_ids: [String(order.item || "")], num_items: 1 };
  if (isFinite(cents) && cents > 0) cd.value = cents / 100;
  var ud = await metaCapiUserData(order);
  if (request) {
    var icIp = request.headers.get("cf-connecting-ip") || "";
    if (icIp && icIp !== "unknown") ud.client_ip_address = icIp;
    var icUa = request.headers.get("user-agent") || "";
    if (icUa) ud.client_user_agent = String(icUa).slice(0, 512);
  }
  await metaCapiSend(env, {
    event_name: "InitiateCheckout",
    event_time: Math.floor(Date.now() / 1000),
    event_id: "ic_" + String(order.id),
    action_source: "website",
    event_source_url: "https://interstitiumlabs.dev/enroll/checkout.html",
    user_data: ud,
    custom_data: cd,
  });
}

/* Resolve the order a Stripe refund event belongs to. Charge/Refund
   objects carry a payment_intent but no order metadata, so resolve via
   (1) explicit order id (session/metadata paths), (2) the pay:pi: index
   written by markPaid, (3) a bounded KV scan matching stripe_payment_intent
   (covers orders paid before the index existed; backfills the index). */
async function resolveStripeOrder(store, env, orderIdHint, paymentIntent) {
  if (orderIdHint) {
    var hinted = await getOrder(store, orderIdHint);
    if (hinted) return hinted;
  }
  if (!paymentIntent) return null;
  try {
    var indexedId = await store.get("pay:pi:" + paymentIntent);
    if (indexedId) {
      var indexed = await getOrder(store, String(indexedId));
      if (indexed) return indexed;
    }
  } catch (e) {}
  if (env && env.IL_ACCOUNTS && typeof env.IL_ACCOUNTS.list === "function") {
    try {
      /* P-3 (2026-10-22): the fallback scan is CAPPED at 2 list pages and
         the per-key gets run in parallel Promise.all chunks instead of
         sequentially — the old form could issue ~10,000 sequential KV
         reads inside one webhook invocation. The pay:pi: index (written
         by markPaid and backfilled opportunistically from handleStatus /
         the Stripe return path) is the primary resolution path; this
         scan is the cold/legacy fallback only. */
      var cursor = undefined;
      for (var page = 0; page < 2; page++) {
        var listed = await env.IL_ACCOUNTS.list({ prefix: "pay:order:", cursor: cursor, limit: 1000 });
        var keys = (listed && listed.keys) || [];
        for (var ci2 = 0; ci2 < keys.length; ci2 += 50) {
          var chunk = keys.slice(ci2, ci2 + 50);
          var candidates = await Promise.all(
            chunk.map(function (k) {
              return getOrder(store, String(k.name || "").slice("pay:order:".length));
            })
          );
          for (var cj = 0; cj < candidates.length; cj++) {
            var candidate = candidates[cj];
            if (candidate && candidate.stripe_payment_intent === paymentIntent) {
              try { await store.put("pay:pi:" + paymentIntent, candidate.id); } catch (e) {}
              return candidate;
            }
          }
        }
        if (!listed || listed.list_complete || !listed.cursor) break;
        cursor = listed.cursor;
      }
    } catch (e) { /* scan is best-effort; the index is the primary path */ }
  }
  return null;
}

/* Apply a Stripe refund to its order (2026-10-21 — previously the webhook
   branch was an empty comment, so refunded buyers kept access and status
   stayed "paid" forever). Full refund: order -> "refunded" and every
   entitlement minted for the order is revoked via pay:revoked:<order id>
   (checked by hasCourseEntitlement / the CBT check). Partial refund: the
   amount is recorded; the order stays paid (access was partially paid for)
   and no revocation happens. Idempotent under webhook re-delivery. */
async function markRefunded(store, env, info) {
  var order = await resolveStripeOrder(
    store,
    env,
    info.orderIdHint || "",
    info.paymentIntent || ""
  );
  if (!order) return { resolved: false };
  var amountRefunded = Number(info.amountRefunded || 0);
  var amountTotal = Number(info.amountTotal || 0);
  var isFull =
    info.refundedFlag === true ||
    (amountTotal > 0 && amountRefunded >= amountTotal) ||
    (amountTotal === 0 && amountRefunded > 0);
  if (!isFull) {
    // amountRefunded on a Charge is cumulative across all its refunds and
    // webhook re-deliveries — record the high-water mark, never a sum.
    order.partial_refund_cents = Math.max(Number(order.partial_refund_cents) || 0, amountRefunded);
    order.partial_refund_at = nowIso();
    if (info.chargeId) order.stripe_charge = String(info.chargeId);
    await saveOrder(store, order);
    /* AFFILIATE PROGRAM clawback (partial): the commission shrinks by
       the CUMULATIVE refunded fraction (partial_refund_cents is the
       high-water mark, so re-deliveries recompute the same fraction;
       the clawback itself is replay-guarded per order). */
    try {
      var affFracP = amountTotal > 0 ? (Number(order.partial_refund_cents) || 0) / amountTotal : 0;
      if (affFracP > 0) await clawbackAffiliateCommission(store, order, affFracP);
    } catch (e) {}
    return { resolved: true, order_id: order.id, full: false };
  }
  if (order.status !== "refunded") {
    order.status = "refunded";
    order.refunded_at = nowIso();
    if (info.chargeId) order.stripe_charge = String(info.chargeId);
    await saveOrder(store, order);
  }
  try {
    await store.put(
      "pay:revoked:" + order.id,
      JSON.stringify({ at: nowIso(), reason: "stripe_refund", charge: String(info.chargeId || "") })
    );
  } catch (e) {}
  /* SET B S1 refund guard: a fully refunded single course loses its
     still-available upgrade credit; already-spent credit is flagged,
     never double-spent (see revokeCourseCredit). */
  try { await revokeCourseCredit(store, order); } catch (e) {}
  /* REFERRAL V1 clawback: a fully refunded referred order reverses
     its referral credit (shortfall accounting only — see
     clawbackReferralCredit). Same best-effort posture as R5. */
  try { await clawbackReferralCredit(store, order); } catch (e) {}
  /* AFFILIATE PROGRAM clawback (full refund): the whole commission
     claws back — from the held/payable balance, or as a negative
     adjustment against the next payout when already paid out. */
  try { await clawbackAffiliateCommission(store, order, 1); } catch (e) {}
  return { resolved: true, order_id: order.id, full: true };
}

/* ---------------- request validation ---------------- */

function validateCreate(body) {
  if (!body || typeof body !== "object") return { ok: false, error: "bad_json" };
  var provider = String(body.provider || "").toLowerCase();
  if (PROVIDERS.indexOf(provider) === -1) {
    return { ok: false, error: "provider_invalid", valid: PROVIDERS };
  }
  var item = String(body.item || "").trim();
  if (!ITEMS[item] && !BOOTCAMP_ITEM_RE.test(item)) {
    return { ok: false, error: "item_invalid", valid: Object.keys(ITEMS) };
  }
  var email = body.email != null ? String(body.email).trim().toLowerCase() : "";
  if (email && (!EMAIL_RE.test(email) || email.length > 254)) {
    return { ok: false, error: "email_invalid" };
  }
  /* Direct rail (restored 2026-10-30 for the SOURCED set): a direct
     order MUST name a coin from CRYPTO_COINS — anything else (unknown
     codes and every DARK coin: BTC, XRP, XLM, ADA, ALGO, HBAR, IOTA)
     is coin_invalid. Stripe orders carry no coin; coin stays null so
     newOrder's record shape is unchanged for them. */
  var coin = null;
  if (provider === "direct") {
    coin = cryptoCoinByCode(body.coin);
    if (!coin) {
      return {
        ok: false,
        error: "coin_invalid",
        valid: CRYPTO_COINS.map(function (c) { return c.code; }),
      };
    }
  }
  /* REFERRAL V1 (2026-10-23, Lane R) + AFFILIATE PROGRAM (2026-11-08):
     optional attribution code (a REFERRAL V1 code or an AFFILIATE code —
     both match REFERRAL_CODE_RE by construction). It is an ATTRIBUTION
     string only — it never alters price, never errors the checkout. A
     malformed value is normalized to "" (treated as absent); existence
     is checked server-side at create time in handleCreate, affiliate
     registry FIRST. */
  var ref = body.ref != null ? String(body.ref).trim() : "";
  if (ref && !REFERRAL_CODE_RE.test(ref)) ref = "";
  /* ORDER BUMP (conversion plays, 2026-11-08; research §8/§11 #2): an
     optional one-checkbox upgrade offered at checkout. Unlike the ref
     code this DOES change what is bought, so it is validated strictly:
     an unknown bump id fails the create closed (bump_invalid). The
     legal pairs are enforced again at application time in handleCreate
     against the resolved base item; the bump is applied as an ITEM
     SWAP to the EXISTING higher offer at its EXISTING server-side
     price (the bump buyer receives the higher tier's full entitlement
     — the honest form of "upgrade for the difference": one order, one
     line item, the tier's real price), never a client-named amount. */
  var bump = body.bump != null ? String(body.bump).trim() : "";
  /* TRIPWIRE BUMP (conversion research item #7 completion, 2026-11-08):
     "course-upgrade" is the third legal bump id — a tripwire base item
     (kind "tripwire-sprint") bumps to its source program's full $249
     course in handleCreate. Pair legality is enforced there, exactly
     like the two ids above; an unknown id fails closed here. */
  if (bump && bump !== "bundle-upgrade" && bump !== "lifetime-upgrade" && bump !== "course-upgrade") {
    return { ok: false, error: "bump_invalid", valid: ["bundle-upgrade", "lifetime-upgrade", "course-upgrade"] };
  }
  /* Meta match identifiers (pixel-fix 2026-11-08): the checkout page's
     _fbp/_fbc cookie values, snapshotted onto the order so the
     server-side Purchase CAPI can match the buyer. Attribution hints
     only — strict shape, malformed values normalize to absent. */
  var fbp = body.fbp != null ? String(body.fbp) : "";
  if (!/^fb\.\d\.\d+\.[A-Za-z0-9_\-.]{1,100}$/.test(fbp)) fbp = "";
  var fbc = body.fbc != null ? String(body.fbc) : "";
  if (!/^fb\.\d\.\d+\.[A-Za-z0-9_\-.]{1,100}$/.test(fbc)) fbc = "";
  /* §5 CBPR+ structured party data (ISO 20022): optional buyer fields from
     checkout form (not free-text-only). All fields length-capped. */
  var buyer = null;
  if (body.buyer && typeof body.buyer === "object") {
    var b = body.buyer;
    buyer = {
      name: String(b.name || "").slice(0, 140),
      email: email,
      address: {
        line: String(b.line || "").slice(0, 140),
        city: String(b.city || "").slice(0, 70),
        region: String(b.region || "").slice(0, 70),
        postal: String(b.postal || "").slice(0, 20),
        country: String(b.country || "").slice(0, 2).toUpperCase(),
      },
    };
  }
  return { ok: true, provider: provider, item: item, email: email, coin: coin, buyer: buyer, ref: ref, fbp: fbp, fbc: fbc, bump: bump };
}

function providerConfigured(env, provider) {
  if (provider === "stripe") return !!(env.STRIPE_SECRET_KEY);
  /* Direct PayPal (restored 2026-11-01, server-side only): configured
     only when BOTH credential env vars are present (paypalEnabled).
     Until the Pass-held credentials land as worker env, every PayPal
     create fails closed above at provider_unavailable and no UI offers
     the method. */
  if (provider === "paypal") return paypalEnabled(env);
  /* Direct (restored 2026-10-30): configured when at least one SOURCED
     coin resolves to a receiving address. Per-coin resolution happens
     again at dispatch in handleCreate — a coin whose address is
     missing fails closed there (503 coin_address_missing) even when
     another coin makes the provider "configured". */
  if (provider === "direct") {
    for (var i = 0; i < CRYPTO_COINS.length; i++) {
      if (cryptoCoinAddress(env, CRYPTO_COINS[i])) return true;
    }
    return false;
  }
  return false;
}

function newOrder(provider, item, email, coin, buyer, specOverride) {
  var spec = specOverride || ITEMS[item];
  /* §5 SWIFT gpi UETR analog: unique end-to-end tracking reference for
     every payment order, exposed as the customer-facing reference. */
  var uetr = "";
  try {
    uetr = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "";
  } catch (e) {}
  if (!uetr) uetr = "uetr_" + randHex(16);
  var oid = "ord_" + randHex(12);
  return {
    id: oid,
    uetr: uetr,
    provider: provider,
    item: item,
    item_name: spec.name,
    amount_cents: spec.amount_cents,
    /* SET B S1: list price before upgrade credit; amount_cents is the
       amount actually charged. Equal for every non-upgrade order. */
    list_amount_cents: spec.amount_cents,
    credit_applied_cents: 0,
    credit_allocations: [],
    currency: "USD",
    email: email || "",
    /* §5 ISO 20022 structured order record. */
    iso20022: {
      purpose: "EDUC",
      remittance_ref: oid.toUpperCase(),
    },
    buyer: buyer || null,
    /* REFERRAL V1: attribution snapshot, resolved server-side in
       handleCreate from the validated `ref` (never trusted raw from the
       client beyond the code string itself). Empty = unattributed. */
    ref_code: "",
    ref_email: "",
    /* AFFILIATE PROGRAM (2026-11-08): cash-affiliate attribution snapshot,
       resolved server-side exactly like ref_code (affiliate registry is
       consulted first in handleCreate). Empty = unattributed. */
    aff_code: "",
    aff_email: "",
    coin: coin ? coin.code : "",
    status: "created",
    provider_ref: "",
    created_at: nowIso(),
    updated_at: nowIso(),
    paid_at: "",
  };
}

/* ---------------- Direct crypto rail — SOURCED COIN SET ONLY ---------
   Restored 2026-10-30 through the factory (owner wire-up order
   2026-10-30 15:17 EDT + designation decision 2026-10-30 16:24 EDT),
   rebuilt against the sourced set instead of the retired rail's
   UD-resolution / USER_CONFIG shape:
     - NO runtime UD resolution, NO USER_CONFIG, NO NOWPayments. A coin
       resolves from exactly one of two sources: the public EVM address
       constant below, or the WALLET_XMR worker secret.
     - SOURCED SET (the only coins that exist anywhere in this rail):
       ETH, USDC, QNT, XDC (the enmanuelmejia.crypto public-record EVM
       wallet, designated by the owner 2026-10-30 for all four) and
       XMR (Proton Pass "XMR Wallet" Primary, wired as the WALLET_XMR
       secret 2026-10-13 and probe-verified then).
     - DARK COINS — BTC, XRP, XLM, ADA, ALGO, HBAR, IOTA: no address
       exists anywhere. They are absent from this table, from the
       coins endpoint, and from every checkout surface, and the API
       rejects them (coin_invalid). Payments surface law: only live
       methods are shown.
     - FAIL CLOSED: a sourced coin whose address cannot be resolved
       (e.g. WALLET_XMR unset or malformed) is omitted from the coins
       endpoint and its orders fail 503 coin_address_missing — an
       order can never silently misroute to another coin's address.
     - PUBLIC ADDRESSES ONLY: nothing in this rail reads, stores, or
       moves seed phrases, private keys, or funds. Confirmation is
       manual review (the owner verifies on-chain, then confirms via
       /api/pay/admin/confirm, which re-screens the sender address
       against the OFAC SDN crypto list before marking paid). */

/* The EVM receiving wallet from the enmanuelmejia.crypto public
   records (crypto.ETH.address, two independent sources, 2026-10-13).
   PUBLIC address — published by design; receiving requires no secret. */
var EVM_RECEIVING_ADDRESS = "0xa0318208f98bedfc136d2f6bf3183ed4890ab0a3";

var EVM_ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
/* Monero standard address (95 chars) or integrated address (106). */
var XMR_ADDRESS_RE = /^[48][0-9AB][1-9A-HJ-NP-Za-km-z]{93}([1-9A-HJ-NP-Za-km-z]{11})?$/;

var CRYPTO_COINS = [
  {
    code: "ETH", name: "Ethereum (ETH)", family: "evm",
    network: "Ethereum mainnet",
    network_note: "Send ETH on Ethereum mainnet only.",
    address: EVM_RECEIVING_ADDRESS, source_label: "public receiving address",
    qr_scheme: "ethereum:",
  },
  {
    code: "USDC", name: "USD Coin (USDC)", family: "evm",
    network: "Ethereum mainnet (ERC-20)",
    network_note: "Send USDC as an ERC-20 token on Ethereum mainnet only — not on Solana, Base, or any other chain.",
    address: EVM_RECEIVING_ADDRESS, source_label: "public receiving address",
    qr_scheme: "ethereum:",
  },
  {
    code: "QNT", name: "Quant (QNT)", family: "evm",
    network: "Ethereum mainnet (ERC-20)",
    network_note: "Send QNT as an ERC-20 token on Ethereum mainnet only.",
    address: EVM_RECEIVING_ADDRESS, source_label: "public receiving address",
    qr_scheme: "ethereum:",
  },
  {
    code: "XDC", name: "XDC Network (XDC)", family: "xdc",
    network: "XDC Network",
    network_note: "Send XDC on the XDC Network only. The receiving address is the same 0x string as our Ethereum address, but the networks are different — do not send XDC as an ERC-20 token on Ethereum.",
    address: EVM_RECEIVING_ADDRESS, source_label: "public receiving address",
    qr_scheme: "",
  },
  {
    code: "XMR", name: "Monero (XMR)", family: "xmr",
    network: "Monero network",
    network_note: "Send XMR on the Monero network only.",
    env_key: "WALLET_XMR", source_label: "configured wallet",
    qr_scheme: "monero:",
  },
];

function cryptoCoinByCode(code) {
  var c = String(code || "").toUpperCase();
  for (var i = 0; i < CRYPTO_COINS.length; i++) {
    if (CRYPTO_COINS[i].code === c) return CRYPTO_COINS[i];
  }
  return null;
}

/* Resolve a coin's receiving address, or "" when it cannot be resolved
   (missing env value, or a value that fails the family's format check —
   a malformed configured value is treated as missing, never served). */
function cryptoCoinAddress(env, coin) {
  if (!coin) return "";
  var v = coin.address ? String(coin.address) : String((env && env[coin.env_key]) || "");
  v = v.trim();
  if (!v) return "";
  if (coin.family === "evm" || coin.family === "xdc") {
    return EVM_ADDRESS_RE.test(v) ? v : "";
  }
  if (coin.family === "xmr") {
    return XMR_ADDRESS_RE.test(v) ? v : "";
  }
  return "";
}

function directQrPayload(coin, address) {
  /* The QR carries the wallet URI where the coin family has one (EVM,
     Monero); XDC wallets take the raw address. */
  return coin && coin.qr_scheme ? coin.qr_scheme + address : address;
}

/* OFAC SDN crypto-address screening (restored verbatim in behavior
   2026-10-30; SDN_ADDR is docs/sanctions-data.js, concatenated into the
   bundle after this file). Returns "blocked" | "clear" | "unavailable"
   | "not_provided". A screening failure is "unavailable", never
   silently "clear" where a caller acts on the distinction. */
function screenAddress(address) {
  if (!address) return "not_provided";
  try {
    if (typeof SDN_ADDR === "undefined" || !SDN_ADDR) return "unavailable";
    var a = String(address).trim();
    if (SDN_ADDR[a] || SDN_ADDR[a.toLowerCase()]) return "blocked";
    return "clear";
  } catch (e) {
    return "unavailable";
  }
}

/* GET /api/pay/crypto/coins — the public coin list for checkout.
   Sourced coins WITH a resolvable receiving address only: a coin that
   cannot receive right now is not shown (payments surface law), and
   dark coins are never in CRYPTO_COINS to begin with. */
async function handleCryptoCoins(request, env) {
  if (request.method !== "GET") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var coins = [];
  for (var i = 0; i < CRYPTO_COINS.length; i++) {
    var coin = CRYPTO_COINS[i];
    var address = cryptoCoinAddress(env, coin);
    if (!address) continue;
    coins.push({
      code: coin.code,
      name: coin.name,
      network: coin.network,
      network_note: coin.network_note,
      address: address,
      qr_payload: directQrPayload(coin, address),
    });
  }
  return payJson({ ok: true, coins: coins });
}

/* POST /api/pay/tx-submit { order, tx_hash, from_address? } — the
   buyer reports the on-chain transaction for a direct order (restored
   2026-10-30 from the retired rail, adapted to the sourced set: direct
   orders only, no NOWPayments). The order stays pending; the owner
   verifies on-chain and confirms via /api/pay/admin/confirm. A
   PROVIDED from_address is screened against the OFAC SDN crypto list
   here; the admin-confirm path re-screens before anything is marked
   paid. */
async function handleTxSubmit(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var body = null;
  try {
    body = await request.json();
  } catch (e) {
    return payJson({ ok: false, error: "bad_json" }, 422);
  }
  var orderId = body && body.order ? String(body.order).trim() : "";
  var txHash = body && body.tx_hash ? String(body.tx_hash).trim() : "";
  if (!orderId) return payJson({ ok: false, error: "order_required" }, 422);
  if (!/^[A-Za-z0-9]{16,160}$/.test(txHash)) {
    return payJson({ ok: false, error: "tx_hash_invalid" }, 422);
  }
  var order = await getOrder(store, orderId);
  if (!order) return payJson({ ok: false, error: "not_found" }, 404);
  if (order.provider !== "direct") {
    return payJson({ ok: false, error: "provider_mismatch" }, 422);
  }
  if (order.status === "paid") return payJson({ ok: false, error: "already_paid" }, 409);
  if (order.tx && order.tx.hash) {
    return payJson({ ok: false, error: "tx_already_submitted" }, 409);
  }
  /* §4 sanctions screening: when the buyer provides the sending
     address, screen it against the OFAC SDN crypto-address list
     (sanctions-data.js) before recording the transaction. A blocked
     address marks the order blocked — it can never be confirmed paid
     (admin-confirm re-screens as well). No address → no screen
     possible ("not_provided"); confirmation stays a manual on-chain
     review either way. */
  var fromAddress = body && body.from_address ? String(body.from_address).trim().slice(0, 160) : "";
  var screen = screenAddress(fromAddress);
  if (screen === "blocked") {
    order.status = "blocked";
    order.blocked_reason = "sanctions_sdn_match";
    order.updated_at = nowIso();
    try { await saveOrder(store, order); } catch (e) {}
    return payJson({ ok: false, error: "sanctions_blocked" }, 403);
  }
  /* §4 advisory format record: the shared per-chain validator's verdict
     is stored on the tx record for the manual reviewer. It never gates
     submission (patterns drift; the on-chain check is authoritative).
     validateAddress lives in docs/address-validation.js (bundle
     scope); the guard keeps this file runnable standalone. */
  var formatCheck = "unchecked";
  if (fromAddress && typeof validateAddress === "function") {
    try {
      /* validateAddress(chain, addr) is async and returns [ok, note];
         USDC has no chain entry of its own — it rides the ETH (ERC-20)
         format validator. */
      var vaChain = order.coin === "USDC" ? "ETH" : (order.coin || "");
      var va = await validateAddress(vaChain, fromAddress);
      formatCheck = va && va[0] === true ? "format_ok" : "format_unrecognized";
    } catch (e) { formatCheck = "unchecked"; }
  }
  order.tx = {
    hash: txHash,
    from_address: fromAddress,
    screening: screen,
    format_check: formatCheck,
    submitted_at: nowIso(),
  };
  if (fromAddress) order.from_address = fromAddress;
  order.updated_at = nowIso();
  try {
    await saveOrder(store, order);
  } catch (e) {
    return payJson({ ok: false, error: "store_unavailable" }, 503);
  }
  return payJson({
    ok: true,
    order_id: order.id,
    status: order.status,
    confirmation: "manual_review",
  });
}

/* ---------------- Stripe ---------------- */

function stripeApiBase() {
  return "https://api.stripe.com/v1";
}

function stripeForm(params) {
  var parts = [];
  for (var k of Object.keys(params)) {
    parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
  }
  return parts.join("&");
}

async function stripeCreateCheckoutSession(env, order, origin) {
  /* SET B — CHOICE (documented in REPORT.md): upgrade credit uses a
     COMPUTED CHECKOUT AMOUNT through this existing inline price_data
     construction, NOT a one-time Stripe coupon. Reasons: (1) it is the
     construction this checkout already uses — server-side price
     authority, no pre-created Stripe objects; (2) the webhook and
     return-handler amount cross-checks compare amount_total against
     order.amount_cents, so a computed amount keeps the S-2 checks
     exact with no coupon bookkeeping; (3) a per-checkout coupon is an
     extra create call, a reusable artefact, and a second source of
     truth for the discount. order.amount_cents already carries the
     credit (handleCreate), so nothing below branches on credit except
     the receipt-visible product name + metadata. */
  var p = {
    // No payment_method_types restriction: Checkout uses dynamic payment
    // methods (card, Link, Apple Pay / Google Pay where eligible) per the
    // Stripe account's enabled payment-method settings. (2026-10-13: Link wired in.)
    // Conversion plays (2026-11-08): payment_method_options carries the
    // instalment presentation for the card rail — card.installments is
    // a Stripe-side capability object: Checkout offers instalments ONLY
    // where the account + the buyer's issuing bank support them, and
    // silently omits the option otherwise (fail closed by construction
    // — the session can never present a plan the account cannot run).
    // BNPL rails (Affirm/Klarna/Afterpay) are separate dynamic methods:
    // they appear on the hosted page iff enabled in the account's
    // payment-method settings; the site displays their names ONLY
    // after the /api/pay/payment-methods probe reports them enabled.
    "payment_method_options[card][installments][enabled]": "true",
    /* FUNNEL LOOP backlog #2 (2026-11-30): deliberate session expiry +
       Stripe-native abandoned-checkout recovery. expires_at is set
       explicitly to the same 24h Stripe would default to, so buyer
       behavior is unchanged — the point is that expiry is now a chosen
       parameter paired with after_expiration.recovery: when a session
       expires, Stripe generates a hosted recovery URL (valid 30 days)
       on the expired session, which the checkout.session.expired
       webhook branch below persists onto the order record. Recovery
       EMAIL stays owned solely by the KV abandon sweep in _worker.js
       (handleAbandonSweep, 1h/24h/72h, sent[]-deduped) — this webhook
       sends no mail, so no buyer can be double-emailed.
       allow_promotion_codes=false keeps the estate's no-discount rule
       on the recovery session as well. */
    "expires_at": String(Math.floor(Date.now() / 1000) + 86400),
    "after_expiration[recovery][enabled]": "true",
    "after_expiration[recovery][allow_promotion_codes]": "false",
    "line_items[0][quantity]": "1",
    "mode": "payment",
    "customer_email": order.email || undefined,
    "success_url": origin + "/api/pay/stripe/return?session_id={CHECKOUT_SESSION_ID}",
    "cancel_url": origin + "/enroll/cancel.html",
    "metadata[order_id]": order.id,
    "metadata[item]": order.item,
  };
  /* Every offer — single, bundle, lifetime, credited upgrade — uses
     this same inline price_data construction (coordinator update
     2026-10-22: no Stripe Price/Product ids are consumed anywhere in
     this checkout; the bundle siblings exist in TEST mode only). */
  p["line_items[0][price_data][currency]"] = CURRENCY;
  p["line_items[0][price_data][product_data][name]"] =
    "Interstitium Labs — " + order.item_name +
    (Number(order.credit_applied_cents) > 0
      ? " (upgrade credit applied: $" + (Number(order.credit_applied_cents) / 100).toFixed(2) + ")"
      : "");
  p["line_items[0][price_data][unit_amount]"] = String(order.amount_cents);
  /* SET B S3: the track rides in session metadata for bundle orders,
     so Stripe-side records name the track the entitlement will carry. */
  var orderSpec = ITEMS[order.item] || {};
  if (orderSpec.kind === "track-bundle") {
    p["metadata[track]"] = orderSpec.track;
    p["metadata[entitlement_scope]"] = "track:" + orderSpec.track;
  }
  if (BOOTCAMP_ITEM_RE.test(String(order.item || ""))) {
    p["metadata[entitlement_scope]"] = String(order.item);
    p["metadata[bootcamp]"] = String(order.item).slice("bootcamp:".length);
  }
  if (Number(order.credit_applied_cents) > 0) {
    p["metadata[credit_applied_cents]"] = String(order.credit_applied_cents);
    p["metadata[list_amount_cents]"] = String(order.list_amount_cents || order.amount_cents);
  }
  /* REFERRAL V1: attribution rides in session metadata for audit
     parity with the order record. Metadata never affects price. */
  if (order.ref_code) {
    p["metadata[ref_code]"] = String(order.ref_code);
  }
  if (order.aff_code) {
    p["metadata[aff_code]"] = String(order.aff_code);
  }
  // Drop undefined values (customer_email is optional).
  var clean = {};
  for (var k of Object.keys(p)) if (p[k] !== undefined) clean[k] = p[k];
  /* C-6 hardening (conversion-fix-20261030 §4; implemented 2026-11-10,
     fix-everything Phase C): Idempotency-Key keyed to the unique order id
     dedupes provider retries of THIS order's session create, so a retried
     request cannot mint a second payable session for the same order.
     Order semantics unchanged — handleCreate still mints one order per
     buyer submit. */
  var res = await payFetch(env, stripeApiBase() + "/checkout/sessions", {
    method: "POST",
    headers: {
      "authorization": "Bearer " + env.STRIPE_SECRET_KEY,
      "content-type": "application/x-www-form-urlencoded",
      "Idempotency-Key": "checkout_" + order.id,
    },
    body: stripeForm(clean),
  });
  var data = await res.json().catch(function () { return null; });
  if (!res.ok || !data || !data.url) {
    throw new Error("stripe_session_failed:" + (data && data.error && data.error.message ? data.error.message : res.status));
  }
  return { session_id: data.id, url: data.url };
}

async function stripeRetrieveSession(env, sessionId) {
  var res = await payFetch(env, stripeApiBase() + "/checkout/sessions/" + encodeURIComponent(sessionId), {
    headers: { "authorization": "Bearer " + env.STRIPE_SECRET_KEY },
  });
  if (!res.ok) throw new Error("stripe_retrieve_failed:" + res.status);
  return res.json();
}

async function stripeRetrieveCharge(env, chargeId) {
  var res = await payFetch(env, stripeApiBase() + "/charges/" + encodeURIComponent(chargeId), {
    headers: { "authorization": "Bearer " + env.STRIPE_SECRET_KEY },
  });
  if (!res.ok) throw new Error("stripe_charge_retrieve_failed:" + res.status);
  return res.json();
}

/* ---------------- route handlers ---------------- */

async function handleCreate(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var body = null;
  try {
    body = await request.json();
  } catch (e) {
    return payJson({ ok: false, error: "bad_json" }, 422);
  }
  var v = validateCreate(body);
  if (!v.ok) return payJson({ ok: false, error: v.error, valid: v.valid }, 422);
  /* §6 FedNow velocity limits (FedNow anti-fraud analog) — 2026-10-11.
     Negative-list check first, then per-email and per-IP velocity
     counters in KV (hour window: 10/email, 30/IP; day window: 50/email).
     Fail-open on KV errors so a store outage never blocks checkout. */
  try {
    var velIp = request.headers.get("cf-connecting-ip") || "unknown";
    var velNow = new Date();
    var velHour = velNow.toISOString().slice(0, 13).replace(/[-:T]/g, "");
    var velDay = velNow.toISOString().slice(0, 10).replace(/-/g, "");
    var velKeys = [];
    if (v.email) velKeys.push("v:pay:email:" + v.email + ":" + velHour + "|10|3600");
    velKeys.push("v:pay:ip:" + velIp + ":" + velHour + "|30|3600");
    if (v.email) velKeys.push("v:pay:email:" + v.email + ":" + velDay + "|50|86400");
    for (var vi = 0; vi < velKeys.length; vi++) {
      var vparts = velKeys[vi].split("|");
      var vkey = vparts[0], vlim = parseInt(vparts[1], 10), vttl = parseInt(vparts[2], 10);
      var vcur = 0;
      try { vcur = parseInt((await store.get(vkey)) || "0", 10) || 0; } catch (e) {}
      if (vcur >= vlim) {
        if (typeof authLog === "function") {
          await authLog(env, request, "velocity_block", v.email || null, { key: vkey });
        }
        return payJson({ ok: false, error: "rate_limited", retry_after: vttl }, 429);
      }
      try { await store.put(vkey, String(vcur + 1), { expirationTtl: vttl }); } catch (e) {}
    }
    /* Negative-list: owner-managed block entries. */
    var negKeys = [];
    if (v.email) negKeys.push("pay:block:email:" + v.email);
    negKeys.push("pay:block:ip:" + velIp);
    for (var ni = 0; ni < negKeys.length; ni++) {
      var negHit = null;
      try { negHit = await store.get(negKeys[ni]); } catch (e) {}
      if (negHit) {
        return payJson({ ok: false, error: "blocked" }, 403);
      }
    }
  } catch (e) { /* velocity-check failure must not block checkout */ }
  var configured = providerConfigured(env, v.provider);
  if (!configured) {
    return payJson(
      { ok: false, error: "provider_unavailable", provider: v.provider, hint: "payments_not_configured" },
      503
    );
  }
  /* SET B S1: credit is keyed by account email. When the form omits
     it, fall back to the signed-in session's VERIFIED email (readSession
     is _worker.js's, bundle scope; standalone it is absent and the
     fallback simply does not fire). Never a request parameter. */
  if (!v.email && typeof readSession === "function") {
    try {
      var csess = await readSession(request, env);
      if (csess && csess.email) v.email = String(csess.email).trim().toLowerCase();
    } catch (e) { /* no session — credit simply cannot be claimed */ }
  }
  var url = new URL(request.url);
  var origin = url.origin;
  /* BOOTCAMP ITEMS (F-E2E-01): resolve the dynamic spec against the
     generated registry before the order is minted — an unknown or
     free-lab slug fails closed with the same item_invalid contract. */
  var bootSpec = null;
  if (BOOTCAMP_ITEM_RE.test(v.item)) {
    bootSpec = await resolveBootcampSpec(env, request, v.item);
    if (!bootSpec) {
      return payJson({ ok: false, error: "item_invalid", valid: Object.keys(ITEMS) }, 422);
    }
  }
  var order = newOrder(v.provider, v.item, v.email, v.coin, v.buyer, bootSpec);
  /* TRIPWIRE TAG (item #7, 2026-11-08): a tripwire order carries the
     "tripwire" tag on its record from creation, so abandon records,
     receipts and admin views can segment the rung without re-deriving
     it from the item kind. If the order is bumped below, base_item +
     tripwire_item keep naming the rung the buyer started from; the
     buyer-side drip tag (markPaid -> tagTripwireBuyer) keys on the
     FINAL item, so a bumped buyer is never tagged as a tripwire buyer. */
  if ((ITEMS[v.item] || {}).kind === "tripwire-sprint") {
    order.tag = "tripwire";
    order.tripwire_item = v.item;
  }
  /* ORDER BUMP application (conversion plays, 2026-11-08): swap the
     order's item to the higher EXISTING offer, priced from ITEMS on
     the server — one order, one line item, the tier's full
     entitlement, no client-named amount. Legal pairs (anything else
     fails closed with bump_pair_invalid):
       base = a single course (kind "course", incl. the resolved
              bootcamp spec? NO — bootcamp items are program-priced
              offers of their own and are excluded) + "bundle-upgrade"
              -> the track bundle that CONTAINS the course at $549;
              a course in no track bundle has no legal bump and fails
              closed rather than inventing one.
       base = a track bundle (kind "track-bundle") +
              "lifetime-upgrade" -> "all-courses" at $999.
       base = the tripwire (kind "tripwire-sprint") +
              "course-upgrade" -> the source program's EXISTING $249
              bootcamp item ("bootcamp:<source_program>"), resolved
              against the generated slug registry exactly like a direct
              bootcamp purchase (TRIPWIRE BUMP, item #7, 2026-11-08;
              research §2/§11 #7: at tripwire checkout, bump the full
              single course at $249). No credit for the $39 is applied
              or advertised (OD1 in the tripwire package: the credit
              question stays owner-decision, sprint_credit_cents null).
     The base item is preserved on the order (base_item + bump) so the
     receipt and the audit trail name what was originally chosen. The
     S1 upgrade-credit block below still runs when the swap lands on
     all-courses, exactly as for a direct Lifetime checkout. */
  if (v.bump) {
    var bumpTarget = null;
    var bumpTargetSpec = null;
    var baseSpec = bootSpec || ITEMS[v.item] || {};
    if (v.bump === "bundle-upgrade" && !bootSpec && baseSpec.kind === "course") {
      for (var bti = 0; bti < TRACK_BUNDLES.length; bti++) {
        if (TRACK_BUNDLES[bti].courses.indexOf(v.item) !== -1) { bumpTarget = "bundle-" + TRACK_BUNDLES[bti].track; break; }
      }
    } else if (v.bump === "lifetime-upgrade" && baseSpec.kind === "track-bundle") {
      bumpTarget = "all-courses";
    } else if (v.bump === "course-upgrade" && !bootSpec && baseSpec.kind === "tripwire-sprint" && baseSpec.source_program) {
      bumpTarget = "bootcamp:" + baseSpec.source_program;
      bumpTargetSpec = await resolveBootcampSpec(env, request, bumpTarget);
      if (!bumpTargetSpec) bumpTarget = null;
    }
    if (!bumpTarget || !(ITEMS[bumpTarget] || bumpTargetSpec)) {
      return payJson({ ok: false, error: "bump_pair_invalid", base_item: v.item, bump: v.bump }, 422);
    }
    var bumpSpec = ITEMS[bumpTarget] || bumpTargetSpec;
    order.base_item = order.item;
    order.bump = v.bump;
    order.item = bumpTarget;
    order.item_name = bumpSpec.name;
    order.amount_cents = bumpSpec.amount_cents;
    order.list_amount_cents = bumpSpec.amount_cents;
  }
  /* Meta match identifiers (pixel-fix 2026-11-08): snapshot for the
     Purchase CAPI's user_data; absent values leave the order shape
     exactly as before. */
  if (v.fbp) order.fbp = v.fbp;
  if (v.fbc) order.fbc = v.fbc;
  /* REFERRAL V1 attribution: resolve the validated ref code to its
     owner server-side and snapshot both on the order. An unknown code
     leaves the order unattributed — checkout proceeds identically and
     no error is surfaced to the buyer. Price is never touched here. */
  if (v.ref) {
    try {
      /* AFFILIATE PROGRAM (2026-11-08): the affiliate registry is
         consulted FIRST — an affiliate code accrues cash commission in
         the affiliate ledger; a REFERRAL V1 code earns in-site credit.
         The two registries are disjoint (aff_ vs ref_ prefixes). */
      var affOwner = await resolveAffiliateCode(store, v.ref);
      if (affOwner) {
        order.aff_code = v.ref;
        order.aff_email = affOwner;
      } else {
        var refOwner = await resolveReferralCode(store, v.ref);
        if (refOwner) {
          order.ref_code = v.ref;
          order.ref_email = refOwner;
        }
      }
    } catch (e) { /* attribution failure must not block checkout */ }
  }
  /* SET B S1: All-Access upgrade pricing. Credited account: charge
     current lifetime price − available credit, floored so the total
     is never below UPGRADE_CREDIT_FLOOR_CENTS. An account that
     already owns All-Access gets no credit applied. The spend is only
     PLANNED here (allocations on the order); markPaid consumes it.
     Any credit-store failure falls back to the uncredited price —
     never to a guessed discount. */
  if (order.item === "all-courses" && order.email) {
    try {
      if (!(await accountOwnsAllAccess(store, order.email))) {
        var creditRec = await syncUpgradeCredit(store, order.email);
        var plan = planUpgradeCredit(creditRec, PAYWALL_CONFIG.all_courses_bundle_cents);
        if (plan.applied_cents > 0) {
          order.credit_applied_cents = plan.applied_cents;
          order.credit_allocations = plan.allocations;
          order.amount_cents = PAYWALL_CONFIG.all_courses_bundle_cents - plan.applied_cents;
        }
      }
    } catch (e) { /* fall back to list price, documented above */ }
  }
  try {
    await saveOrder(store, order);
  } catch (e) {
    return payJson({ ok: false, error: "store_unavailable" }, 503);
  }
  /* P-5 writer (2026-10-22): per-email order index — pay:byemail:<email>
     accumulates this account's order ids at creation time so the account
     deletion handler (_worker.js) can find one user's orders in O(1)
     instead of scanning the whole pay:order: space. Best-effort: an
     index failure never blocks checkout. */
  if (order.email) {
    try {
      var beKey = "pay:byemail:" + order.email.toLowerCase();
      var beList = [];
      var beRaw = await store.get(beKey);
      if (beRaw) {
        try {
          var beParsed = JSON.parse(beRaw);
          if (Array.isArray(beParsed)) beList = beParsed;
        } catch (e) {}
      }
      if (beList.indexOf(order.id) === -1) {
        beList.push(order.id);
        await store.put(beKey, JSON.stringify(beList));
      }
    } catch (e) { /* index write is best-effort */ }
  }
  /* ABANDONED-CHECKOUT trigger (conversion plays, 2026-11-08): every
     order carrying a buyer email gets its recovery schedule now, so
     abandonment can be emailed even when the buyer never returns —
     the two-step checkout's step-1 capture is what guarantees the
     email exists (checkout-step1 /api/lead record + this order).
     The sweep itself lives in _worker.js (handleAbandonSweep, on the
     worker cron); a paid order closes its own record silently there.
     Best-effort: a schedule-write failure never blocks checkout. */
  if (order.email) {
    try {
      await store.put("abandon:" + order.id, JSON.stringify({
        order_id: order.id,
        email: order.email,
        item: order.item,
        item_name: order.item_name,
        amount_cents: order.amount_cents,
        checkout_url: origin + "/enroll/checkout.html?course=" + encodeURIComponent(order.item),
        created_at: order.created_at,
        sent: [],
        done: false,
      }));
    } catch (e) { /* best-effort — checkout proceeds unscheduled */ }
  }

  try {
    if (v.provider === "stripe") {
      var s = await stripeCreateCheckoutSession(env, order, origin);
      order.provider_ref = s.session_id;
      order.status = "pending";
      await saveOrder(store, order);
      /* Meta CAPI InitiateCheckout (pixel-fix 2026-11-08): the Stripe
         session exists and the order is stored pending — checkout has
         verifiably started. Best-effort; no-op until META_CAPI_TOKEN. */
      try { await metaCapiInitiateCheckout(env, order, request); } catch (e) {}
      return payJson({ ok: true, order_id: order.id, provider: "stripe", redirect_url: s.url, amount_cents: order.amount_cents, list_amount_cents: order.list_amount_cents, credit_applied_cents: order.credit_applied_cents || 0 });
    }
    if (v.provider === "paypal") {
      var p = await paypalCreateOrder(env, order, origin);
      order.provider_ref = p.paypal_order_id;
      order.status = "pending";
      await saveOrder(store, order);
      try { await metaCapiInitiateCheckout(env, order, request); } catch (e) {}
      try { await store.put("pay:pp:" + p.paypal_order_id, order.id); } catch (e) {}
      return payJson({ ok: true, order_id: order.id, provider: "paypal", redirect_url: p.approve_url, amount_cents: order.amount_cents, list_amount_cents: order.list_amount_cents, credit_applied_cents: order.credit_applied_cents || 0 });
    }
    if (v.provider === "direct") {
      /* Direct crypto (restored 2026-10-30, SOURCED set only): resolve
         the requested coin's receiving address NOW. Missing or
         malformed → the order is marked failed and the create fails
         closed (503 coin_address_missing) — never a fallback to
         another coin's address, never a silent misroute. */
      var dCoin = v.coin;
      var dAddress = cryptoCoinAddress(env, dCoin);
      if (!dAddress) {
        order.status = "failed";
        order.note = "coin_address_missing";
        await saveOrder(store, order);
        return payJson({ ok: false, error: "coin_address_missing", coin: dCoin.code }, 503);
      }
      order.direct = {
        address: dAddress,
        source: dCoin.address ? "public_record" : "env",
        qr_payload: directQrPayload(dCoin, dAddress),
        network: dCoin.network,
        network_note: dCoin.network_note,
      };
      order.status = "pending";
      await saveOrder(store, order);
      try { await metaCapiInitiateCheckout(env, order, request); } catch (e) {}
      return payJson({
        ok: true,
        order_id: order.id,
        provider: "direct",
        coin: dCoin.code,
        coin_name: dCoin.name,
        amount_cents: order.amount_cents,
        list_amount_cents: order.list_amount_cents,
        credit_applied_cents: order.credit_applied_cents || 0,
        currency: "USD",
        direct: order.direct,
        confirmation: "manual_review",
      });
    }
    /* NOWPayments stays archived in retired-payment-rails.js. PayPal is
       handled by its branch above (2026-11-01). validateCreate has
       already rejected every other provider, so the fall-through below
       is unreachable defense-in-depth. */
  } catch (e) {
    order.status = "failed";
    try {
      await saveOrder(store, order);
    } catch (e2) {}
    var msg = (e && e.message) || "provider_error";
    return payJson({ ok: false, error: "provider_error", detail: msg.slice(0, 200) }, 502);
  }
  return payJson({ ok: false, error: "provider_invalid" }, 422);
}

/* Enhanced conversions (2026-10-24): SHA-256 hex of the normalized
   buyer email, computed server-side so the raw email never leaves the
   worker. Returned by handleStatus only for paid orders; the client
   forwards the hash to gtag user_data on the Purchase conversion. */
async function payEmailSha256(email) {
  try {
    var em = String(email || "").trim().toLowerCase();
    if (!em) return null;
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(em));
    var bytes = new Uint8Array(buf);
    var hex = "";
    for (var i = 0; i < bytes.length; i++) hex += bytes[i].toString(16).padStart(2, "0");
    return hex;
  } catch (e) { return null; }
}

async function handleStatus(request, env, store) {
  if (request.method !== "GET") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var url = new URL(request.url);
  var order = await getOrder(store, url.searchParams.get("order") || "");
  if (!order) return payJson({ ok: false, error: "not_found" }, 404);
  var emailSha256 = order.status === "paid" ? await payEmailSha256(order.email) : null;
  /* P-3 (2026-10-22): opportunistically backfill the pay:pi: index from
     this live path when the payment intent is known, so refund-time
     resolution hits the index instead of the capped fallback scan. */
  if (order.status === "paid" && order.stripe_payment_intent) {
    try { await store.put("pay:pi:" + order.stripe_payment_intent, order.id); } catch (e) {}
  }
  return payJson({
    ok: true,
    order_id: order.id,
    uetr: order.uetr || null,
    provider: order.provider,
    item: order.item,
    item_name: order.item_name,
    amount_cents: order.amount_cents,
    email_sha256: emailSha256,
    list_amount_cents: order.list_amount_cents != null ? order.list_amount_cents : order.amount_cents,
    credit_applied_cents: order.credit_applied_cents || 0,
    ref_code: order.ref_code || null,
    currency: order.currency,
    coin: order.coin || "",
    status: order.status,
    paid_at: order.paid_at || null,
    refunded_at: order.refunded_at || null,
    created_at: order.created_at,
  });
}

/* Webhook secret resolution (2026-10-30, conversion-fix): verification
   accepts EITHER the KV-managed secret written by the webhook resync
   route (pay:config:stripe_webhook_secret) OR the STRIPE_WEBHOOK_SECRET
   env secret. Root cause of the Oct 27+ delivery failures: the deployed
   verifier is provably correct (node test vectors pass), the endpoint is
   routed and the env secret is present (400, not 503) — the Stripe-side
   endpoint signing secret and the worker secret had drifted apart, and
   with the Stripe connector in reauthorization_required there was no
   agent-side way to re-pair them. The resync route below re-pairs them
   from inside the worker using the worker's own Stripe key. */
var PAY_CFG_WEBHOOK_SECRET_KEY = "pay:config:stripe_webhook_secret";
var PAY_CFG_WEBHOOK_ENDPOINT_KEY = "pay:config:stripe_webhook_endpoint";
var WEBHOOK_URL = "https://interstitiumlabs.dev/api/pay/webhook/stripe";
var WEBHOOK_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.expired",
  "charge.refunded",
  "refund.created",
  "refund.updated",
];

async function webhookSecretCandidates(env, store) {
  var out = [];
  try {
    var kvSecret = await store.get(PAY_CFG_WEBHOOK_SECRET_KEY);
    if (kvSecret) out.push(String(kvSecret));
  } catch (e) { /* KV read error: fall back to the env secret alone */ }
  if (env.STRIPE_WEBHOOK_SECRET && out.indexOf(env.STRIPE_WEBHOOK_SECRET) < 0) {
    out.push(env.STRIPE_WEBHOOK_SECRET);
  }
  return out;
}

async function handleStripeWebhook(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var raw = await request.text();
  var sig = request.headers.get("stripe-signature") || "";
  var secrets = await webhookSecretCandidates(env, store);
  if (!secrets.length) return payJson({ ok: false, error: "webhook_not_configured" }, 503);
  var okSig = false;
  for (var si = 0; si < secrets.length; si++) {
    if (await verifyStripeSignature(raw, sig, secrets[si])) { okSig = true; break; }
  }
  if (!okSig) return payJson({ ok: false, error: "signature_invalid" }, 400);
  var event = null;
  try {
    event = JSON.parse(raw);
  } catch (e) {
    return payJson({ ok: false, error: "bad_json" }, 400);
  }
  var type = event.type || "";
  var obj = event.data && event.data.object ? event.data.object : {};
  var orderId = (obj.metadata && obj.metadata.order_id) || "";
  if (type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") {
    /* S-2 (2026-10-22): the webhook is the authoritative paid path, so it
       verifies the session was ACTUALLY paid before markPaid:
         - payment_status must be "paid"; "no_payment_required" is
           accepted ONLY when amount_total is exactly 0 (a fully
           discounted session — no money moves, nothing to verify);
         - a completed-but-unpaid session (delayed/async payment methods)
           stays pending — checkout.session.async_payment_succeeded,
           handled by this same branch, settles it when funds clear;
         - amount_total ABSENT on a payment-mode session FAILS CLOSED
           (the old code skipped the only cross-check in that case);
         - currency must be "usd" (this catalog sells in USD only). */
    var order = await getOrder(store, orderId);
    if (order) {
      var amtAbsent = obj.amount_total === undefined || obj.amount_total === null;
      var paidStatus =
        obj.payment_status === "paid" ||
        (obj.payment_status === "no_payment_required" && !amtAbsent && Number(obj.amount_total) === 0);
      if (!paidStatus) {
        order.note = "session_completed_unpaid:" + String(obj.payment_status || "unknown");
        await saveOrder(store, order);
      } else if (String(obj.currency || "").toLowerCase() !== CURRENCY) {
        order.status = "failed";
        order.note = "currency_mismatch";
        await saveOrder(store, order);
      } else if (obj.payment_status === "paid" && amtAbsent && (!obj.mode || obj.mode === "payment")) {
        order.status = "failed";
        order.note = "amount_missing";
        await saveOrder(store, order);
      } else if (obj.payment_status === "paid" && Number(obj.amount_total) !== order.amount_cents) {
        order.status = "failed";
        order.note = "amount_mismatch";
        await saveOrder(store, order);
      } else {
        var paidTransition = await markPaid(store, order, obj.id, { stripe_payment_intent: obj.payment_intent || "" });
        /* OpenAI CAPI Purchase rides the exactly-once transition:
           re-delivered webhooks return already=true and never re-send.
           Best-effort; a no-op until env.OPENAI_CAPI_KEY is set.
           Meta CAPI Purchase (pixel-fix 2026-11-08) rides the same
           transition on the same terms; no-op until META_CAPI_TOKEN. */
        if (paidTransition && paidTransition.already === false) {
          try { await openAiCapiPurchase(env, order); } catch (e) {}
          try { await metaCapiPurchase(env, order); } catch (e) {}
        }
      }
    }
  } else if (type === "checkout.session.expired") {
    var expired = await getOrder(store, orderId);
    if (expired && expired.status !== "paid") {
      expired.status = "expired";
      /* FUNNEL LOOP backlog #2 (2026-11-30): persist Stripe's hosted
         recovery URL (generated because the session was created with
         after_expiration.recovery enabled) so recovered-vs-expired is
         measurable from the order record. No email is sent here — the
         KV abandon sweep in _worker.js is the single recovery sender. */
      var recObj = obj.after_expiration && obj.after_expiration.recovery ? obj.after_expiration.recovery : null;
      if (recObj && recObj.url) {
        expired.recovery_url = String(recObj.url);
        if (recObj.expires_at) expired.recovery_expires_at = Number(recObj.expires_at);
      }
      await saveOrder(store, expired);
    }
  } else if (type === "charge.refunded") {
    // obj is a Charge: payment_intent + amount_refunded/amount carry the
    // refund; metadata.order_id is normally absent on charges, so
    // markRefunded resolves via the pay:pi: index / KV scan.
    var refundResult = await markRefunded(store, env, {
      orderIdHint: orderId,
      paymentIntent: obj.payment_intent || "",
      chargeId: obj.id || "",
      amountRefunded: obj.amount_refunded,
      amountTotal: obj.amount,
      refundedFlag: obj.refunded === true,
    });
    return payJson({ ok: true, received: type, refund: refundResult });
  } else if (type === "refund.created" || type === "refund.updated") {
    // obj is a Refund; only a succeeded refund settles money back. A Refund
    // alone cannot prove full-vs-partial (it lacks the charge total), so
    // reconcile from the Charge fetched at the Stripe API.
    if (obj.status === "succeeded" && obj.charge && env.STRIPE_SECRET_KEY) {
      try {
        var rch = await stripeRetrieveCharge(env, obj.charge);
        var refundResult2 = await markRefunded(store, env, {
          orderIdHint: orderId,
          paymentIntent: rch.payment_intent || obj.payment_intent || "",
          chargeId: rch.id || obj.charge,
          amountRefunded: rch.amount_refunded,
          amountTotal: rch.amount,
          refundedFlag: rch.refunded === true,
        });
        return payJson({ ok: true, received: type, refund: refundResult2 });
      } catch (e) { /* fall through to the plain ack below */ }
    }
  }
  return payJson({ ok: true, received: type });
}

/* ---------------- webhook endpoint resync (2026-10-30, conversion-fix) ----------------
   Owner-gated repair route for the drifted webhook signing secret.
   Uses ONLY the worker's own STRIPE_SECRET_KEY (it never leaves the
   worker): lists the account's webhook endpoints, creates a fresh
   endpoint for the canonical URL subscribed to exactly the events
   handleStripeWebhook consumes, stores the new signing secret in KV
   (pay:config:stripe_webhook_secret — never returned in any response),
   self-checks the stored secret against verifyStripeSignature, and
   only then disables the pre-existing same-URL endpoints (reversible;
   nothing is deleted) so Stripe stops failing deliveries against the
   drifted secret and the Nov 5 disable deadline binds an endpoint
   that no longer matters. */

async function stripeApiJson(env, method, pathQ, params) {
  var init = {
    method: method,
    headers: { authorization: "Bearer " + env.STRIPE_SECRET_KEY },
  };
  if (params) {
    init.headers["content-type"] = "application/x-www-form-urlencoded";
    init.body = stripeForm(params);
  }
  var res = await payFetch(env, stripeApiBase() + pathQ, init);
  var data = await res.json().catch(function () { return null; });
  if (!res.ok || !data) {
    throw new Error(
      "stripe_api_failed:" + method + " " + pathQ + ":" + res.status +
      (data && data.error && data.error.message ? ":" + data.error.message : "")
    );
  }
  return data;
}

async function payOwnerGate(request, env, action) {
  var ok = false;
  try { ok = typeof isOwner === "function" ? await isOwner(request, env) : false; } catch (e) { ok = false; }
  if (!ok && typeof authLog === "function") {
    await authLog(env, request, action + "_failed", null, { reason: "bad_token" });
  }
  return ok;
}

/* D-CF-08 BRANDING (2026-10-30; v2 same day, owner order 16:28 EDT —
   the ANIMATED logo goes on Stripe): owner-gated Stripe account
   branding. Status reads the account's branding block + public
   business profile back; apply sets the canon colors (#c9a227 /
   #0a0f1d) and uploads the canonical ANIMATED with-headphones mark
   (192x192, 42-frame GIF, served from the site's own assets) to
   Stripe Files as logo + icon. Stripe's branding slots are
   documented as still-image slots, so acceptance of the GIF is an
   empirical question this route answers with evidence, per slot:
   if the GIF upload OR the account update naming a GIF file is
   rejected for a slot, that slot falls back to the canon frame0
   still of the SAME mark and the response carries the Stripe error
   as `rejection` evidence plus logo_asset/icon_asset =
   "frame0_still_fallback" (vs "animated_gif" on acceptance). Then
   the account is read back so the response carries before/after
   proof. Stripe writes run on the worker's server-side key — the
   same authority pattern as the webhook resync route. */
function brandingOf(acct) {
  var s = (acct && acct.settings && acct.settings.branding) || {};
  return { logo: s.logo || null, icon: s.icon || null, primary_color: s.primary_color || null, secondary_color: s.secondary_color || null };
}
function businessProfileOf(acct) {
  var bp = (acct && acct.business_profile) || {};
  return {
    name: bp.name || null,
    url: bp.url || null,
    support_email_set: !!bp.support_email,
    support_phone_set: !!bp.support_phone,
    support_url: bp.support_url || null,
    dashboard_display_name: (((acct || {}).settings || {}).dashboard || {}).display_name || null,
    statement_descriptor: (((acct || {}).settings || {}).payments || {}).statement_descriptor || null,
  };
}
async function handleAdminBrandingStatus(request, env, store) {
  if (!(await payOwnerGate(request, env, "branding_status"))) {
    return payJson({ ok: false, error: "unauthorized" }, 401);
  }
  if (!env.STRIPE_SECRET_KEY) return payJson({ ok: false, error: "stripe_not_configured" }, 503);
  try {
    var acct = await stripeApiJson(env, "GET", "/account");
    return payJson({ ok: true, account: acct.id, charges_enabled: !!acct.charges_enabled, payouts_enabled: !!acct.payouts_enabled, branding: brandingOf(acct), business_profile: businessProfileOf(acct) });
  } catch (e) {
    return payJson({ ok: false, error: "branding_read_failed", detail: String((e && e.message) || e).slice(0, 300) }, 502);
  }
}
async function handleAdminBrandingApply(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  if (!(await payOwnerGate(request, env, "branding_apply"))) {
    return payJson({ ok: false, error: "unauthorized" }, 401);
  }
  if (!env.STRIPE_SECRET_KEY) return payJson({ ok: false, error: "stripe_not_configured" }, 503);
  try {
    var acct = await stripeApiJson(env, "GET", "/account");
    var before = brandingOf(acct);
    var fetchAsset = async function (path) {
      if (!(env.ASSETS && typeof env.ASSETS.fetch === "function")) return null;
      var r = await env.ASSETS.fetch(new Request(new URL(path, request.url).toString()));
      if (!r || !r.ok) return null;
      return await r.arrayBuffer();
    };
    var gifBytes = await fetchAsset("/assets/il-logo-animated-headphones.gif");
    var pngBytes = await fetchAsset("/assets/il-logo-animated-frame0.png");
    if (!pngBytes) return payJson({ ok: false, error: "canon_asset_unavailable" }, 502);
    var upload = async function (purpose, bytes, type, filename) {
      var fd = new FormData();
      fd.append("purpose", purpose);
      fd.append("file", new Blob([bytes], { type: type }), filename);
      var fr = await payFetch(env, "https://files.stripe.com/v1/files", {
        method: "POST",
        headers: { authorization: "Bearer " + env.STRIPE_SECRET_KEY },
        body: fd,
      });
      var fj = await fr.json().catch(function () { return null; });
      if (!fr.ok || !fj || !fj.id) throw new Error("stripe_file_upload_failed:" + purpose + ":" + fr.status + (fj && fj.error && fj.error.message ? ":" + fj.error.message : ""));
      return fj.id;
    };
    /* Per-slot candidates: animated GIF first (owner's explicit
       order), frame0 still of the same mark as the fallback. An
       upload failure is captured, not thrown, so the other slot and
       the fallback path still run. */
    var slot = async function (purpose) {
      var out = { gifId: null, gifError: null, pngId: null };
      if (gifBytes) {
        try { out.gifId = await upload(purpose, gifBytes, "image/gif", "il-logo-animated-headphones.gif"); }
        catch (e) { out.gifError = String((e && e.message) || e).slice(0, 300); }
      } else {
        out.gifError = "animated_asset_unavailable";
      }
      out.pngId = await upload(purpose, pngBytes, "image/png", "il-logo-animated-frame0.png");
      return out;
    };
    var logoSlot = await slot("business_logo");
    var iconSlot = await slot("business_icon");
    var setBranding = async function (logoId, iconId) {
      await stripeApiJson(env, "POST", "/accounts/" + acct.id, {
        "settings[branding][primary_color]": "#c9a227",
        "settings[branding][secondary_color]": "#0a0f1d",
        "settings[branding][logo]": logoId,
        "settings[branding][icon]": iconId,
      });
    };
    var logoId = logoSlot.gifId || logoSlot.pngId;
    var iconId = iconSlot.gifId || iconSlot.pngId;
    var rejection = { logo: logoSlot.gifError, icon: iconSlot.gifError, update: null };
    try {
      await setBranding(logoId, iconId);
    } catch (e) {
      /* A GIF file id was named and Stripe refused the update:
         retry the whole branding write on the stills and keep the
         refusal as evidence. */
      if (logoId !== logoSlot.pngId || iconId !== iconSlot.pngId) {
        rejection.update = String((e && e.message) || e).slice(0, 300);
        logoId = logoSlot.pngId;
        iconId = iconSlot.pngId;
        await setBranding(logoId, iconId);
      } else { throw e; }
    }
    var afterAcct = await stripeApiJson(env, "GET", "/account");
    var after = brandingOf(afterAcct);
    var applied = {
      logo_asset: after.logo === logoSlot.gifId && !!logoSlot.gifId ? "animated_gif" : "frame0_still_fallback",
      icon_asset: after.icon === iconSlot.gifId && !!iconSlot.gifId ? "animated_gif" : "frame0_still_fallback",
      logo_file: after.logo,
      icon_file: after.icon,
      rejection: rejection,
    };
    if (typeof authLog === "function") {
      await authLog(env, request, "branding_apply", null, { before: before, after: after, applied: applied });
    }
    return payJson({ ok: true, account: acct.id, before: before, after: after, applied: applied, business_profile: businessProfileOf(afterAcct), canon: after.primary_color === "#c9a227" && after.secondary_color === "#0a0f1d" && after.logo === logoId && after.icon === iconId });
  } catch (e) {
    return payJson({ ok: false, error: "branding_apply_failed", detail: String((e && e.message) || e).slice(0, 300) }, 502);
  }
}

async function handleAdminWebhookResync(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  if (!(await payOwnerGate(request, env, "webhook_resync"))) {
    return payJson({ ok: false, error: "unauthorized" }, 401);
  }
  if (!env.STRIPE_SECRET_KEY) return payJson({ ok: false, error: "stripe_not_configured" }, 503);
  var existing = [];
  try {
    var list = await stripeApiJson(env, "GET", "/webhook_endpoints?limit=100");
    existing = (list.data || []).filter(function (ep) { return ep && ep.url === WEBHOOK_URL; });
  } catch (e) {
    return payJson({ ok: false, error: "stripe_list_failed", detail: String(e && e.message || e) }, 502);
  }
  var createParams = { url: WEBHOOK_URL, description: "Interstitium Labs — conversion-fix resync 2026-10-30 (agent-managed; supersedes drifted-secret endpoint)" };
  for (var ei = 0; ei < WEBHOOK_EVENTS.length; ei++) {
    createParams["enabled_events[" + ei + "]"] = WEBHOOK_EVENTS[ei];
  }
  var created = null;
  try {
    created = await stripeApiJson(env, "POST", "/webhook_endpoints", createParams);
  } catch (e) {
    return payJson({ ok: false, error: "stripe_create_failed", detail: String(e && e.message || e) }, 502);
  }
  if (!created || !created.id || !created.secret) {
    return payJson({ ok: false, error: "stripe_create_no_secret" }, 502);
  }
  await store.put(PAY_CFG_WEBHOOK_SECRET_KEY, String(created.secret));
  await store.put(PAY_CFG_WEBHOOK_ENDPOINT_KEY, JSON.stringify({
    endpoint_id: created.id,
    url: WEBHOOK_URL,
    events: WEBHOOK_EVENTS,
    created_at: nowIso(),
    via: "admin_webhook_resync",
  }));
  /* Self-check: the stored secret must verify a fresh signature before
     anything downstream changes. (KV is eventually consistent — the
     status route re-reads with delay before anyone concludes failure.) */
  var probeBody = JSON.stringify({ id: "evt_resync_selfcheck", type: "ping" });
  var probeT = String(Math.floor(Date.now() / 1000));
  var probeSig = await hmacHex("SHA-256", String(created.secret), probeT + "." + probeBody);
  var selfOk = await verifyStripeSignature(probeBody, "t=" + probeT + ",v1=" + probeSig, String(created.secret));
  if (!selfOk) {
    return payJson({ ok: false, error: "resync_selfcheck_failed", endpoint_id: created.id }, 500);
  }
  var disabledOld = [];
  var disableFailed = [];
  for (var di = 0; di < existing.length; di++) {
    var ep = existing[di];
    if (!ep.id || ep.id === created.id || ep.disabled) { if (ep && ep.id) disabledOld.push(ep.id + ":already_disabled"); continue; }
    try {
      await stripeApiJson(env, "POST", "/webhook_endpoints/" + encodeURIComponent(ep.id), { disabled: "true" });
      disabledOld.push(ep.id);
    } catch (e) {
      disableFailed.push(ep.id);
    }
  }
  if (typeof authLog === "function") {
    await authLog(env, request, "sensitive_action", null, {
      action: "pay_webhook_resync", endpoint_id: created.id, disabled_old: disabledOld.join(","),
    });
  }
  return payJson({
    ok: true,
    endpoint_id: created.id,
    url: WEBHOOK_URL,
    events: WEBHOOK_EVENTS,
    secret_stored: "kv",
    selfcheck: true,
    disabled_old: disabledOld,
    disable_failed: disableFailed,
  });
}

async function handleAdminWebhookStatus(request, env, store) {
  if (request.method !== "GET") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  if (!(await payOwnerGate(request, env, "webhook_status"))) {
    return payJson({ ok: false, error: "unauthorized" }, 401);
  }
  var kvSecretPresent = false;
  var kvEndpoint = null;
  try { kvSecretPresent = !!(await store.get(PAY_CFG_WEBHOOK_SECRET_KEY)); } catch (e) {}
  try {
    var rawEp = await store.get(PAY_CFG_WEBHOOK_ENDPOINT_KEY);
    if (rawEp) kvEndpoint = JSON.parse(rawEp);
  } catch (e) {}
  var out = {
    ok: true,
    url: WEBHOOK_URL,
    events: WEBHOOK_EVENTS,
    env_secret_present: !!env.STRIPE_WEBHOOK_SECRET,
    kv_secret_present: kvSecretPresent,
    kv_endpoint: kvEndpoint,
    stripe: null,
  };
  if (env.STRIPE_SECRET_KEY) {
    try {
      var list = await stripeApiJson(env, "GET", "/webhook_endpoints?limit=100");
      out.stripe = {
        total_endpoints: (list.data || []).length,
        canonical_url_endpoints: (list.data || [])
          .filter(function (ep) { return ep && ep.url === WEBHOOK_URL; })
          .map(function (ep) {
            return { id: ep.id, status: ep.status || null, disabled: !!ep.disabled, created: ep.created || null, enabled_events: ep.enabled_events || null };
          }),
      };
    } catch (e) {
      out.stripe = { error: String(e && e.message || e) };
    }
  }
  return payJson(out);
}

/* Admin-confirm hook (2026-10-08). Owner-only: after manually verifying
 * an otherwise-pending payment, the owner calls this to mark the order
 * paid. (Owner auth is session-or-Bearer via isOwner — the body
 * admin_token is retired, see below.) The signed entitlement token is
 * returned in the body (the owner relays it or lets the buyer hit
 * /api/pay/entitlement on a paid order). */
async function handleAdminConfirm(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  if (!env.ADMIN_TOKEN) {
    console.log("pay/admin/confirm: ADMIN_TOKEN not set — failing closed");
    return payJson(
      { ok: false, error: "admin_not_configured", hint: "set ADMIN_TOKEN via wrangler secret" },
      503
    );
  }
  var body = null;
  try {
    body = await request.json();
  } catch (e) {
    return payJson({ ok: false, error: "bad_json" }, 422);
  }
  /* P0-1: body admin_token retired — never honored, even if correct. */
  if (body && body.admin_token !== undefined && body.admin_token !== null && String(body.admin_token) !== '') {
    // authLog lives in _worker.js (same concatenated bundle scope); the
    // typeof guard keeps this file runnable standalone in node tests.
    if (typeof authLog === "function") {
      await authLog(env, request, "admin_confirm_failed", null, { reason: "retired_token" });
    }
    return payJson({ ok: false, error: "admin_token_retired",
      message: "Body admin_token is retired; use your login session." }, 400);
  }
  /* P0-1: owner = login session (primary) or ADMIN_TOKEN Bearer header (break-glass).
     isOwner() is declared in _worker.js (concatenated AFTER this file);
     async function declarations hoist across the bundle scope. */
  var _isOwner = false;
  try { _isOwner = await isOwner(request, env); } catch (e) { _isOwner = false; }
  if (!_isOwner) {
    // Zero trust (2026-10-11): audit every failed owner-gate attempt.
    if (typeof authLog === "function") {
      await authLog(env, request, "admin_confirm_failed", null, { reason: "bad_token" });
    }
    return payJson({ ok: false, error: "unauthorized" }, 401);
  }
  var orderId = body && body.order ? String(body.order).trim() : "";
  var order = await getOrder(store, orderId);
  if (!order) return payJson({ ok: false, error: "not_found" }, 404);
  if (order.status === "paid") return payJson({ ok: false, error: "already_paid" }, 409);
  /* §4 OFAC re-screen (removed 2026-10-22 as dead code while the
     direct rail was retired; RESTORED 2026-10-30 with the rail):
     handleTxSubmit sets order.from_address again, so before ANY order
     is marked paid, a recorded sender address is re-screened against
     the OFAC SDN crypto list (screenAddress + SDN_ADDR, both live in
     the bundle again). A match can NEVER be confirmed paid. */
  if (order.from_address) {
    var confirmScreen = screenAddress(order.from_address);
    if (confirmScreen === "blocked") {
      order.status = "blocked";
      order.blocked_reason = "sanctions_sdn_match";
      order.updated_at = nowIso();
      try { await saveOrder(store, order); } catch (e) {}
      return payJson({ ok: false, error: "sanctions_blocked" }, 403);
    }
    order.admin_screening = confirmScreen;
  }
  await markPaid(store, order, "admin:confirmed", {
    admin_confirmed_at: nowIso(),
    admin_note: body && body.note ? String(body.note).slice(0, 500) : "",
  });
  if (typeof authLog === "function") {
    await authLog(env, request, "sensitive_action", null, { action: "pay_admin_confirm", order: order.id, item: order.item || null });
  }
  var entitlement = null;
  if (env.ENTITLEMENT_SECRET && order.item && (ITEMS[order.item] || {}).kind !== "tier") {
    entitlement = await signEntitlement(
      env.ENTITLEMENT_SECRET,
      entitlementScopeForItem(order.item),
      entitlementClaimsForOrder(order)
    );
  }
  return payJson({
    ok: true,
    order_id: order.id,
    status: "paid",
    item: order.item,
    // The owner can relay this token, or the buyer calls /api/pay/entitlement.
    entitlement: entitlement,
  });
}

/* Entitlement issuance (2026-10-08). After ANY successful payment, the
 * client POSTs {order} here; a paid course/bundle order returns the signed
 * il_entitlement cookie the course paywall (_worker.js) checks. Fails closed
 * when ENTITLEMENT_SECRET is unset.
 * S-8 (2026-10-22): minting is bound to PROOF, not the bare order id —
 * the caller must present either the short-lived signed proof cookie the
 * Stripe return handler set after server-side paid verification for this
 * order, or a signed-in session whose verified email matches the order's
 * email. A bare leaked order id no longer mints anything. */
async function handleEntitlement(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var body = null;
  try {
    body = await request.json();
  } catch (e) {
    return payJson({ ok: false, error: "bad_json" }, 422);
  }
  var orderId = body && body.order ? String(body.order).trim() : "";
  if (!orderId || !/^[A-Za-z0-9_-]{1,80}$/.test(orderId)) {
    return payJson({ ok: false, error: "order_invalid" }, 422);
  }
  var order = await getOrder(store, orderId);
  if (!order) return payJson({ ok: false, error: "not_found" }, 404);
  if (order.status !== "paid") {
    return payJson({ ok: false, error: "not_paid", status: order.status }, 402);
  }
  var kind = (ITEMS[order.item] || {}).kind || "";
  /* SET B S3: track-bundle orders mint a "track:<slug>" scope token. */
  if (kind !== "course" && kind !== "bundle" && kind !== "track-bundle" && kind !== "tripwire-sprint") {
    return payJson({ ok: false, error: "entitlement_not_applicable", item: order.item }, 422);
  }
  if (!env.ENTITLEMENT_SECRET) {
    console.log("pay/entitlement: ENTITLEMENT_SECRET not set — failing closed");
    return payJson(
      { ok: false, error: "entitlement_secret_not_set", hint: "owner: wrangler secret put ENTITLEMENT_SECRET" },
      503
    );
  }
  /* S-8 proof check: (a) valid il_pay_proof cookie for THIS order, or
     (b) signed-in session whose verified email matches the order email.
     readSession is _worker.js's (bundle scope, request time only); its
     record is the address proven at sign-in, never a request parameter.
     Both paths fail closed on any error. */
  var proofOk = false;
  try {
    proofOk = await verifyPayProof(
      env.ENTITLEMENT_SECRET,
      payCookie(request, PAY_PROOF_COOKIE),
      order.id
    );
  } catch (e) { proofOk = false; }
  if (!proofOk && order.email) {
    try {
      if (typeof readSession === "function") {
        var sess = await readSession(request, env);
        if (
          sess &&
          sess.email &&
          String(sess.email).toLowerCase() === String(order.email).toLowerCase()
        ) {
          proofOk = true;
        }
      }
    } catch (e) { /* session read failure fails closed */ }
  }
  if (!proofOk) {
    return payJson({ ok: false, error: "entitlement_proof_required" }, 401);
  }
  var scope = entitlementScopeForItem(order.item);
  var token = await signEntitlement(env.ENTITLEMENT_SECRET, scope, entitlementClaimsForOrder(order));
  var entHeaders = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "set-cookie": entitlementSetCookieHeader(token, entitlementTtlForItem(order.item)),
  };
  var secH = paySecurityHeaders();
  for (var sk in secH) entHeaders[sk] = secH[sk];
  return new Response(JSON.stringify({ ok: true, course: scope }), {
    status: 200,
    headers: entHeaders,
  });
}

/* GET /api/pay/entitlements (2026-10-21, G3 integrator — PD-02 staged
   spec: guided-portal/staging/entitlements/worker-entitlements-snippet.md).
   Cookie-scoped: the il_entitlement cookie IS the credential, exactly as
   courseGate treats it. Answers the parsed scopes of the caller's token
   so the portal can list what the buyer owns. Fails closed: no/invalid/
   expired/revoked token -> 200 with empty scopes, never an error, never
   a guess. Revocation parity with _worker.js hasCourseEntitlement: a
   token whose oid has a pay:revoked:<oid> record (markRefunded) is dead,
   and a KV read error on an oid-carrying token denies. */
async function handleEntitlements(request, env, store) {
  if (request.method !== "GET") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var empty = { ok: true, all_access: false, courses: [], orders: [] };
  /* G2 (2026-11-14, connector-fix program): owner/founder recognition.
     hasOwnerEntitlement (_worker.js, same bundle scope) resolves the
     caller's server-side account session; a signed-in owner reports
     full All-Access here, so the portal reflects the same truth the
     course gate already honors instead of presenting the owner a $999
     enroll card. Checked before the token path and independent of
     ENTITLEMENT_SECRET; the purchase-token path below is unchanged
     for everyone else and any error fails closed to it. */
  try {
    if (typeof hasOwnerEntitlement === "function" && (await hasOwnerEntitlement(request, env))) {
      return payJson({ ok: true, all_access: true, courses: [], orders: [], via: "owner" });
    }
  } catch (e) { /* fail closed to the token path */ }
  /* Comped/family branch (2026-11-16, privilege separation): a signed-in
     comped session reports full All-Access with a distinct via value so
     comped sessions stay countable as comped — never merged into owner
     counts and never counted as orders/revenue (orders: [], and no
     order record is written by an entitlement read). */
  try {
    if (typeof hasCompedEntitlement === "function" && (await hasCompedEntitlement(request, env))) {
      return payJson({ ok: true, all_access: true, courses: [], orders: [], via: "comped" });
    }
  } catch (e) { /* fail closed to the token path */ }
  if (!env.ENTITLEMENT_SECRET) return payJson(empty);
  /* M2-4 (2026-10-22): the private cookie parse that used to live here is
     replaced by payCookie -> _worker.js's getCookie (signature-compatible:
     (request, name) -> decoded value | null, exactly the semantics this
     handler relied on). Standalone it returns null and this handler
     answers the empty scope set, failing closed as before. */
  var token = payCookie(request, ENTITLEMENT_COOKIE);
  if (!token) return payJson(empty);
  var v = await verifyEntitlement(env.ENTITLEMENT_SECRET, token);
  if (!v.ok) return payJson(empty);
  if (v.payload.oid) {
    var revoked = null;
    try {
      revoked = await store.get("pay:revoked:" + v.payload.oid);
    } catch (e) {
      return payJson(empty); /* KV error fails closed, as the gate does */
    }
    if (revoked) return payJson(empty);
  }
  var scope = String(v.payload.course || "");
  /* SET B S3: a track:<slug> token lists exactly the bundle's courses
     (expanded server-side from TRACK_BUNDLES) plus the track scope —
     never all_access, never courses outside the bundle. */
  var bundleCourses = trackBundleCourses(scope);
  var out = {
    ok: true,
    all_access: scope === "all-courses",
    courses: bundleCourses ? bundleCourses : (scope && scope !== "all-courses" ? [scope] : []),
    tracks: bundleCourses ? [scope.slice("track:".length)] : [],
    orders: v.payload.oid ? [String(v.payload.oid)] : [],
  };
  return payJson(out);
}

function redirectTo(url, request) {
  return Response.redirect(new URL(url, new URL(request.url).origin).toString(), 303);
}

async function handleStripeReturn(request, env, store) {
  var url = new URL(request.url);
  var sessionId = url.searchParams.get("session_id") || "";
  if (!sessionId || !env.STRIPE_SECRET_KEY) return redirectTo("/enroll/cancel.html", request);
  try {
    var s = await stripeRetrieveSession(env, sessionId);
    var orderId = (s.metadata && s.metadata.order_id) || "";
    var order = await getOrder(store, orderId);
    var proofCookie = "";
    if (order && s.payment_status === "paid") {
      // The webhook cross-checks amount_total; apply the same check on the
      // return redirect so a tampered session cannot mark an order paid.
      if (s.amount_total !== undefined && Number(s.amount_total) !== order.amount_cents) {
        order.status = "failed";
        order.note = "amount_mismatch";
        await saveOrder(store, order);
        return redirectTo("/enroll/cancel.html?reason=amount_mismatch", request);
      }
      var returnTransition = await markPaid(store, order, s.id, { stripe_payment_intent: s.payment_intent || "" });
      /* Meta CAPI Purchase (pixel-fix 2026-11-08): the return path is
         a verified confirmation (session retrieved from Stripe +
         amount cross-checked above), so it fires on a FRESH
         transition exactly like the webhook branch; whichever of the
         two lands first sends, the other sees already=true and skips,
         and the shared event_id (order id) dedupes against any
         browser Purchase from the success page. */
      if (returnTransition && returnTransition.already === false) {
        try { await metaCapiPurchase(env, order); } catch (e) {}
      }
      /* S-8 (2026-10-22): payment is now verified server-side for THIS
         order — mint the short-lived proof cookie that authorizes
         /api/pay/entitlement minting for it (see signPayProof). The
         success page's same-origin fetch carries it automatically. */
      if (env.ENTITLEMENT_SECRET) {
        try {
          proofCookie = payProofSetCookieHeader(
            await signPayProof(env.ENTITLEMENT_SECRET, order.id)
          );
        } catch (e) { proofCookie = ""; }
      }
    }
    var dest = "/enroll/success.html?order=" + encodeURIComponent(order ? order.id : sessionId);
    if (proofCookie) {
      return new Response(null, {
        status: 303,
        headers: {
          location: new URL(dest, new URL(request.url).origin).toString(),
          "set-cookie": proofCookie,
        },
      });
    }
    return redirectTo(dest, request);
  } catch (e) {
    return redirectTo("/enroll/cancel.html?reason=verify_failed", request);
  }
}

/* ================= AFFILIATE PROGRAM (2026-11-08, TATE-DISTILLATE §(b)) ======
   The cash affiliate engine. Spec of record:
   ~/workspace/social/viral-engine-20261106/TATE-DISTILLATE.md §(b) —
   commissions 40% on the $249 course / $549 bundle, 30% on the $999
   Lifetime; upsell attribution within the 60-day last-click window
   pays the difference at the new tier's rate; payouts via Stripe
   Connect Express, monthly, $50 minimum, commissions held 30 days
   against refunds/chargebacks then payable; refunds claw back from
   the next payout. This is SEPARATE from REFERRAL V1 (in-site credit,
   untouched): an order attributed to an affiliate accrues a CASH
   ledger entry here; the same order may also earn REFERRAL V1 credit
   if it carries a ref code — the two programs are disclosed as
   distinct on /affiliates/terms/.

   Identity: the affiliate ID is the affiliate's own minted code
   (aff_<20 hex>, REFERRAL_CODE_RE-shaped so validateCreate accepts it
   as `ref`). A buyer landing with utm_content=<affiliate-id> (or
   ?ref=<affiliate-id>) is attributed when checkout.js sends payload.ref
   (persisted client-side in localStorage il_ref by il-analytics.js —
   the same pipe REFERRAL V1 rides). handleCreate resolves the code
   against the affiliate registry BEFORE the referral registry, so an
   affiliate code lands on order.aff_code/aff_email; a referral code
   lands on order.ref_code/ref_email as before. Lead capture persists
   the affiliate ID onto lead:<hash> (affiliate_id + affiliate_first_id)
   in _worker.js handleLead.

   Records (same IL_ACCOUNTS-backed store as orders):
     pay:affiliate:code:<code>     = { email, code, created_at }
     pay:affiliate:byuser:<email>  = "<code>"
     pay:affiliate:acct:<email>    = { email, code, name, status:
                                       "active"|"paused"|"terminated",
                                       terms_accepted_at, terms_version,
                                       connect_account_id, connect_state:
                                       "not_started"|"onboarding"|
                                       "active"|"restricted",
                                       warnings, created_at, updated_at }
     pay:affiliate:buyer:<email>   = { aff_code, aff_email, first_at,
                                       last_at, last_order_id }
                                     (the buyer's attributed affiliate:
                                     60-day window, LAST-click — updated
                                     on every attributed paid order)
     pay:affiliate:comm:<orderId>  = { id: "acomm:<orderId>", order_id,
                                       aff_code, aff_email, buyer, item,
                                       kind, base_cents, rate_bps,
                                       commission_cents, state:
                                       "held"|"payable"|"paid"|
                                       "clawed_back"|"void",
                                       hold_until, payout_id, created_at,
                                       updated_at, clawback }
                                     (idempotency: one entry per order;
                                     re-delivered webhooks are no-ops)
     pay:affiliate:pay:<payoutId>  = { id, aff_email, aff_code, amount_cents,
                                       entry_ids, state, transfer_id,
                                       created_at, run_by }
     pay:affiliate:ip:<ip>         = { emails: [...], count, first_at,
                                       last_at } (duplicate-account screen)

   Earning rules (spec §(b), enforced here, never argued after the fact):
     - kind "course" or "bootcamp" at list $249 -> 40% of amount paid.
     - kind "track-bundle" at list $549 -> 40% of amount paid.
     - item "all-courses" at list $999 -> 30% of amount PAID (an
       upgrade-credited checkout pays on what was actually charged).
     - UPSELL: when a buyer's later attributed order is a HIGHER tier
       than their first attributed order and lands within 60 days of
       the buyer's first attributed paid order, the entry pays the
       DIFFERENCE between the new tier's full commission and the
       commission already accrued for that buyer (never negative).
       The 60-day anchor is the buyer's first attributed PAID order.
     - No self-referral (buyer == affiliate -> void, reason recorded).
     - Affiliate status not "active" at accrual -> no entry.
     - Tripwire sprint ($39) and unknown kinds earn nothing.
   Hold: payable 30 days after accrual (hold_until). Refund of the
   order (full OR partial — markRefunded calls the clawback in both
   branches) claws the commission back proportionally to the refunded
   fraction: a held/payable entry is marked clawed_back; a PAID entry
   records a negative adjustment entry (acomm:<orderId>:adj) that the
   next payout run nets against the affiliate's balance first.
   Chargeback/refund counters ride the affiliate record (fraud screen
   fields): refunds increment refund_count/refunded_sales_cents on the
   affiliate's attributed orders; the payout run reports the rate. */

var AFFILIATE_TERMS_VERSION = "2026-11-08";
var AFFILIATE_HOLD_DAYS = 30;
var AFFILIATE_WINDOW_DAYS = 60;
var AFFILIATE_MIN_PAYOUT_CENTS = 5000; /* $50 */
var AFFILIATE_RATES = { course: 4000, bootcamp: 4000, bundle: 4000, lifetime: 3000 }; /* bps */

function affiliateCodeKey(code) { return "pay:affiliate:code:" + String(code || ""); }
function affiliateByUserKey(email) { return "pay:affiliate:byuser:" + String(email || "").toLowerCase(); }
function affiliateAcctKey(email) { return "pay:affiliate:acct:" + String(email || "").toLowerCase(); }
function affiliateBuyerKey(email) { return "pay:affiliate:buyer:" + String(email || "").toLowerCase(); }
function affiliateCommKey(orderId) { return "pay:affiliate:comm:" + String(orderId || ""); }
function affiliateIpKey(ip) { return "pay:affiliate:ip:" + String(ip || ""); }

function newAffiliateCode() { return "aff_" + randHex(10); }

function affiliateKindOf(order) {
  if (!order) return "";
  if (String(order.item || "") === "all-courses") return "lifetime";
  var spec = ITEMS[order.item] || {};
  if (spec.kind === "course") return "course";
  if (spec.kind === "track-bundle") return "bundle";
  if (BOOTCAMP_ITEM_RE.test(String(order.item || ""))) return "bootcamp";
  return spec.kind || "";
}
function affiliateRateBps(kind) {
  return Object.prototype.hasOwnProperty.call(AFFILIATE_RATES, kind) ? AFFILIATE_RATES[kind] : 0;
}
/* Full (undiscounted) commission for a kind at its list price. */
function affiliateFullCommissionCents(kind) {
  var list = kind === "lifetime" ? PAYWALL_CONFIG.all_courses_bundle_cents
    : kind === "bundle" ? BUNDLE_PRICE_CENTS
    : PAYWALL_CONFIG.default_course_price_cents;
  return Math.round(list * affiliateRateBps(kind) / 10000);
}
var AFFILIATE_TIER_RANK = { course: 1, bootcamp: 1, bundle: 2, lifetime: 3 };

async function loadAffiliateAcct(store, email) {
  var em = String(email || "").toLowerCase();
  if (!em) return null;
  var raw = null;
  try { raw = await store.get(affiliateAcctKey(em)); } catch (e) {}
  if (!raw) return null;
  try { var rec = JSON.parse(raw); if (rec && typeof rec === "object") return rec; } catch (e) {}
  return null;
}
async function saveAffiliateAcct(store, rec) {
  rec.updated_at = nowIso();
  await store.put(affiliateAcctKey(rec.email), JSON.stringify(rec));
}
/* Resolve an affiliate code to its owner email, or null. Registry-first:
   handleCreate consults this BEFORE resolveReferralCode. */
async function resolveAffiliateCode(store, code) {
  if (!code || !REFERRAL_CODE_RE.test(String(code))) return null;
  var raw = null;
  try { raw = await store.get(affiliateCodeKey(code)); } catch (e) {}
  if (!raw) return null;
  try {
    var rec = JSON.parse(raw);
    if (rec && rec.email) return String(rec.email).toLowerCase();
  } catch (e) {}
  return null;
}
async function loadAffiliateBuyer(store, email) {
  var raw = null;
  try { raw = await store.get(affiliateBuyerKey(email)); } catch (e) {}
  if (!raw) return null;
  try { var rec = JSON.parse(raw); if (rec && typeof rec === "object") return rec; } catch (e) {}
  return null;
}

/* Accrual: called from markPaid at the exactly-once paid transition.
   Best-effort by caller contract — a ledger failure never un-pays an
   order. Every outcome writes (or finds) the per-order entry, so
   webhook replays never double-accrue. */
async function accrueAffiliateCommission(store, order) {
  if (!order || !order.id || !order.aff_code || !order.email) return;
  var key = affiliateCommKey(order.id);
  var prior = null;
  try { prior = await store.get(key); } catch (e) {}
  if (prior) return; /* replay-safe */
  var affEmail = String(order.aff_email || "").toLowerCase();
  var buyer = String(order.email).toLowerCase();
  var kind = affiliateKindOf(order);
  var nowMs = Date.now();
  var entry = {
    id: "acomm:" + order.id,
    order_id: order.id,
    aff_code: String(order.aff_code),
    aff_email: affEmail,
    buyer: buyer,
    item: order.item || "",
    kind: kind,
    base_cents: Number(order.amount_cents) || 0,
    rate_bps: affiliateRateBps(kind),
    commission_cents: 0,
    state: "void",
    reason: "",
    hold_until: "",
    payout_id: "",
    created_at: nowIso(),
    updated_at: nowIso(),
    clawback: null,
  };
  async function saveEntry() { try { await store.put(key, JSON.stringify(entry)); } catch (e) {} }
  var acct = affEmail ? await loadAffiliateAcct(store, affEmail) : null;
  if (!acct) { entry.reason = "affiliate_not_registered"; await saveEntry(); return; }
  if (acct.status !== "active") { entry.reason = "affiliate_" + String(acct.status || "inactive"); await saveEntry(); return; }
  if (buyer === affEmail) { entry.reason = "self_referral"; await saveEntry(); return; }
  if (!entry.rate_bps) { entry.reason = "kind_not_commissionable"; await saveEntry(); return; }

  /* Tier math + the 60-day upsell rule. The buyer's first attributed
     paid order (any affiliate) anchors the window and the tier ladder;
     a later order attributed to THIS affiliate within the window at a
     higher tier pays the commission difference at the new tier's rate. */
  var buyerRec = await loadAffiliateBuyer(store, buyer);
  var firstMs = buyerRec && buyerRec.first_at ? Date.parse(buyerRec.first_at) : NaN;
  var withinWindow = buyerRec && isFinite(firstMs) && (nowMs - firstMs) <= AFFILIATE_WINDOW_DAYS * 86400000;
  var commission = 0;
  if (withinWindow && buyerRec.first_aff_code === entry.aff_code) {
    var prevRank = AFFILIATE_TIER_RANK[buyerRec.highest_kind] || 0;
    var thisRank = AFFILIATE_TIER_RANK[kind] || 0;
    var already = Number(buyerRec.commission_total_cents) || 0;
    if (thisRank > prevRank) {
      commission = Math.max(0, affiliateFullCommissionCents(kind) - already);
      entry.reason = commission > 0 ? "upsell_difference" : "upsell_no_difference";
    } else {
      commission = Math.round((Number(order.amount_cents) || 0) * entry.rate_bps / 10000);
      entry.reason = "standard";
    }
  } else {
    commission = Math.round((Number(order.amount_cents) || 0) * entry.rate_bps / 10000);
    entry.reason = withinWindow ? "standard_new_affiliate" : "standard";
  }
  entry.commission_cents = commission;
  if (commission > 0) {
    entry.state = "held";
    entry.hold_until = new Date(nowMs + AFFILIATE_HOLD_DAYS * 86400000).toISOString();
  } else {
    entry.state = "void";
    if (!entry.reason) entry.reason = "zero_commission";
  }
  await saveEntry();

  /* Buyer attribution record: first-touch anchor is written once;
     last-click fields update on every attributed paid order (60-day
     last-click per spec). Commission totals track THIS affiliate's
     ladder for the buyer only when the anchor affiliate is this one. */
  var rec = buyerRec || { aff_code: entry.aff_code, aff_email: affEmail, first_at: nowIso(), first_aff_code: entry.aff_code, highest_kind: "", commission_total_cents: 0 };
  if (!buyerRec) {
    rec.highest_kind = kind;
    rec.commission_total_cents = commission;
  } else if (rec.first_aff_code === entry.aff_code) {
    if ((AFFILIATE_TIER_RANK[kind] || 0) > (AFFILIATE_TIER_RANK[rec.highest_kind] || 0)) rec.highest_kind = kind;
    rec.commission_total_cents = (Number(rec.commission_total_cents) || 0) + commission;
  }
  rec.aff_code = entry.aff_code;
  rec.aff_email = affEmail;
  rec.last_at = nowIso();
  rec.last_order_id = order.id;
  try { await store.put(affiliateBuyerKey(buyer), JSON.stringify(rec)); } catch (e) {}

  /* Per-affiliate sales counters (fraud/quality monitoring fields). */
  acct.sales_count = (Number(acct.sales_count) || 0) + 1;
  acct.sales_cents = (Number(acct.sales_cents) || 0) + (Number(order.amount_cents) || 0);
  acct.commission_accrued_cents = (Number(acct.commission_accrued_cents) || 0) + commission;
  try { await saveAffiliateAcct(store, acct); } catch (e) {}
}

/* Clawback: called from markRefunded for BOTH full and partial refunds.
   The clawed fraction mirrors the refunded fraction of the order.
   Held/payable entries shrink (to "clawed_back" at 100%); a PAID
   entry spawns a negative adjustment the next payout nets first. */
async function clawbackAffiliateCommission(store, order, refundedFraction) {
  if (!order || !order.id) return;
  var key = affiliateCommKey(order.id);
  var raw = null;
  try { raw = await store.get(key); } catch (e) {}
  if (!raw) return;
  var entry = null;
  try { entry = JSON.parse(raw); } catch (e) { return; }
  if (!entry || entry.clawback) return; /* replay-safe */
  var frac = Number(refundedFraction);
  if (!isFinite(frac) || frac <= 0) frac = 1;
  if (frac > 1) frac = 1;
  var clawCents = Math.round((Number(entry.commission_cents) || 0) * frac);
  entry.clawback = { at: nowIso(), refunded_fraction: frac, clawed_cents: clawCents, from_state: entry.state };
  if (entry.state === "paid") {
    var adjKey = affiliateCommKey(order.id + ":adj");
    var adj = {
      id: "acomm:" + order.id + ":adj",
      order_id: order.id,
      aff_code: entry.aff_code,
      aff_email: entry.aff_email,
      buyer: entry.buyer,
      item: entry.item,
      kind: entry.kind,
      base_cents: 0,
      rate_bps: 0,
      commission_cents: -clawCents,
      state: clawCents > 0 ? "payable" : "void",
      reason: "clawback_adjustment",
      hold_until: nowIso(),
      payout_id: "",
      created_at: nowIso(),
      updated_at: nowIso(),
      clawback: null,
    };
    try { await store.put(adjKey, JSON.stringify(adj)); } catch (e) {}
    entry.state = "clawed_back";
  } else if (entry.state === "held" || entry.state === "payable") {
    entry.commission_cents = (Number(entry.commission_cents) || 0) - clawCents;
    if (entry.commission_cents <= 0) { entry.commission_cents = 0; entry.state = "clawed_back"; }
  }
  entry.updated_at = nowIso();
  try { await store.put(key, JSON.stringify(entry)); } catch (e) {}
  var acct = entry.aff_email ? await loadAffiliateAcct(store, entry.aff_email) : null;
  if (acct) {
    acct.refund_count = (Number(acct.refund_count) || 0) + 1;
    acct.refunded_sales_cents = (Number(acct.refunded_sales_cents) || 0) + Math.round((Number(order.amount_cents) || 0) * frac);
    acct.commission_clawed_cents = (Number(acct.commission_clawed_cents) || 0) + clawCents;
    try { await saveAffiliateAcct(store, acct); } catch (e) {}
  }
}

/* Ledger read model for one affiliate: scans the bounded commission
   prefix for entries owned by the affiliate (KV list is the same
   mechanism resolveStripeOrder's fallback uses; per-affiliate volume
   is small by construction — clip-army scale is hundreds, not 10^5). */
async function affiliateLedgerFor(store, affEmail) {
  var out = { entries: [], clicks: 0, captures: 0, sales: 0, held_cents: 0, payable_cents: 0, paid_cents: 0, clawed_cents: 0 };
  var em = String(affEmail || "").toLowerCase();
  if (typeof store.list !== "function") return out;
  var cursor = undefined;
  for (var page = 0; page < 10; page++) {
    var listed = await store.list({ prefix: "pay:affiliate:comm:", cursor: cursor, limit: 1000 });
    var keys = (listed && listed.keys) || [];
    for (var ci = 0; ci < keys.length; ci += 50) {
      var chunk = keys.slice(ci, ci + 50);
      var vals = await Promise.all(chunk.map(function (k) { return store.get(String(k.name || "")); }));
      for (var cj = 0; cj < vals.length; cj++) {
        if (!vals[cj]) continue;
        var e = null;
        try { e = JSON.parse(vals[cj]); } catch (err) {}
        if (!e || String(e.aff_email || "").toLowerCase() !== em) continue;
        out.entries.push(e);
        if (e.state === "held") out.held_cents += Number(e.commission_cents) || 0;
        if (e.state === "payable") out.payable_cents += Number(e.commission_cents) || 0;
        if (e.state === "paid") { out.paid_cents += Number(e.commission_cents) || 0; out.sales += 1; }
        if (e.state === "held" || e.state === "payable") out.sales += 1;
        if (e.clawback) out.clawed_cents += Number(e.clawback.clawed_cents) || 0;
      }
    }
    if (!listed || listed.list_complete || !listed.cursor) break;
    cursor = listed.cursor;
  }
  out.entries.sort(function (a, b) { return String(b.created_at || "").localeCompare(String(a.created_at || "")); });
  return out;
}
/* State promotion: held -> payable once hold_until passes. Applied on
   read (dashboard) and at payout time — no cron exists in a worker. */
async function affiliatePromotePayable(store, ledger) {
  var now = Date.now();
  for (var i = 0; i < ledger.entries.length; i++) {
    var e = ledger.entries[i];
    if (e.state === "held" && e.hold_until && Date.parse(e.hold_until) <= now) {
      e.state = "payable";
      e.updated_at = nowIso();
      try { await store.put(affiliateCommKey(e.order_id) , JSON.stringify(e)); } catch (err) {}
      ledger.held_cents -= Number(e.commission_cents) || 0;
      ledger.payable_cents += Number(e.commission_cents) || 0;
    }
  }
  return ledger;
}

/* ---------------- Stripe Connect (Express) ----------------
   Platform-side config is code-only: connected accounts are created
   as Express accounts via the existing STRIPE_SECRET_KEY, onboarding
   is Stripe-hosted via Account Links, transfers ride the Charges API
   (transfer_data on the platform balance — destination charges are
   NOT used; the estate's checkout stays a platform charge, so payouts
   are explicit Transfers to the connected account). No paid Stripe
   add-on is enabled by any of this. If the Stripe account has not
   accepted the Connect platform terms in the Dashboard, the accounts
   create call fails with a terms error — the handlers surface that
   EXACTLY (connect_platform_terms_required) and registration/dashboard
   keep working with onboarding marked blocked. */
function affiliateStripeForm(params) { return stripeForm(params); }
async function affiliateStripeApi(env, method, pathQ, params) {
  var init = {
    method: method,
    headers: { authorization: "Bearer " + env.STRIPE_SECRET_KEY, "content-type": "application/x-www-form-urlencoded" },
  };
  if (params && method !== "GET") init.body = affiliateStripeForm(params);
  var res = await payFetch(env, stripeApiBase() + pathQ, init);
  var text = await res.text();
  var data = null;
  try { data = JSON.parse(text); } catch (e) {}
  if (!res.ok) {
    var msg = (data && data.error && data.error.message) || ("stripe_http_" + res.status);
    var err = new Error(msg);
    err.stripe_status = res.status;
    err.stripe_code = (data && data.error && data.error.code) || "";
    throw err;
  }
  return data;
}
function affiliateConnectState(acct, stripeAcct) {
  if (!acct || !acct.connect_account_id) return "not_started";
  if (!stripeAcct) return acct.connect_state || "onboarding";
  if (stripeAcct.payouts_enabled && stripeAcct.charges_enabled) return "active";
  if (stripeAcct.requirements && (stripeAcct.requirements.disabled_reason || (stripeAcct.requirements.errors && stripeAcct.requirements.errors.length))) return "restricted";
  return "onboarding";
}

/* POST /api/affiliate/register — session required (the affiliate's own
   il_session). Body: { name, accept_terms: true, payout_email? }.
   Fraud screens at registration: duplicate account per email (one
   account per identity — byuser index), self-referral impossibility
   is structural (accrual voids buyer==affiliate), and a per-IP
   multi-account flag recorded for owner review. */
async function handleAffiliateRegister(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var sess = null;
  try { if (typeof readSession === "function") sess = await readSession(request, env); } catch (e) { sess = null; }
  if (!sess || !sess.email) return payJson({ ok: false, error: "unauthorized" }, 401);
  var email = String(sess.email).toLowerCase();
  var body = null;
  try { body = await request.json(); } catch (e) { body = null; }
  if (!body || body.accept_terms !== true) {
    return payJson({ ok: false, error: "terms_not_accepted", terms_url: "/affiliates/terms/" }, 422);
  }
  var name = String(body.name || sess.name || "").slice(0, 140).trim();
  if (!name) return payJson({ ok: false, error: "name_required" }, 422);
  var existing = await loadAffiliateAcct(store, email);
  if (existing && existing.code) {
    return payJson({ ok: true, status: "exists", code: existing.code, affiliate: affiliatePublicView(existing, null) });
  }
  /* Duplicate-account screen: one affiliate account per email is
     structural; the IP screen flags (never silently blocks) a second
     distinct email registering from an IP that already registered —
     recorded on the account for owner review. */
  var ip = request.headers.get("cf-connecting-ip") || "unknown";
  var ipFlag = false;
  try {
    var ipRaw = await store.get(affiliateIpKey(ip));
    var ipRec = ipRaw ? JSON.parse(ipRaw) : { emails: [], count: 0, first_at: nowIso(), last_at: nowIso() };
    if (ipRec.emails.indexOf(email) === -1) ipRec.emails.push(email);
    ipRec.count = ipRec.emails.length;
    ipRec.last_at = nowIso();
    ipFlag = ipRec.emails.length > 1;
    await store.put(affiliateIpKey(ip), JSON.stringify(ipRec));
  } catch (e) {}
  var code = null;
  for (var attempt = 0; attempt < 5 && !code; attempt++) {
    var fresh = newAffiliateCode();
    var taken = null;
    try { taken = await store.get(affiliateCodeKey(fresh)); } catch (e) {}
    if (!taken) code = fresh;
  }
  if (!code) return payJson({ ok: false, error: "code_unavailable" }, 503);
  var acct = {
    email: email,
    code: code,
    name: name,
    status: "active",
    terms_accepted_at: nowIso(),
    terms_version: AFFILIATE_TERMS_VERSION,
    connect_account_id: "",
    connect_state: "not_started",
    warnings: 0,
    sales_count: 0,
    sales_cents: 0,
    refund_count: 0,
    refunded_sales_cents: 0,
    commission_accrued_cents: 0,
    commission_clawed_cents: 0,
    ip_flag: ipFlag,
    reg_ip: ip,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  await store.put(affiliateCodeKey(code), JSON.stringify({ email: email, code: code, created_at: acct.created_at }));
  await store.put(affiliateByUserKey(email), code);
  await saveAffiliateAcct(store, acct);
  return payJson({ ok: true, status: "created", code: code, affiliate: affiliatePublicView(acct, null) }, 201);
}

function affiliatePublicView(acct, ledger) {
  var origin = "https://interstitiumlabs.dev";
  var link = origin + "/?utm_source=affiliate&utm_medium=clip&utm_campaign=clip-army&utm_content=" + acct.code;
  return {
    email: acct.email,
    name: acct.name,
    code: acct.code,
    status: acct.status,
    terms_version: acct.terms_version,
    terms_accepted_at: acct.terms_accepted_at,
    canonical_link: link,
    link_template: origin + "{path}?utm_source=affiliate&utm_medium=clip&utm_campaign=clip-army&utm_content=" + acct.code,
    connect_state: acct.connect_state || "not_started",
    connect_account_id: acct.connect_account_id ? "connected" : "",
    warnings: Number(acct.warnings) || 0,
    sales_count: Number(acct.sales_count) || 0,
    refund_count: Number(acct.refund_count) || 0,
    chargeback_rate: (Number(acct.sales_count) || 0) > 0
      ? Math.round(10000 * (Number(acct.refund_count) || 0) / Math.max(1, Number(acct.sales_count))) / 10000
      : 0,
    held_cents: ledger ? ledger.held_cents : 0,
    payable_cents: ledger ? ledger.payable_cents : 0,
    paid_cents: ledger ? ledger.paid_cents : 0,
    clawed_cents: ledger ? ledger.clawed_cents : 0,
    min_payout_cents: AFFILIATE_MIN_PAYOUT_CENTS,
  };
}

/* GET /api/affiliate/me — the dashboard read model (session required):
   profile + links + ledger summary + recent entries + Connect state
   refreshed from Stripe when an account exists. */
async function handleAffiliateMe(request, env, store) {
  if (request.method !== "GET") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var sess = null;
  try { if (typeof readSession === "function") sess = await readSession(request, env); } catch (e) { sess = null; }
  if (!sess || !sess.email) return payJson({ ok: false, error: "unauthorized" }, 401);
  var email = String(sess.email).toLowerCase();
  var acct = await loadAffiliateAcct(store, email);
  if (!acct) return payJson({ ok: false, error: "not_registered" }, 404);
  var ledger = await affiliateLedgerFor(store, email);
  ledger = await affiliatePromotePayable(store, ledger);
  /* Clicks + captures read from the lead store + order store by
     affiliate id (bounded scan, same pattern as the ledger). */
  var clicks = 0, captures = 0;
  try {
    if (env.IL_ACCOUNTS && typeof env.IL_ACCOUNTS.list === "function") {
      var lc = undefined;
      for (var lp = 0; lp < 3; lp++) {
        var ll = await env.IL_ACCOUNTS.list({ prefix: "lead:", cursor: lc, limit: 1000 });
        var lk = (ll && ll.keys) || [];
        for (var li = 0; li < lk.length; li += 50) {
          var lchunk = lk.slice(li, li + 50);
          var lvals = await Promise.all(lchunk.map(function (k) { return env.IL_ACCOUNTS.get(String(k.name || "")); }));
          for (var lj = 0; lj < lvals.length; lj++) {
            if (!lvals[lj]) continue;
            var lead = null;
            try { lead = JSON.parse(lvals[lj]); } catch (e) {}
            if (lead && (lead.affiliate_id === acct.code || lead.affiliate_first_id === acct.code)) captures += 1;
          }
        }
        if (!ll || ll.list_complete || !ll.cursor) break;
        lc = ll.cursor;
      }
    }
  } catch (e) {}
  var view = affiliatePublicView(acct, ledger);
  view.captures = captures;
  view.clicks = clicks; /* clicks are measured by the tag stack (GA/pixel);
                           the worker has no first-party click store — 0 here
                           means "not stored in the ledger", surfaced as such. */
  view.entries = ledger.entries.slice(0, 50);
  return payJson({ ok: true, affiliate: view });
}

/* POST /api/affiliate/connect/start — create (once) the affiliate's
   Stripe Express account and return a hosted onboarding link. The
   link is single-use and short-lived; the dashboard re-mints on
   demand. Platform-terms state surfaces verbatim. */
async function handleAffiliateConnectStart(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var sess = null;
  try { if (typeof readSession === "function") sess = await readSession(request, env); } catch (e) { sess = null; }
  if (!sess || !sess.email) return payJson({ ok: false, error: "unauthorized" }, 401);
  if (!env.STRIPE_SECRET_KEY) return payJson({ ok: false, error: "stripe_not_configured" }, 503);
  var email = String(sess.email).toLowerCase();
  var acct = await loadAffiliateAcct(store, email);
  if (!acct) return payJson({ ok: false, error: "not_registered" }, 404);
  var origin = "https://interstitiumlabs.dev";
  try {
    if (!acct.connect_account_id) {
      var created = await affiliateStripeApi(env, "POST", "/accounts", {
        type: "express",
        country: "US",
        email: email,
        "capabilities[card_payments][requested]": "true",
        "capabilities[transfers][requested]": "true",
        "metadata[affiliate_code]": acct.code,
        "metadata[affiliate_email]": email,
      });
      acct.connect_account_id = String(created.id || "");
      acct.connect_state = "onboarding";
      await saveAffiliateAcct(store, acct);
    }
    var link = await affiliateStripeApi(env, "POST", "/account_links", {
      account: acct.connect_account_id,
      refresh_url: origin + "/affiliates/dashboard/#connect-refresh",
      return_url: origin + "/affiliates/dashboard/#connect-return",
      type: "account_onboarding",
    });
    return payJson({ ok: true, url: String(link.url || ""), connect_state: acct.connect_state });
  } catch (e) {
    var msg = String((e && e.message) || e);
    if (/terms|connect.*platform|signed up for connect/i.test(msg)) {
      return payJson({ ok: false, error: "connect_platform_terms_required", detail: msg }, 409);
    }
    return payJson({ ok: false, error: "connect_failed", detail: msg }, 502);
  }
}

/* GET /api/affiliate/connect/status — refresh Connect state from Stripe. */
async function handleAffiliateConnectStatus(request, env, store) {
  if (request.method !== "GET") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var sess = null;
  try { if (typeof readSession === "function") sess = await readSession(request, env); } catch (e) { sess = null; }
  if (!sess || !sess.email) return payJson({ ok: false, error: "unauthorized" }, 401);
  var email = String(sess.email).toLowerCase();
  var acct = await loadAffiliateAcct(store, email);
  if (!acct) return payJson({ ok: false, error: "not_registered" }, 404);
  if (!acct.connect_account_id) return payJson({ ok: true, connect_state: "not_started" });
  if (!env.STRIPE_SECRET_KEY) return payJson({ ok: false, error: "stripe_not_configured" }, 503);
  try {
    var sa = await affiliateStripeApi(env, "GET", "/accounts/" + encodeURIComponent(acct.connect_account_id), null);
    acct.connect_state = affiliateConnectState(acct, sa);
    await saveAffiliateAcct(store, acct);
    return payJson({ ok: true, connect_state: acct.connect_state, payouts_enabled: !!sa.payouts_enabled, charges_enabled: !!sa.charges_enabled });
  } catch (e) {
    return payJson({ ok: false, error: "connect_status_failed", detail: String((e && e.message) || e) }, 502);
  }
}

/* POST /api/affiliate/admin/payout — OWNER ONLY (isOwner: owner session
   or ADMIN_TOKEN bearer, the same gate as /api/pay/admin/confirm).
   The monthly payout run for one affiliate (body: { email }) or all
   affiliates with a payable balance >= $50 (body: {}). Transfers are
   created ONLY to Connect accounts whose state refreshed "active";
   everyone else is reported, never transferred to. Idempotent: an
   entry joins exactly one payout (payout_id written before transfer;
   a failed transfer releases the entries back to payable and records
   the failure on the payout record — never re-run blind). */
async function handleAffiliatePayoutRun(request, env, store) {
  if (request.method !== "POST") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  var owner = false;
  try { owner = await isOwner(request, env); } catch (e) { owner = false; }
  if (!owner) return payJson({ ok: false, error: "unauthorized" }, 401);
  if (!env.STRIPE_SECRET_KEY) return payJson({ ok: false, error: "stripe_not_configured" }, 503);
  var body = null;
  try { body = await request.json(); } catch (e) { body = {}; }
  var targets = [];
  if (body && body.email) {
    var one = await loadAffiliateAcct(store, String(body.email).toLowerCase());
    if (one) targets.push(one);
  } else if (typeof store.list === "function") {
    var cursor = undefined;
    for (var pg = 0; pg < 10; pg++) {
      var listed = await store.list({ prefix: "pay:affiliate:acct:", cursor: cursor, limit: 1000 });
      var keys = (listed && listed.keys) || [];
      for (var ki = 0; ki < keys.length; ki += 50) {
        var chunk = keys.slice(ki, ki + 50);
        var vals = await Promise.all(chunk.map(function (k) { return store.get(String(k.name || "")); }));
        for (var kj = 0; kj < vals.length; kj++) {
          if (!vals[kj]) continue;
          var a = null;
          try { a = JSON.parse(vals[kj]); } catch (e) {}
          if (a && a.email && a.status === "active") targets.push(a);
        }
      }
      if (!listed || listed.list_complete || !listed.cursor) break;
      cursor = listed.cursor;
    }
  }
  var results = [];
  for (var ti = 0; ti < targets.length; ti++) {
    var t = targets[ti];
    var ledger = await affiliateLedgerFor(store, t.email);
    ledger = await affiliatePromotePayable(store, ledger);
    var due = ledger.entries.filter(function (e) { return e.state === "payable"; });
    var total = 0;
    for (var di = 0; di < due.length; di++) total += Number(due[di].commission_cents) || 0;
    if (!due.length || total < AFFILIATE_MIN_PAYOUT_CENTS) {
      results.push({ email: t.email, skipped: total > 0 ? "below_minimum" : "nothing_payable", payable_cents: total });
      continue;
    }
    if (!t.connect_account_id) { results.push({ email: t.email, skipped: "connect_not_started", payable_cents: total }); continue; }
    var state = t.connect_state;
    try {
      var sa = await affiliateStripeApi(env, "GET", "/accounts/" + encodeURIComponent(t.connect_account_id), null);
      state = affiliateConnectState(t, sa);
      t.connect_state = state;
      await saveAffiliateAcct(store, t);
    } catch (e) { results.push({ email: t.email, skipped: "connect_check_failed", detail: String((e && e.message) || e) }); continue; }
    if (state !== "active") { results.push({ email: t.email, skipped: "connect_" + state, payable_cents: total }); continue; }
    var payoutId = "apay_" + randHex(12);
    var payout = {
      id: payoutId, aff_email: t.email, aff_code: t.code, amount_cents: total,
      entry_ids: due.map(function (e) { return e.id; }),
      state: "transferring", transfer_id: "", created_at: nowIso(), run_by: "owner",
    };
    await store.put("pay:affiliate:pay:" + payoutId, JSON.stringify(payout));
    for (var ei = 0; ei < due.length; ei++) {
      due[ei].state = "paid";
      due[ei].payout_id = payoutId;
      due[ei].updated_at = nowIso();
      await store.put(affiliateCommKey(due[ei].order_id), JSON.stringify(due[ei]));
    }
    try {
      var transfer = await affiliateStripeApi(env, "POST", "/transfers", {
        amount: String(total),
        currency: "usd",
        destination: t.connect_account_id,
        transfer_group: payoutId,
        "metadata[payout_id]": payoutId,
        "metadata[affiliate_code]": t.code,
      });
      payout.state = "transferred";
      payout.transfer_id = String(transfer.id || "");
      await store.put("pay:affiliate:pay:" + payoutId, JSON.stringify(payout));
      results.push({ email: t.email, payout_id: payoutId, amount_cents: total, transfer_id: payout.transfer_id, state: "transferred" });
    } catch (e) {
      payout.state = "failed";
      payout.error = String((e && e.message) || e);
      await store.put("pay:affiliate:pay:" + payoutId, JSON.stringify(payout));
      for (var fi = 0; fi < due.length; fi++) {
        due[fi].state = "payable";
        due[fi].payout_id = "";
        due[fi].updated_at = nowIso();
        await store.put(affiliateCommKey(due[fi].order_id), JSON.stringify(due[fi]));
      }
      results.push({ email: t.email, payout_id: payoutId, amount_cents: total, state: "failed", detail: payout.error });
    }
  }
  return payJson({ ok: true, results: results });
}
/* ================= end AFFILIATE PROGRAM ================= */

/* ---------------- top-level dispatch (called from _worker.js) ---------------- */

async function handlePay(request, env) {
  var url = new URL(request.url);
  var path = url.pathname;
  var store = makeStore(env);

  /* Live paths: Stripe + the restored direct-crypto routes
     (/api/pay/crypto/coins, /api/pay/tx-submit — 2026-10-30, sourced
     set only) + the direct-PayPal routes (/api/pay/paypal/return,
     /api/pay/paypal/cancel, /api/pay/webhook/paypal — restored
     server-side 2026-11-01; fail-closed until the PAYPAL_* env lands,
     and no UI offers the method until live verification completes).
     The still-retired routes (/api/pay/ud, /api/pay/ud/reveal,
     /api/pay/ipn/nowpayments) remain archived with their handlers and
     fall through to the clean 404 below. */
  if (path === "/api/pay/create") return handleCreate(request, env, store);
  if (path === "/api/pay/crypto/coins") return handleCryptoCoins(request, env);
  if (path === "/api/pay/tx-submit") return handleTxSubmit(request, env, store);
  if (path === "/api/pay/status") return handleStatus(request, env, store);
  if (path === "/api/pay/webhook/stripe") return handleStripeWebhook(request, env, store);
  if (path === "/api/pay/admin/confirm") return handleAdminConfirm(request, env, store);
  if (path === "/api/pay/admin/webhook/resync") return handleAdminWebhookResync(request, env, store);
  if (path === "/api/pay/admin/webhook/status") return handleAdminWebhookStatus(request, env, store);
  if (path === "/api/pay/admin/branding/status") return handleAdminBrandingStatus(request, env, store);
  if (path === "/api/pay/admin/branding/apply") return handleAdminBrandingApply(request, env, store);
  if (path === "/api/pay/entitlement") return handleEntitlement(request, env, store);
  if (path === "/api/pay/entitlements") return handleEntitlements(request, env, store);
  if (path === "/api/pay/referral") return handleReferral(request, env, store);
  /* AFFILIATE PROGRAM (2026-11-08): registration, dashboard read model,
     Stripe Connect onboarding/status, and the owner-gated payout run. */
  if (path === "/api/affiliate/register") return handleAffiliateRegister(request, env, store);
  if (path === "/api/affiliate/me") return handleAffiliateMe(request, env, store);
  if (path === "/api/affiliate/connect/start") return handleAffiliateConnectStart(request, env, store);
  if (path === "/api/affiliate/connect/status") return handleAffiliateConnectStatus(request, env, store);
  if (path === "/api/affiliate/admin/payout") return handleAffiliatePayoutRun(request, env, store);
  if (path === "/api/pay/stripe/return") return handleStripeReturn(request, env, store);
  if (path === "/api/pay/paypal/return") return handlePaypalReturn(request, env, store);
  if (path === "/api/pay/paypal/cancel") return handlePaypalCancel(request, env, store);
  if (path === "/api/pay/paypal/status") return handlePaypalStatus(request, env);
  if (path === "/api/pay/webhook/paypal") return handlePaypalWebhook(request, env, store);
  return payJson({ ok: false, error: "not_found" }, 404);
}


/* ---------------- direct PayPal rail (restored 2026-11-01) ---------------- */
/* payment-paypal.js — direct PayPal Checkout (Orders v2) rail.
   INLINED into payment-routes.js 2026-11-01 (payment activation deploy
   lane) from the staged package paypal-build-20261101/payment-paypal.js.
   Same scope as the rest of this file (shared top-level function
   declarations) and uses its helpers: payFetch,
   payJson, getOrder, saveOrder, markPaid, signPayProof,
   payProofSetCookieHeader, redirectTo.
   Secrets ONLY from env: PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET,
   PAYPAL_WEBHOOK_ID. PAYPAL_ENV = "sandbox" selects the sandbox API;
   anything else is live. Fail-closed: the provider reports enabled only
   when both credential env vars are present, mirroring the Stripe check
   (!!env.STRIPE_SECRET_KEY). Venmo needs no separate code path: PayPal
   presents Venmo to eligible US buyers inside its hosted checkout when
   the seller account is Venmo-eligible (verified at live-checkout time;
   the site never renders a Venmo button of its own).
   Venmo / payment_source (audited 2026-11-02 against PayPal's Orders v2
   docs): `payment_source` is a construct of the JS-SDK button flow and
   the vault/confirm flows — there, the button the payer selects
   determines the payment_source sent. This rail is a server-side
   REDIRECT flow (create order -> buyer follows the `approve` link ->
   PayPal hosted pages), which takes NO funding-source selection at
   create time; PayPal presents the buyer's eligible instruments,
   Venmo included, on its own pages. Do NOT add
   payment_source.venmo here: at create time it constrains the order
   to a Venmo-only confirm flow and breaks ordinary PayPal checkout.
   The seller-side prerequisite is the business account's Venmo
   eligibility, confirmed in the activation live-checkout test. */

function paypalApiBase(env) {
  return (env && env.PAYPAL_ENV === "sandbox")
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
}

function paypalEnabled(env) {
  return !!(env && env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET);
}

async function paypalAccessToken(env) {
  var basic = btoa(String(env.PAYPAL_CLIENT_ID) + ":" + String(env.PAYPAL_CLIENT_SECRET));
  var res = await payFetch(env, paypalApiBase(env) + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      "authorization": "Basic " + basic,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  var data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok || !data || !data.access_token) {
    throw new Error("paypal_oauth_failed:" + res.status);
  }
  return data.access_token;
}

/* Create an Orders v2 order for an internal pay order. Returns the
   PayPal order id + the buyer approve (redirect) URL. The internal
   order id rides in custom_id so capture/webhook reconcile exactly. */
async function paypalCreateOrder(env, order, origin) {
  var token = await paypalAccessToken(env);
  var body = {
    intent: "CAPTURE",
    purchase_units: [{
      custom_id: order.id,
      description: "Interstitium Labs purchase " + order.id,
      amount: {
        currency_code: "USD",
        value: (Number(order.amount_cents) / 100).toFixed(2),
      },
    }],
    application_context: {
      brand_name: "Interstitium Labs",
      landing_page: "LOGIN",
      shipping_preference: "NO_SHIPPING",
      user_action: "PAY_NOW",
      return_url: origin + "/api/pay/paypal/return",
      cancel_url: origin + "/api/pay/paypal/cancel",
    },
  };
  var res = await payFetch(env, paypalApiBase(env) + "/v2/checkout/orders", {
    method: "POST",
    headers: {
      "authorization": "Bearer " + token,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  var data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok || !data || !data.id) {
    throw new Error("paypal_create_failed:" + res.status);
  }
  var approve = "";
  var links = Array.isArray(data.links) ? data.links : [];
  for (var i = 0; i < links.length; i++) {
    if (links[i] && links[i].rel === "approve") approve = String(links[i].href || "");
  }
  if (!approve) throw new Error("paypal_create_no_approve_link");
  return { paypal_order_id: String(data.id), approve_url: approve };
}

/* Capture an approved order. requestId (the caller passes
   "capture-" + internal order id from BOTH the return path and the
   CHECKOUT.ORDER.APPROVED webhook backstop) rides as the
   PayPal-Request-Id idempotency key, so whichever path fires second —
   or a buyer refreshing /return — gets the original capture back
   instead of double-capturing. */
async function paypalCaptureOrder(env, paypalOrderId, requestId) {
  var token = await paypalAccessToken(env);
  var headers = {
    "authorization": "Bearer " + token,
    "content-type": "application/json",
  };
  if (requestId) headers["paypal-request-id"] = String(requestId);
  var res = await payFetch(env, paypalApiBase(env) + "/v2/checkout/orders/" +
    encodeURIComponent(paypalOrderId) + "/capture", {
    method: "POST",
    headers: headers,
  });
  var data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok || !data) throw new Error("paypal_capture_failed:" + res.status);
  return data;
}

/* Pull { status, capture_id, amount_cents, currency, custom_id } out of a
   capture / order response. Missing pieces stay null/empty — callers fail
   closed on any mismatch, mirroring the Stripe return amount check. */
function paypalCaptureFacts(captureData) {
  var out = { status: String((captureData && captureData.status) || ""), capture_id: "", amount_cents: null, currency: "", custom_id: "" };
  try {
    var units = (captureData && captureData.purchase_units) || [];
    for (var i = 0; i < units.length; i++) {
      var u = units[i] || {};
      if (u.custom_id) out.custom_id = String(u.custom_id);
      var caps = (u.payments && u.payments.captures) || [];
      for (var j = 0; j < caps.length; j++) {
        var c = caps[j] || {};
        if (c.id) out.capture_id = String(c.id);
        if (c.status) out.status = String(c.status);
        if (c.custom_id && !out.custom_id) out.custom_id = String(c.custom_id);
        if (c.amount) {
          out.currency = String(c.amount.currency_code || "");
          var v = Number(c.amount.value);
          if (isFinite(v)) out.amount_cents = Math.round(v * 100);
        }
      }
    }
  } catch (e) {}
  return out;
}

/* GET an order / a capture from PayPal. Used by the webhook backstops,
   which re-read state from PayPal instead of trusting the event body
   for amounts or status. */
async function paypalGetOrder(env, paypalOrderId) {
  var token = await paypalAccessToken(env);
  var res = await payFetch(env, paypalApiBase(env) + "/v2/checkout/orders/" +
    encodeURIComponent(paypalOrderId), {
    method: "GET",
    headers: { "authorization": "Bearer " + token },
  });
  var data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok || !data) throw new Error("paypal_get_order_failed:" + res.status);
  return data;
}

async function paypalGetCapture(env, captureId) {
  var token = await paypalAccessToken(env);
  var res = await payFetch(env, paypalApiBase(env) + "/v2/payments/captures/" +
    encodeURIComponent(captureId), {
    method: "GET",
    headers: { "authorization": "Bearer " + token },
  });
  var data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok || !data) throw new Error("paypal_get_capture_failed:" + res.status);
  return data;
}

/* GET /api/pay/paypal/status — the public configured probe the
   checkout page boot-fetches (mirrors GET /api/pay/crypto/coins for
   the direct rail): the PayPal provider card renders only when this
   reports configured, so the method is never shown before it can
   actually charge (payments surface law). Booleans only — no
   credential material and not the webhook id value. */
function handlePaypalStatus(request, env) {
  if (request.method !== "GET") return payJson({ ok: false, error: "method_not_allowed" }, 405);
  return payJson({ ok: true, provider: "paypal", configured: paypalEnabled(env), webhook: !!env.PAYPAL_WEBHOOK_ID });
}

/* Internal order lookup by PayPal order id via the pay:pp: index written
   at create time (mirrors the pay:pi: Stripe payment-intent index). */
async function paypalFindOrder(store, paypalOrderId) {
  if (!paypalOrderId) return null;
  try {
    var oid = await store.get("pay:pp:" + paypalOrderId);
    if (oid) {
      var o = await getOrder(store, String(oid));
      if (o) return o;
    }
  } catch (e) {}
  return null;
}

/* Buyer return: capture, verify (custom_id + amount + COMPLETED + USD),
   markPaid, mint the same pay-proof cookie the Stripe return mints, and
   land on the same success page. Every failure goes to cancel.html with
   a reason — nothing is marked paid on an unverified capture. */
async function handlePaypalReturn(request, env, store) {
  var url = new URL(request.url);
  var paypalOrderId = url.searchParams.get("token") || "";
  if (!paypalOrderId || !paypalEnabled(env)) return redirectTo("/enroll/cancel.html", request);
  try {
    var order = await paypalFindOrder(store, paypalOrderId);
    if (!order) return redirectTo("/enroll/cancel.html?reason=order_unknown", request);
    if (order.status === "paid") {
      return redirectTo("/enroll/success.html?order=" + encodeURIComponent(order.id), request);
    }
    var cap = await paypalCaptureOrder(env, paypalOrderId, "capture-" + order.id);
    var f = paypalCaptureFacts(cap);
    if (f.custom_id && f.custom_id !== order.id) {
      order.status = "failed";
      order.note = "custom_id_mismatch";
      await saveOrder(store, order);
      return redirectTo("/enroll/cancel.html?reason=verify_failed", request);
    }
    if (f.amount_cents !== null && f.amount_cents !== order.amount_cents) {
      order.status = "failed";
      order.note = "amount_mismatch";
      await saveOrder(store, order);
      return redirectTo("/enroll/cancel.html?reason=amount_mismatch", request);
    }
    if (f.status !== "COMPLETED" || f.currency !== "USD" || !f.capture_id) {
      order.note = "capture_incomplete:" + (f.status || "unknown");
      await saveOrder(store, order);
      return redirectTo("/enroll/cancel.html?reason=verify_failed", request);
    }
    await markPaid(store, order, f.capture_id, { paypal_order_id: paypalOrderId, paypal_capture_id: f.capture_id });
    var proofCookie = "";
    if (env.ENTITLEMENT_SECRET) {
      try {
        proofCookie = payProofSetCookieHeader(
          await signPayProof(env.ENTITLEMENT_SECRET, order.id)
        );
      } catch (e) { proofCookie = ""; }
    }
    var dest = "/enroll/success.html?order=" + encodeURIComponent(order.id);
    if (proofCookie) {
      return new Response(null, {
        status: 303,
        headers: {
          location: new URL(dest, new URL(request.url).origin).toString(),
          "set-cookie": proofCookie,
        },
      });
    }
    return redirectTo(dest, request);
  } catch (e) {
    return redirectTo("/enroll/cancel.html?reason=verify_failed", request);
  }
}

async function handlePaypalCancel(request, env, store) {
  var url = new URL(request.url);
  var paypalOrderId = url.searchParams.get("token") || "";
  try {
    var order = await paypalFindOrder(store, paypalOrderId);
    if (order && order.status === "pending") {
      order.status = "cancelled";
      order.note = "buyer_cancelled";
      await saveOrder(store, order);
    }
  } catch (e) {}
  return redirectTo("/enroll/cancel.html", request);
}

async function paypalVerifyWebhook(env, request, event) {
  var token = await paypalAccessToken(env);
  var body = {
    auth_algo: request.headers.get("paypal-auth-algo") || "",
    cert_url: request.headers.get("paypal-cert-url") || "",
    transmission_id: request.headers.get("paypal-transmission-id") || "",
    transmission_sig: request.headers.get("paypal-transmission-sig") || "",
    transmission_time: request.headers.get("paypal-transmission-time") || "",
    webhook_id: String(env.PAYPAL_WEBHOOK_ID || ""),
    webhook_event: event,
  };
  var res = await payFetch(env, paypalApiBase(env) + "/v1/notifications/verify-webhook-signature", {
    method: "POST",
    headers: {
      "authorization": "Bearer " + token,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  var data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  return !!(data && data.verification_status === "SUCCESS");
}

/* Resolve the internal order for a capture-scoped webhook resource.
   Primary: resource.custom_id (echoed from the purchase unit at
   capture time). Fallback, because refund/reversal resources have
   shipped without custom_id: follow the resource's "up" link to the
   capture and read the capture's own custom_id. */
async function paypalResolveWebhookOrder(env, store, resource) {
  if (!resource) return null;
  if (resource.custom_id) {
    var direct = await getOrder(store, String(resource.custom_id));
    if (direct) return direct;
  }
  var links = Array.isArray(resource.links) ? resource.links : [];
  var capId = "";
  for (var i = 0; i < links.length; i++) {
    if (links[i] && links[i].rel === "up" && links[i].href) {
      var m = String(links[i].href).match(/\/captures\/([^/?#]+)/);
      if (m) capId = m[1];
    }
  }
  if (capId) {
    try {
      var cap = await paypalGetCapture(env, capId);
      if (cap && cap.custom_id) return await getOrder(store, String(cap.custom_id));
    } catch (e) {}
  }
  return null;
}

/* CHECKOUT.ORDER.APPROVED backstop (added 2026-11-02): a buyer who
   approves on PayPal's pages but never returns to /api/pay/paypal/return
   (tab closed, browser killed) leaves the order APPROVED-but-uncaptured.
   The Stripe rail has no equivalent gap — Stripe captures when its
   session completes, so its webhook only reconciles. Here the capture
   is ours, so this webhook completes it: the order is re-read fresh
   from PayPal (the event body is never trusted for amounts), reconciled
   on custom_id + amount + USD, captured under the SAME
   PayPal-Request-Id the return path uses (a race between the two paths
   dedupes at PayPal instead of double-capturing), verified exactly
   like the return path, and only then marked paid. */
async function paypalReconcileApproved(env, store, paypalOrderId) {
  var order = await paypalFindOrder(store, paypalOrderId);
  if (!order || order.status === "paid") return;
  var remote = await paypalGetOrder(env, paypalOrderId);
  if (!remote || String(remote.status || "") !== "APPROVED") return;
  var units = Array.isArray(remote.purchase_units) ? remote.purchase_units : [];
  var unit = units.length ? (units[0] || {}) : {};
  if (unit.custom_id && String(unit.custom_id) !== order.id) {
    order.note = "webhook_custom_id_mismatch";
    await saveOrder(store, order);
    return;
  }
  var unitAmt = unit.amount ? Number(unit.amount.value) : NaN;
  var unitCur = unit.amount ? String(unit.amount.currency_code || "") : "";
  if (!isFinite(unitAmt) || Math.round(unitAmt * 100) !== order.amount_cents || unitCur !== "USD") {
    order.note = "webhook_approved_amount_mismatch";
    await saveOrder(store, order);
    return;
  }
  var cap = await paypalCaptureOrder(env, paypalOrderId, "capture-" + order.id);
  var f = paypalCaptureFacts(cap);
  if (f.custom_id && f.custom_id !== order.id) return;
  if (f.amount_cents !== null && f.amount_cents !== order.amount_cents) return;
  if (f.status !== "COMPLETED" || f.currency !== "USD" || !f.capture_id) return;
  await markPaid(store, order, f.capture_id, { paypal_order_id: paypalOrderId, paypal_capture_id: f.capture_id, via: "webhook_approved" });
}

/* Webhook backstop (buyer closed the tab after paying): signature is
   verified through PayPal's verify-webhook-signature API before any
   state change. CAPTURE.COMPLETED reconciles by custom_id with the same
   amount check as the return path. Refunds are filed on the order for
   manual review — no automatic entitlement revocation. */
async function handlePaypalWebhook(request, env, store) {
  if (request.method !== "POST") {
    /* Liveness/status probe (GET/HEAD): the endpoint exists and reports
       whether the rail is configured. No event is accepted, verified, or
       acted on outside POST — the POST path below stays fail-closed
       (503 unconfigured, 401 on a bad signature). */
    return payJson({ ok: true, provider: "paypal", configured: !!(paypalEnabled(env) && env.PAYPAL_WEBHOOK_ID) });
  }
  if (!paypalEnabled(env) || !env.PAYPAL_WEBHOOK_ID) return payJson({ ok: false, error: "paypal_disabled" }, 503);
  var raw = "";
  try { raw = await request.text(); } catch (e) { raw = ""; }
  var event = null;
  try { event = JSON.parse(raw); } catch (e) { event = null; }
  if (!event || !event.event_type) return payJson({ ok: false, error: "bad_event" }, 400);
  var verified = false;
  try { verified = await paypalVerifyWebhook(env, request, event); } catch (e) { verified = false; }
  if (!verified) return payJson({ ok: false, error: "signature_invalid" }, 401);
  try {
    if (event.event_type === "CHECKOUT.ORDER.APPROVED") {
      /* Buyer approved but may never return — complete the capture
         server-side (see paypalReconcileApproved). */
      var approvedId = String((event.resource && event.resource.id) || "");
      if (approvedId) await paypalReconcileApproved(env, store, approvedId);
    } else if (event.event_type === "PAYMENT.CAPTURE.COMPLETED") {
      var r = event.resource || {};
      var ord = await paypalResolveWebhookOrder(env, store, r);
      if (ord && ord.status !== "paid") {
        var amt = (r.amount && isFinite(Number(r.amount.value))) ? Math.round(Number(r.amount.value) * 100) : null;
        var cur = String((r.amount && r.amount.currency_code) || "");
        if ((amt !== null && amt !== ord.amount_cents) || (cur && cur !== "USD")) {
          ord.note = "webhook_amount_mismatch";
          await saveOrder(store, ord);
        } else {
          await markPaid(store, ord, String(r.id || ""), { paypal_capture_id: String(r.id || ""), via: "webhook" });
        }
      }
    } else if (event.event_type === "PAYMENT.CAPTURE.DENIED") {
      /* A capture denied after completion reverses the money under an
         order we may already have marked paid — flag it for manual
         review, same posture as refunds (no silent revocation). */
      var dn = await paypalResolveWebhookOrder(env, store, event.resource || {});
      if (dn) {
        dn.note = "paypal_capture_denied_manual_review";
        await saveOrder(store, dn);
      }
    } else if (event.event_type === "PAYMENT.CAPTURE.REFUNDED" || event.event_type === "PAYMENT.CAPTURE.REVERSED") {
      var o2 = await paypalResolveWebhookOrder(env, store, event.resource || {});
      if (o2) {
        o2.note = "paypal_capture_refunded_manual_review";
        await saveOrder(store, o2);
      }
    }
  } catch (e) { /* ack regardless; the return path is primary */ }
  return payJson({ ok: true });
}

/* ---------------- exports ---------------- */
/* handlePay is the Worker wiring. The rest are exported for unit tests
   (node --test) — pure functions, no Worker-only globals at import time.
   2026-10-22: the retired rails' exports (handleTxSubmit, coinByCode,
   COINS, USER_CONFIG, udDomain, sortKeysDeep, nowpaymentsSignature,
   verifyNowpaymentsIpn, directQrPayload, centsToDecimal) moved with
   their code to .work/archive-20261022/retired-payment-rails.js, which
   re-exports the pure helpers so the signature tests can be repointed
   with a one-line import change.
   2026-10-30: the DIRECT rail's surface is restored in sourced-set
   form — handleTxSubmit and directQrPayload return, joined by
   handleCryptoCoins, CRYPTO_COINS, cryptoCoinByCode, cryptoCoinAddress
   and screenAddress. USER_CONFIG, UD resolution and the NOWPayments
   helpers stay archived and are NOT re-exported. */

export {
  handlePay,
  handleAdminConfirm,
  handleAdminWebhookResync,
  handleAdminWebhookStatus,
  webhookSecretCandidates,
  WEBHOOK_EVENTS,
  WEBHOOK_URL,
  handleEntitlement,
  handleEntitlements,
  makeStore,
  getOrder,
  saveOrder,
  markPaid,
  markRefunded,
  resolveStripeOrder,
  validateCreate,
  providerConfigured,
  /* Direct PayPal rail (restored 2026-11-01, server-side, fail-closed) */
  paypalEnabled,
  paypalCreateOrder,
  handlePaypalReturn,
  handlePaypalCancel,
  handlePaypalWebhook,
  handlePaypalStatus,
  /* Direct crypto rail (restored 2026-10-30, sourced set only) */
  CRYPTO_COINS,
  EVM_RECEIVING_ADDRESS,
  cryptoCoinByCode,
  cryptoCoinAddress,
  directQrPayload,
  screenAddress,
  handleCryptoCoins,
  handleTxSubmit,
  newOrder,
  ITEMS,
  COURSES,
  PAYWALL_CONFIG,
  parseStripeSigHeader,
  verifyStripeSignature,
  safeEqual,
  signEntitlement,
  verifyEntitlement,
  entitlementSetCookieHeader,
  ENTITLEMENT_COOKIE,
  ENTITLEMENT_TTL,
  signPayProof,
  verifyPayProof,
  PAY_PROOF_COOKIE,
  PAY_PROOF_TTL,
  /* SET B (S1/S3) exports for the mech harness */
  TRACK_BUNDLES,
  BUNDLE_PRICE_CENTS,
  trackBundleByTrack,
  trackBundleCourses,
  entitlementScopeForItem,
  loadCreditRecord,
  saveCreditRecord,
  creditAvailableCents,
  syncUpgradeCredit,
  recordCourseCredit,
  planUpgradeCredit,
  consumeUpgradeCredit,
  revokeCourseCredit,
  accountOwnsAllAccess,
  UPGRADE_CREDIT_FLOOR_CENTS,
  /* REFERRAL V1 (Lane R) exports for the mech harness */
  REFERRAL_CODE_RE,
  accrueAffiliateCommission,
  clawbackAffiliateCommission,
  resolveAffiliateCode,
  affiliateKindOf,
  affiliateFullCommissionCents,
  handleReferral,
  getOrMintReferralCode,
  resolveReferralCode,
  issueReferralCredit,
  clawbackReferralCredit,
  loadReferralStats,
  referralCreditAvailableCents,
};
