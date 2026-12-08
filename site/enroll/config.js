/**
 * Student enrollment commerce config (public, client-side).
 *
 * AUDIT-STAGED FIX — 2026-10-21 revenue audit (audit-fixes/). NOT YET DEPLOYED.
 * Replaces the retired $149/$499/$799 tier scheme and all PLACEHOLDER payment
 * links with the current owner-approved offer set:
 *   1. Lifetime All-Access — $999 one-time (hero offer, listed first)
 *   2. Single Course — $249 one-time
 *   3. Substack — $8/mo low-ticket entry (separate `lowTicket` block below;
 *      the tier renderer is one-time only, so Substack is NOT a tier card
 *      until the integrator wires it — see audit-fixes/paywall-and-checkout-NOTES.md)
 *
 * The operative checkout rail is the worker: /enroll/checkout.html ->
 * POST /api/pay/create -> Stripe Checkout with server-side inline prices
 * (docs/payment-routes.js PAYWALL_CONFIG: 24900 / 99900 cents). No Stripe
 * Payment Links are used, so stripePaymentLink holds the on-site checkout
 * path for each tier. No secret keys belong in this file, ever.
 *
 * PARENT FLIP CHECKLIST (deploy this file only in the flip pass):
 *   [x] Live STRIPE_SECRET_KEY + live webhook secret planted on the worker (2026-10-21)
 *   [ ] Test proof passed in live mode (one purchase per offer, refunded)
 *   [x] Set paymentsLive: true and stripeEnabled: true on both tiers below (G4 flip 2026-10-21)
 *   [x] Plant the verified publication URL in lowTicket.url (2026-11-26: https://interstitiumlabs.substack.com, live plans verified)
 */
window.IL_ENROLL = {
  currency: "USD",
  /* FREE MODE (owner order 2026-12-08 00:25 EST): the paywall is off for
     everything — the tier cards below render as free-access cards (price
     $0, CTAs into the catalog) while freeMode is true. The list prices
     ($999 / $249 / $549) stay recorded in the comments at the top of this
     file and in payment-routes.js PAYWALL_CONFIG; they return when
     freeMode flips back to false AND paymentsLive is restored. */
  freeMode: true,
  paymentsLive: false, // Suspended 2026-12-08 by free mode (was LIVE 2026-10-21 G4 flip; Stripe rail itself untouched).
  disclaimer:
    "Free-access period: no payment is taken for site content. Stripe checkout returns when the paywall does.",
  tiers: [
    {
      id: "lifetime-all-access",
      name: "Lifetime All-Access",
      badge: "Everything — free right now",
      blurb:
        "Every course, every bootcamp: all 37 courses and the full 685-program CBT library, with Noah AI tutoring and pair programming embedded in every course. List price $999 one-time when the paywall is on — free while free mode lasts, and every future flagship joins it at no extra cost.",
      publishablePrice: "Free",
      period: "free-access period",
      features: [
        "All 37 courses (IL-01–IL-37) — nothing held back",
        "Full 685-program CBT library: 31,133 scenarios, 12,952 lessons",
        "Noah AI tutor + pair programming in every course",
        "Every future course added to the catalog, included",
      ],
      stripeEnabled: false, // Suspended 2026-12-08 free mode (was LIVE 2026-10-21 G4 flip).
      paypalEnabled: false,
      stripePaymentLink: "/university/",
      paypalLink: "/university/",
    },
    {
      id: "single-course",
      name: "Single Course",
      badge: "One course — free",
      blurb:
        "One full Interstitium Labs course: the complete interactive CBT with all modules, labs, and the Noah AI tutor. Pick your course in the catalog — every course is free while free mode lasts (list price $249 when the paywall is on).",
      publishablePrice: "Free",
      period: "free-access period",
      features: [
        "The complete course: modules, labs, scored scenarios",
        "Noah AI tutor + pair programming included",
        "Full access for the whole free-access period",
        "Every course in the catalog is open — no upgrade needed",
      ],
      stripeEnabled: false, // Suspended 2026-12-08 free mode (was LIVE 2026-10-21 G4 flip).
      paypalEnabled: false,
      stripePaymentLink: "/university/",
      paypalLink: "/university/",
    },
    {
      id: "track-bundle",
      name: "Track Bundle",
      badge: "One track — 3 to 6 courses, free",
      blurb:
        "A whole track of flagship courses: Cybersecurity (5 courses), Programming & Languages (6), Interview Prep (4), Cloud & DevSecOps (3), or Esoteric Foundations (3). Free while free mode lasts (list price $549 when the paywall is on).",
      publishablePrice: "Free",
      period: "free-access period",
      features: [
        "3–6 full flagship courses from one track — modules, labs, scored scenarios",
        "Noah AI tutor + pair programming in every course",
        "Full access to every course in the bundle",
        "The bootcamp CBT library is open too — everything is free right now",
      ],
      stripeEnabled: false, // Suspended 2026-12-08 free mode.
      paypalEnabled: false,
      stripePaymentLink: "/university/",
      paypalLink: "/university/",
    },
  ],
  // Low-ticket funnel entry — rendered as a slim banner under the tier grid
  // by assets/il-enroll-ui.js (link shown only when url is a live http(s) URL).
  lowTicket: {
    id: "substack",
    name: "The Interstitium Labs Dispatch (Substack)",
    blurb:
      "Start with the writing: two free essays a week, one deep paid teardown. $8/mo or $80/yr; Founding membership $150/yr.",
    publishablePrice: "$8/mo",
    url: "https://interstitiumlabs.substack.com", // Verified 2026-11-26: live publication (200) + live subscribe-page plans (Monthly $8/mo, Yearly $80/yr, Founding $150/yr).
  },
};
