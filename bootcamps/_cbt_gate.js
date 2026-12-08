/* Interstitium Labs — cert-bootcamps paywall gate (2026-10-21, owner order:
   paywall-all; 2026-11-04, owner order: TOTAL PAYWALL — "everything goes
   behind the paywall, there should be nothing that's not under a paywall").
 *
 * Runs first for /bootcamps/* paths (canonical cert deploy config sets
 * run_worker_first: ["/bootcamps/*"]).
 *   - The 32 il-* course slugs 301 to their canonical course pages (D-006
 *     mirror, 2026-10-26 — the flagship worker cannot own these paths).
 *   - Paid payload paths gate: /bootcamps/<slug>/content.json and
 *     /bootcamps/<slug>/animated.json (lessons + scenarios).
 *   - Media payload paths gate (2026-11-04, total-paywall audit): lesson
 *     videos and lecture indexes under /bootcamps/<slug>/lectures/
 *     (*.mp4, *.json) and narration audio under
 *     /bootcamps/<slug>/assets/narration/*.mp3 — these are program content,
 *     not shell assets, and were anonymously downloadable for every slug
 *     before this change.
 * All other catalog / index / shell pages stay public (purchase surfaces).
 *
 * ONE free exception (owner ruling 2026-12-08 00:18 EST, reversing the
 * 2026-11-04 TOTAL PAYWALL for this single item only): the Undocumented
 * Lab (slug "undocumented-lab-hyperv-pfsense", FREE_BOOTCAMP_SLUGS below)
 * serves anonymously — payload + media pass with no entitlement. It is
 * the estate's single free offering; every other program gates 402
 * anonymously. History: the lab was free under the 2026-10-25 "free
 * forever" exception (which itself had revoked the 2026-10-14 /
 * 2026-10-21 Zero Trust exemption), was gated by the 2026-11-04 order,
 * and was restored free by the 2026-12-08 ruling.
 * SUPERSEDED SAME DAY (owner order 2026-12-08 00:25 EST): FREE MODE —
 * the paywall is off for EVERYTHING (CBT_FREE_MODE below); the lab-only
 * free set remains as the state the gate returns to when free mode is
 * switched off.
 *
 * Entitlement: the buyer's il_entitlement cookie (minted by the flagship
 * payment layer after purchase) must carry the lifetime "all-courses"
 * scope OR the per-bootcamp scope "bootcamp:<slug>" minted by a $249
 * bootcamp purchase (funnel rebuild F-E2E-01, 2026-10-30/31). Verification
 * is delegated to the flagship worker over the FLAGSHIP service binding
 * (GET /api/pay/cbt-check?bootcamp=<slug>, cookie forwarded), because the
 * HMAC secret (ENTITLEMENT_SECRET) lives only on the flagship and is
 * never copied. A single-course token never unlocks CBTs.
 * Fails closed: any verification error -> 402.
 */
var PAYLOAD_RE = /^\/bootcamps\/([A-Za-z0-9-]+)\/(content|animated)\.json$/;
var MEDIA_RE = /^\/bootcamps\/([A-Za-z0-9-]+)\/(lectures\/[^/]+\.(?:mp4|json)|assets\/narration\/[^/]+\.mp3)$/;

/* FREE_BOOTCAMP_SLUGS — the free set (owner ruling 2026-12-08 00:18 EST):
   exactly one slug, the Undocumented Lab. Payload and media for a slug in
   this set pass anonymously; every other slug gates as before. Do not add
   slugs without a new owner ruling. */
var FREE_BOOTCAMP_SLUGS = new Set(["undocumented-lab-hyperv-pfsense"]);

/* CBT_FREE_MODE — full free mode (owner order 2026-12-08 00:25 EST:
   "take the paywall off for everything for now… we can switch the
   paywall on later"). While true, EVERY bootcamp slug's payload + media
   pass anonymously. RE-ENABLE THE PAYWALL: set this to false and
   redeploy — FREE_BOOTCAMP_SLUGS then governs (the Undocumented Lab
   stays free per the 00:18 ruling; clear the set too for a total
   paywall). The flagship worker's PAYWALL_DISABLED switch independently
   opens this gate via the cbt-check entitlement call; this local flag
   keeps bootcamps open even if that service-binding call fails. */
