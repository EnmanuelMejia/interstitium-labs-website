/* ============================================================================
   Interstitium Labs — MODULAR ENTITLEMENT GATEWAY (content-gate)
   ----------------------------------------------------------------------------
   Owner orders: 2026-11-04 12:45/12:47 EST (TOTAL PAYWALL — "everything goes
   behind the paywall; there should be nothing that's not under a paywall")
   and 2026-11-04 13:05 EST (implementation decision: "the most future proof
   solution and the most bleeding edge modular way" for the flagship asset
   classes no worker route reached). Design record:
   ~/workspace/apex-audit/.work/content-gateway-design-20261104.md and the new
   section of ~/workspace/apex-audit/.work/paywall-total-20261104.md.

   ARCHITECTURE — one gateway, policy as data:
   - CONTENT_GATE_POLICY below is a declarative, ORDERED policy table
     (first match wins). Each line maps a path-class pattern to a policy:
       GATED         — entitlement required; anonymous gets HTTP 402
       PUBLIC-SHELL  — purchase-surface / shell asset; passes through
       PROTECTED     — never served; HTTP 404
   - DENY-BY-DEFAULT inside every content tree this table claims: the
     terminal line for /assets/*, /university/data/* and /study/* is GATED,
     so a future file dropped into those trees is gated the day it lands —
     no code change, no new routing rule.
   - ADDING A FUTURE CONTENT CLASS = ADDING ONE POLICY LINE (plus, only if
     the class lives outside the already-routed wildcard trees, one
     run_worker_first subtree rule — the canonical config now holds
     headroom for that; see the design note's rule table).
   - Pattern forms (cgMatch):  "/exact/path"  |  "/prefix/*" (subtree)  |
     "/dir/*.ext" (single-segment glob; * never crosses "/")  |
     "/dir/**.ext" ("**" crosses segments — subtree by extension).

   ENTITLEMENT — the SHARED core, no parallel system:
   - scope "course": hasCourseEntitlement() from _worker.js (the course
     gate's own check — HMAC il_entitlement token verified against
     env.ENTITLEMENT_SECRET, owner session, refund-revocation, track
     bundles). Per-course strictness is unchanged.
   - scope "any": cgHasAnyEntitlement() — the SAME token verification and
     revocation path; any minted scope (a course slug, "all-courses",
     "track:<slug>", "bootcamp:<slug>") entitles the generic content
     classes (videos, previews, PDFs, study pages, item bank), which are
     topic-keyed and carry no per-course slug mapping. A $249/$549/$999
     purchase therefore keeps working estate-wide exactly as before.
   - FAIL CLOSED everywhere: missing secret, bad/expired/revoked token,
     or any verification error denies. PAYWALL_DISABLED (the owner's kill
     switch, _worker.js) opens this gate exactly as it opens courseGate.

   PLACEMENT: build-bundle.py concatenates this file into
   _worker.bundle.js immediately BEFORE _worker.js (shared scope; the
   entitlement helpers are function declarations, resolved at request
   time). _worker.js calls contentGate() once, at its ASSETS fallthrough:
   entitled and PUBLIC-SHELL requests continue into the pre-existing flow
   byte-for-byte (including the Range early return, so entitled video
   streams and is never buffered by the worker); only anonymous GATED
   requests (402) and PROTECTED paths (404) are answered here.
   ============================================================================ */