var CBT_FREE_MODE = true;

function paymentRequired(slug) {
  /* EA-08 (external audit 2026-10-27): the 402 payload names the REQUESTED
     program and routes to that program's checkout, not the all-courses
     checkout. Payload fields only — entitlement verification above is
     unchanged, and no payment processing happens in this worker. */
  return new Response(
    JSON.stringify({
      ok: false,
      error: "payment_required",
      item: slug,
      course: slug,
      bootcamp: slug,
      checkout_url: "/enroll/checkout.html?course=" + encodeURIComponent(slug),
    }),
    {
      status: 402,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    }
  );
}

async function isEntitled(request, env, slug) {
  try {
    var res = await env.FLAGSHIP.fetch(
      "https://flagship.internal/api/pay/cbt-check?bootcamp=" +
        encodeURIComponent(slug),
      {
        headers: { cookie: request.headers.get("cookie") || "" },
        cf: { cacheTtl: 0 },
      }
    );
    if (res.ok) {
      var j = await res.json();
      return !!j.entitled;
    }
  } catch (e) {
    /* fall through — fail closed */
  }
  return false;
}

export default {
  async fetch(request, env, ctx) {
    var url = new URL(request.url);
    /* D-006 mirror (2026-10-26): the flagship worker's dormant redirect block
       (COURSE_BOOTCAMP_SLUGS in docs/_worker.js) cannot fire for /bootcamps/*
       because this worker owns the route (run_worker_first). Mirror it here:
       the 32 il-* course slugs 301 to their canonical course page. */
    var COURSE_BOOTCAMP_SLUGS = new Set([
      "il-01-esoteric-foundations","il-02-mathematical-maturity-engine","il-03-programming-language-forge",
      "il-04-systems-linux-windows-networks","il-05-cloud-devsecops-platform-sre","il-06-cybersecurity-secure-engineering",
      "il-07-data-engineering-analytics-ai","il-08-algorithms-compilers-distributed-formal","il-09-adaptive-certification-command",
      "il-10-portfolio-career-professional-practice","il-11-zero-trust-endpoint-defense","il-12-ai-engineering",
      "il-13-software-engineering-interview-prep","il-14-sre-devops-cloud-security-interview-prep","il-15-data-engineering-analytics-interview-prep",
      "il-16-machine-learning-ai-engineering","il-17-agentic-ai-engineering","il-18-technical-leadership-interview-prep",
      "il-19-multicloud-devops-ai-bootcamp","il-20-mathematics","il-21-humanities","il-22-esoteric-secret-knowledge",
      "il-23-frontier-knowledge","il-24-zero-trust-assessment-prep-cbt","il-25-cybersecurity-professional-certificate",
      "il-26-data-analyst-certification-senior-mastery","il-27-it-infrastructure-specialist-zero-trust-mastery",
      "il-28-devsecops-cloud-infrastructure-mastery","il-29-zero-trust-ai-cybersecurity-mastery","il-30-post-quantum-cryptography-quantum-safe",
      "il-31-ai-red-teaming-safety-evals","il-32-ai-workflows-responsible-adoption"
    ]);
    var _bc = /^\/bootcamps\/([a-z0-9-]+)\/?$/.exec(url.pathname);
    if ((request.method === "GET" || request.method === "HEAD") && _bc && COURSE_BOOTCAMP_SLUGS.has(_bc[1])) {
      return Response.redirect("https://interstitiumlabs.dev/university/course?course=" + _bc[1], 301);
    }
    var m = PAYLOAD_RE.exec(url.pathname) || MEDIA_RE.exec(url.pathname);
    if (m && (request.method === "GET" || request.method === "HEAD")) {
      var slug = m[1];
      if (!CBT_FREE_MODE && !FREE_BOOTCAMP_SLUGS.has(slug) && !(await isEntitled(request, env, slug))) return paymentRequired(slug);
    }
    return env.ASSETS.fetch(request);
  },
};