var CONTENT_GATE_POLICY = [
  /* ---- PROTECTED: source + deploy internals (router blocklist upstream
     already 404s these; the gate line is defense in depth for the routed
     wildcard space). ---- */
  { match: "/_*", policy: "PROTECTED" },
  { match: "/payment-routes.js", policy: "PROTECTED" },
  { match: "/sanctions-data.js", policy: "PROTECTED" },
  { match: "/address-validation.js", policy: "PROTECTED" },
  { match: "/worker.js", policy: "PROTECTED" },

  /* ---- Flagship course data tree (strict per-course scope) ---- */
  /* stories/_index.json is titles + module linkage only — public by the
     course gate's own standing design (see slugFromCourseJsonPath). */
  { match: "/university/data/courses/stories/_index.json", policy: "PUBLIC-SHELL" },
  { match: "/university/data/courses/*", policy: "GATED", scope: "course", slugFrom: "courseJson" },
  /* Mastery-fix public derivatives END here (owner order): full quiz text
     gates per course; entitled learners keep the Mastery fallback. */
  { match: "/university/data/courses-meta/*.json", policy: "GATED", scope: "course", slugFrom: "basename" },
  /* Everything else under the data tree (noah-knowledge.md today, any
     future payload) is content — deny by default. */
  /* Catalog metadata shards (academies/paths: codes, names, taglines,
     hours, blurbs) are purchase-surface data, the same class as the
     /assets/*.json catalog line below — the /university/ shell cannot
     render its catalog anonymously without them (findings pass
     2026-11-05, item 3: gated shards forced the stale 31-course
     fallback). Course payloads stay GATED on the lines above. */
  { match: "/university/data/catalog/*", policy: "PUBLIC-SHELL" },
  /* Public-surface presentation/catalog metadata at the data-tree root
     (ASF-01, all-sites fix program 2026-11-25): city-layout.json is fetched
     by the public Flyover city page (docs/university/city.html) and
     cert-index.json is certification catalog metadata (codes, titles,
     module counts) — neither carries course payload content, so both are
     PUBLIC-SHELL ahead of the GATED catch-all below. */
  { match: "/university/data/city-layout.json", policy: "PUBLIC-SHELL" },
  { match: "/university/data/cert-index.json", policy: "PUBLIC-SHELL" },
  { match: "/university/data/*", policy: "GATED", scope: "any" },
  /* ---- i18n-data tree (ES-GATE pair, Lane E 2026-11-26; staged by the
     Lane F translation program, i18n-stage-20261111 INTEGRATION-NOTES
     precondition 3 — the HARD GATE: localized course payloads must not
     publish before this pair is live). Mirrors the university/data
     shape exactly: catalog metadata + paywall chrome are purchase-
     surface PUBLIC-SHELL (same class as /university/data/catalog/*
     above); localized course payloads are GATED per-course (basename
     slug, the courses-meta precedent); the terminal line denies the
     rest of the tree by default. Patterns use single-segment "*" for
     the locale segment because cgMatch treats a trailing "/*" as a
     subtree prefix. ---- */
  { match: "/i18n-data/*/catalog/*.json", policy: "PUBLIC-SHELL" },
  { match: "/i18n-data/*/paywall.json", policy: "PUBLIC-SHELL" },
  { match: "/i18n-data/*/courses/*.json", policy: "GATED", scope: "course", slugFrom: "basename" },
  { match: "/i18n-data/*", policy: "GATED", scope: "any" },
  /* Content downloads living at the university root (IL-26 dossier). */
  { match: "/university/*.pdf", policy: "GATED", scope: "any" },
  /* University pages themselves are site surfaces; the course PAGE route
     is gated upstream by courseGate. */
  { match: "/university/*", policy: "PUBLIC-SHELL" },

  /* ---- Study Q&A pages: content, topic-keyed ---- */
  { match: "/study/*", policy: "GATED", scope: "any" },

  /* ---- /assets PUBLIC-SHELL allowlist (storefront furniture the public
     shell itself needs — CSS/JS runtime, fonts, brand + persona media,
     catalog metadata). Order matters: these precede the gated classes. */
  { match: "/assets/chrome/*", policy: "PUBLIC-SHELL" },
  { match: "/assets/providers/*", policy: "PUBLIC-SHELL" },
  { match: "/assets/il-anim/*", policy: "PUBLIC-SHELL" },
  { match: "/assets/scenes/*", policy: "PUBLIC-SHELL" },
  { match: "/assets/ads/*", policy: "PUBLIC-SHELL" },
  { match: "/assets/noah/*", policy: "PUBLIC-SHELL" },
  { match: "/assets/cinematic/**.png", policy: "PUBLIC-SHELL" },
  { match: "/assets/cinematic/**.jpg", policy: "PUBLIC-SHELL" },
  { match: "/assets/cinematic/**.jpeg", policy: "PUBLIC-SHELL" },
  { match: "/assets/cinematic/**.webp", policy: "PUBLIC-SHELL" },
  { match: "/assets/cinematic/**.svg", policy: "PUBLIC-SHELL" },
  /* Cinematic MP4 loops are the same presentation class as the images
     above (bootcamp cinematic media wired into public catalog/cards —
     e.g. the XRPL showcase card's blockchain-dev.mp4). The cinematic
     tree carries zero JSON/payload files (74 mp4 + images only,
     census 2026-11-11), so the extension-scoped line exposes no data.
     Added 2026-11-11, FLAGSHIP FINISH batch-1b (GAP-08 class). */
  { match: "/assets/cinematic/**.mp4", policy: "PUBLIC-SHELL" },
  /* ---- Topic hero media — PUBLIC-SHELL (presentation class). The theme
     heroes (poster still + motion loop) wired into the PUBLIC /topics/*
     pages and the homepage are storefront presentation, in the same
     class as the poster/OG imagery above and the /assets/chrome/
     cinematic loop: they must render for a logged-out visitor. Policy is
     filename-class based, not per-topic: only *-hero.<media> files and
     the upscaled *-hero-web-<tier>.mp4 renders qualify. Everything else
     in /assets/topics/ (generation candidates, JSON sidecars, any future
     payload) stays GATED under the class line below — deny-by-default
     is unchanged. Added 2026-11-04: owner screenshot showed a black,
     empty hero on /topics/cybersecurity/ (hero MP4 + poster both 402
     anonymously); E2E audit 2026-11-04 P1 item 3 (36/36 wired topic-hero
     assets 402 across all 18 topic pages + homepage). ---- */
  { match: "/assets/topics/*-hero.mp4", policy: "PUBLIC-SHELL" },
  { match: "/assets/topics/*-hero-web-*.mp4", policy: "PUBLIC-SHELL" },
  { match: "/assets/topics/*-hero.jpg", policy: "PUBLIC-SHELL" },
  { match: "/assets/topics/*-hero.jpeg", policy: "PUBLIC-SHELL" },
  { match: "/assets/topics/*-hero.png", policy: "PUBLIC-SHELL" },
  { match: "/assets/topics/*-hero.webp", policy: "PUBLIC-SHELL" },
  /* ---- Showcase video media — PUBLIC-SHELL (presentation class). The
     /cinema/ reels (/assets/videos/*.mp4) and the topic-hub cine-card
     previews (/assets/previews/*.mp4) are wired into PUBLIC pages as
     freely playable showcase media, in the same class as the topic
     heroes above: they must play for a logged-out visitor. Added
     2026-11-11: GAP-08, FLAGSHIP FINISH program (Lanes D+E) — the
     audit missed these two classes in the 2026-11-04 hero exemption;
     anonymously both trees answered 402, so no showcase video ever
     played ("I've yet to see a video on my own website"). The GATED
     class lines for these trees remain below, unreachable for these
     prefixes under first-match-wins, exactly as the hero lines left
     the /assets/topics/* GATED line in place. Every other content
     class (course data, /assets/cards/*, non-hero /assets/topics/*,
     PDFs, item bank) stays GATED exactly as before. Coordinator
     scoping 2026-11-11: the exemption is extension-scoped to wired
     media only (MP4 + caption tracks + thumbnails/posters) so the
     trees' internal *.mp4.five-tests.json QA sidecars, narration
     scripts, and the previews catalog index.json stay GATED. ---- */
  { match: "/assets/videos/**.mp4", policy: "PUBLIC-SHELL" },
  { match: "/assets/videos/**.vtt", policy: "PUBLIC-SHELL" },
  { match: "/assets/videos/**.srt", policy: "PUBLIC-SHELL" },
  { match: "/assets/videos/thumbnails/*.jpg", policy: "PUBLIC-SHELL" },
  { match: "/assets/previews/**.mp4", policy: "PUBLIC-SHELL" },
  { match: "/assets/previews/posters/*.jpg", policy: "PUBLIC-SHELL" },
  /* ---- HQ preview-card posters — PUBLIC-SHELL (presentation class).
     The /assets/cards/hq/ poster images are wired into PUBLIC pages as
     marketing preview cards (e.g. /assessments/ line 175 references
     hq-zero-trust-interview-prep_16x9_poster.png; topic hubs wire the
     hq *_poster.webp set) — the same class as the cinematic images and
     previews posters above: they must render for a logged-out visitor.
     Added 2026-11-13: GAP-03 / LNK-03 (findings-implementation engine) —
     anonymously the poster answered 402 (120B paywall stub), so the
     publicly referenced preview card could not render. Extension-scoped
     to poster image files only: card MP4s, MP3s, JSON payloads and every
     other /assets/cards/* class stay GATED on the class line below. ---- */
  { match: "/assets/cards/hq/**.png", policy: "PUBLIC-SHELL" },
  { match: "/assets/cards/hq/**.jpg", policy: "PUBLIC-SHELL" },
  { match: "/assets/cards/hq/**.jpeg", policy: "PUBLIC-SHELL" },
  { match: "/assets/cards/hq/**.webp", policy: "PUBLIC-SHELL" },
  /* ---- Hero portraits — PUBLIC-SHELL (presentation class). The
     /assets/portraits/ images are the public hero portraits of the
     twin tutors (Noah + Genesis), wired as marketing/hero imagery —
     the same class as the HQ poster images above: they must render
     for a logged-out visitor. Added 2026-12-07 (Lane C hero fix,
     proactive zero-defect mobilization): anonymously the portrait
     paths answered 402 (120B paywall stub) because no PUBLIC-SHELL
     line claimed the tree, so the terminal /assets/* GATED line
     caught them — portraits are storefront assets, not paid course
     content. Extension-scoped to image files only, exactly as the
     cards/hq exemption above; any non-image file dropped into the
     tree stays GATED on the terminal line. ---- */
  { match: "/assets/portraits/**.png", policy: "PUBLIC-SHELL" },
  { match: "/assets/portraits/**.jpg", policy: "PUBLIC-SHELL" },
  { match: "/assets/portraits/**.jpeg", policy: "PUBLIC-SHELL" },
  { match: "/assets/portraits/**.webp", policy: "PUBLIC-SHELL" },
  { match: "/assets/il-logo-animated.mp4", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.css", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.js", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.html", policy: "PUBLIC-SHELL" },
  /* Shared chrome partial, extensionless form: Workers Assets 307s
     /assets/il-unified-nav.html -> /assets/il-unified-nav; the partial
     is storefront furniture and must not fall to the terminal GATED
     line (findings pass 2026-11-05, item 2: the 402 JSON body was
     injected into /activity/ and /ops/ DOM by their nav loaders). */
  { match: "/assets/il-unified-nav", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.woff", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.woff2", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.ttf", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.svg", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.png", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.jpg", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.jpeg", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.webp", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.gif", policy: "PUBLIC-SHELL" },
  { match: "/assets/*.ico", policy: "PUBLIC-SHELL" },

  /* ---- /assets GATED content payloads (explicit class lines) ---- */
  { match: "/assets/il-item-bank.json", policy: "GATED", scope: "any" },
  { match: "/assets/il-distilled.json", policy: "GATED", scope: "any" },
  { match: "/assets/noah-knowledge.json", policy: "GATED", scope: "any" },
  { match: "/assets/videos/*", policy: "GATED", scope: "any" },
  { match: "/assets/previews/*", policy: "GATED", scope: "any" },
  { match: "/assets/pdfs/*", policy: "GATED", scope: "any" },
  { match: "/assets/cards/*", policy: "GATED", scope: "any" },
  { match: "/assets/topics/*", policy: "GATED", scope: "any" },
  { match: "/assets/immersive/*", policy: "GATED", scope: "any" },
  { match: "/assets/cinematic/*", policy: "GATED", scope: "any" },
  /* Catalog/metadata JSONs (titles, slugs, prices, roadmaps) stay public
     purchase-surface data — every other /assets/*.json not named GATED
     above. Placed after the gated exact lines on purpose. */
  { match: "/assets/*.json", policy: "PUBLIC-SHELL" },
  /* TERMINAL deny-by-default for the whole asset tree: any future class
     lands GATED unless a PUBLIC-SHELL line is added above this one. */
  { match: "/assets/*", policy: "GATED", scope: "any" },
];

/* Pattern matcher. "/prefix/*" = subtree (any depth below the prefix,
   mirroring the run_worker_first subtree semantics the estate already
   relies on); any other "*" matches within a single path segment. */
var CG_REGEX_CACHE = {};
function cgEscape(s) {
  return String(s).replace(/[.+?^${}()|[\]\\]/g, "\\$&");
}
function cgMatch(pattern, path) {
  var re = CG_REGEX_CACHE[pattern];
  if (!re) {
    pattern = String(pattern);
    if (pattern.slice(-2) === "/*") {
      re = new RegExp("^" + cgEscape(pattern.slice(0, -2)) + "/.*$");
    } else {
      re = new RegExp("^" + cgEscape(pattern).replace(/\*\*/g, "\u0001").replace(/\*/g, "[^/]*").replace(/\u0001/g, ".*") + "$");
    }
    CG_REGEX_CACHE[pattern] = re;
  }
  return re.test(path);
}

function contentGatePolicyFor(path) {
  for (var i = 0; i < CONTENT_GATE_POLICY.length; i++) {
    if (cgMatch(CONTENT_GATE_POLICY[i].match, path)) return CONTENT_GATE_POLICY[i];
  }
  return null;
}

/* "any" scope: the shared token path from hasCourseEntitlement, minus the
   per-course scope comparison. Owner session first (identical order);
   then the HMAC token, its expiry (inside verifyEntitlementToken), the
   refund-revocation KV check, and a non-empty minted scope. Fail closed. */
async function cgHasAnyEntitlement(request, env) {
  if (await hasOwnerEntitlement(request, env)) return true;
  var secret = (env && env.ENTITLEMENT_SECRET) || "";
  if (!secret) return false;
  var token = getCookie(request, "il_entitlement");
  if (!token) return false;
  var v = await verifyEntitlementToken(secret, token);
  if (!v.ok || !v.payload) return false;
  if (typeof v.payload.oid === "string" && v.payload.oid) {
    var revoked = false;
    try {
      if (env && env.IL_ACCOUNTS && typeof env.IL_ACCOUNTS.get === "function") {
        revoked = !!(await env.IL_ACCOUNTS.get("pay:revoked:" + v.payload.oid));
      }
    } catch (e) {
      revoked = true;
    }
    if (revoked) return false;
  }
  return typeof v.payload.course === "string" && v.payload.course.length > 0;
}

function cgSlugFor(entry, path) {
  if (!entry) return null;
  if (entry.slugFrom === "courseJson") return slugFromCourseJsonPath(path);
  if (entry.slugFrom === "basename") {
    var m = /\/([A-Za-z0-9-]+)\.json$/.exec(path);
    return m ? m[1] : null;
  }
  return null;
}

/* Returns null to pass through (PUBLIC-SHELL, entitled, out of scope, or
   the owner's kill switch is off-gate), or a Response: 402 for anonymous
   GATED content (the shared json402Response shape for API callers;
   browser navigations receive the branded paywall page instead via
   gate402Response — the 2026-11-11 presentation split in _worker.js),
   404 for PROTECTED. */
async function contentGate(request, env) {
  if (typeof PAYWALL_DISABLED !== "undefined" && PAYWALL_DISABLED) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  var path = new URL(request.url).pathname;
  var entry = contentGatePolicyFor(path);
  if (!entry) return null;
  if (entry.policy === "PUBLIC-SHELL") return null;
  if (entry.policy === "PROTECTED") {
    return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });
  }
  /* GATED */
  var entitled;
  if (entry.scope === "course") {
    var slug = cgSlugFor(entry, path);
    /* A course-class path with no extractable slug is content with no
       entitlement key — deny by default, do not fall through. */
    entitled = slug ? await hasCourseEntitlement(request, env, slug) : false;
    if (!entitled) return gate402Response(request, slug || "all-courses");
    return null;
  }
  entitled = await cgHasAnyEntitlement(request, env);
  if (!entitled) return gate402Response(request, "all-courses");
  return null;
}

/* Named exports for the local node harness (same pattern as _worker.js's
   harness export block; the concatenated bundle tolerates the extra list —
   names are unique across segments). */
export {
  CONTENT_GATE_POLICY,
  cgMatch,
  contentGatePolicyFor,
  cgSlugFor,
  cgHasAnyEntitlement,
  contentGate,
};
