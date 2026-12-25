(function () {
  /* WS-B Break 2 fix (2026-10-28): program and bootcamp pages send buyers
     here as /enroll/?course=<slug>, but nothing read the parameter, so the
     highest-intent visitors were stranded on a generic plan page — and
     bootcamp slugs (e.g. comptia-security-plus) are not purchasable items
     at all (POST /api/pay/create returns 422 item_invalid for them). Route
     the parameter through to checkout: known purchasable items go straight
     to their own checkout; any other slug resolves to Lifetime All-Access
     (all-courses), the product that unlocks every program and bootcamp
     (the entitlement scope /api/pay/cbt-check recognizes). */
  try {
    var qs = new URLSearchParams(window.location.search || "");
    var courseParam = (qs.get("course") || "").trim();
    /* FREE MODE (owner order 2026-12-08): no checkout routing while the
       paywall is off — a ?course=<slug> visitor goes straight to the
       content: bootcamp slugs to their bootcamp page, flagship course
       slugs to the course player. IL_ENROLL (enroll/config.js) loads
       before this script. */
    if (courseParam && window.IL_ENROLL && window.IL_ENROLL.freeMode) {
      var freeDest = /^il-\d{2}/.test(courseParam)
        ? "/university/course?course=" + encodeURIComponent(courseParam)
        : "/bootcamps/" + encodeURIComponent(courseParam) + "/";
      if (courseParam === "all-courses" || /^bundle-/.test(courseParam)) freeDest = "/university/";
      window.location.replace(freeDest);
      return;
    }
    if (courseParam) {
      /* ASF-18 / GAP-13 root-cause fix (2026-11-26, rendered-verification
         pass): a SHORT course id (il-26) failed the full-slug pattern
         below and was rewritten to all-courses HERE, before checkout.js
         could resolve it — so every short-id buyer was shown the FREE
         bundle instead of the named FREE course, and an unknown short
         id (il-37) got the bundle instead of checkout.js's honest
         error. Short ids now pass through unchanged; checkout.js
         (ASF-18 fix, live) resolves short -> full slug and renders the
         honest error for unknown ids. */
      var purchasable = /^(il-\d{2}-[a-z0-9-]+|il-\d{2}|all-courses|bundle-[a-z0-9-]+)$/.test(courseParam);
      var dest = purchasable ? courseParam : "all-courses";
      var refParam = (qs.get("ref") || "").trim();
      var target = "/enroll/checkout.html?course=" + encodeURIComponent(dest);
      if (refParam) target += "&ref=" + encodeURIComponent(refParam);
      window.location.replace(target);
      return;
    }
  } catch (e) {}
  var cfg = window.IL_ENROLL || { tiers: [], disclaimer: "Config missing." };
  var status = document.getElementById("enroll-status");
  var grid = document.getElementById("tier-grid");
  if (!status || !grid) return;

  var live = !!cfg.paymentsLive;

  function escAttr(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;");
  }

  function bindWaitlistForm(root) {
    var form = root.querySelector("#waitlist-form");
    if (!form) return;
    var err = root.querySelector("#wl-error");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var tier = "prep-sprint";
      try {
        var tierEl = form.querySelector('input[name="tier"]:checked');
        if (tierEl && tierEl.value) tier = tierEl.value;
      } catch (e) {}
      err.hidden = true;
      err.textContent = "";
      if (!name || !email) {
        err.textContent = "Enter your name and email so we can reach you.";
        err.hidden = false;
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ name: name, email: email, tier: tier }),
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { status: res.status, data: data };
          });
        })
        .then(function (r) {
          if (r.status === 200 && r.data && r.data.ok) {
            if (window.ILAnalytics) window.ILAnalytics.track("waitlist_signup", { tier: tier });
            window.location.href = "/enroll/success.html";
            return;
          }
          var msg = "Could not join the waitlist. Check your email and try again.";
          if (r.data && r.data.error === "email_invalid") msg = "That email does not look valid — check it and try again.";
          err.textContent = msg;
          err.hidden = false;
          btn.disabled = false;
        })
        .catch(function () {
          err.textContent = "Network error — try again in a moment.";
          err.hidden = false;
          btn.disabled = false;
        });
    });
  }

  if (cfg.freeMode) {
    /* FREE MODE (owner order 2026-12-08 00:25 EST): the paywall is off —
       render the tiers as free-access cards with catalog CTAs. No payment
       buttons, no "opens soon" waitlist framing (that is the !live branch
       below, for a pre-launch state — free mode is the opposite state).
       The announcement form in #enroll-status stays bound. */
    var discF = document.getElementById("enroll-disclaimer");
    if (discF && cfg.disclaimer) discF.textContent = cfg.disclaimer;
    bindWaitlistForm(status);
    grid.innerHTML = (cfg.tiers || [])
      .map(function (t) {
        var feats = (t.features || [])
          .map(function (f) {
            return "<li>" + f + "</li>";
          })
          .join("");
        var href = t.stripePaymentLink || "/university/";
        return (
          '<article class="flex flex-col rounded-xl bg-panel p-6 shadow-[0_0_0_1px_rgba(232,238,245,0.08)] sm:p-7">' +
          '<p class="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-gold">' +
          (t.badge || "") +
          "</p>" +
          '<h2 class="mt-3 font-display text-2xl tracking-[-0.02em]">' +
          (t.name || "") +
          "</h2>" +
          '<p class="mt-2 font-display text-3xl text-paper">' +
          (t.publishablePrice || "Free") +
          ' <span class="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted">' +
          (t.period || "") +
          "</span></p>" +
          '<p class="mt-4 flex-1 text-sm leading-relaxed text-muted">' +
          (t.blurb || "") +
          "</p>" +
          '<ul class="mt-4 space-y-1 text-sm text-muted">' +
          feats +
          "</ul>" +
          '<p class="mt-6"><a href="' +
          escAttr(href) +
          '" class="inline-flex h-11 w-full items-center justify-center rounded-lg bg-paper px-4 font-display text-xs font-medium uppercase tracking-[0.14em] text-void hover:bg-paper/90">Start free</a></p>' +
          "</article>"
        );
      })
      .join("");
    return;
  }

  if (!live) {
    // Waitlist form is static HTML (works without JS); just bind + disclaimer.
    var disc = document.getElementById("enroll-disclaimer");
    if (disc && cfg.disclaimer) disc.textContent = cfg.disclaimer;
    bindWaitlistForm(status);

    grid.innerHTML =
      '<article class="rounded-xl border border-paper/10 bg-panel p-6 sm:p-8 lg:col-span-3">' +
      '<p class="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-cyan">Enrollment opens soon</p>' +
      '<h2 class="mt-3 font-display text-2xl tracking-[-0.02em]">Seats not for sale yet</h2>' +
      '<p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted">Pricing is shown for planning — checkout opens when enrollment goes live. Join the waitlist and we will email you first.</p>' +
      '<ul class="mt-6 grid gap-3 sm:grid-cols-3">' +
      (cfg.tiers || [])
        .map(function (t) {
          var feats = (t.features || [])
            .map(function (f) {
              return "<li>" + f + "</li>";
            })
            .join("");
          return (
            '<li class="rounded-lg bg-void/60 p-4 shadow-[0_0_0_1px_rgba(232,238,245,0.08)]">' +
            '<p class="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-gold">' +
            (t.badge || "") +
            "</p>" +
            '<p class="mt-2 font-display text-lg text-paper">' +
            (t.name || "") +
            "</p>" +
            '<p class="mt-1 font-display text-xl text-muted">' +
            (t.publishablePrice || "") +
            "</p>" +
            '<p class="mt-2 text-sm leading-relaxed text-muted">' +
            (t.blurb || "") +
            "</p>" +
            '<ul class="mt-3 space-y-1 text-sm text-muted">' +
            feats +
            "</ul>" +
            '<p class="mt-4"><button type="button" data-il-wl-tier="' +
            escAttr(t.id || "") +
            '" class="inline-flex h-11 w-full items-center justify-center rounded-lg bg-paper px-4 font-display text-xs font-medium uppercase tracking-[0.14em] text-void hover:bg-paper/90">Join the waitlist — ' +
            (t.name || "") +
            "</button></p>" +
            "</li>"
          );
        })
        .join("") +
      "</ul></article>";
    grid.querySelectorAll("[data-il-wl-tier]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-il-wl-tier");
        var radio = document.querySelector(
          '#waitlist-form input[name="tier"][value="' + id + '"]'
        );
        if (radio) {
          radio.checked = true;
          try {
            radio.dispatchEvent(new Event("change", { bubbles: true }));
          } catch (e) {}
        }
        var target = document.getElementById("enroll-status");
        if (target && target.scrollIntoView)
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        var nameEl = document.getElementById("wl-name");
        if (nameEl)
          setTimeout(function () {
            try {
              nameEl.focus({ preventScroll: true });
            } catch (e) {}
          }, 450);
      });
    });
    return;
  }

  /* ASF-20 / GAP-15 fix (2026-11-26): do NOT clobber #enroll-status.
     The static HTML inside #enroll-status carries the live-checkout
     notice ("Registration open — The catalog is FREE for learners") AND the only
     not-ready-visitor email-capture path on the page, #waitlist-form.
     The previous status.innerHTML assignment destroyed that form in
     the rendered DOM (served HTML present, rendered DOM absent).
     Capture is wanted (static copy: "Not ready to buy? Join the list
     below"), so preserve the static block and bind its form, exactly
     as the not-live branch does. */
  bindWaitlistForm(status);

  (cfg.tiers || []).forEach(function (t) {
    var feats = (t.features || [])
      .map(function (f) {
        return "<li>" + f + "</li>";
      })
      .join("");
    var stripeOk =
      t.stripeEnabled &&
      t.stripePaymentLink &&
      t.stripePaymentLink.indexOf("PLACEHOLDER") === -1;
    var paypalOk =
      t.paypalEnabled &&
      t.paypalLink &&
      t.paypalLink.indexOf("PLACEHOLDER") === -1;
    /* Payments surface law (owner order 2026-10-30, re-ordered 2026-11-01):
       a payment method that is not live-enabled renders NOTHING — no
       disabled "inactive" button, no placeholder, no "coming soon". */
    var stripeBtn = stripeOk
      ? '<a href="' +
        t.stripePaymentLink +
        '" class="inline-flex h-11 w-full items-center justify-center rounded-lg bg-paper px-4 font-display text-xs font-medium uppercase tracking-[0.14em] text-void hover:bg-paper/90">Pay with card / Stripe</a>'
      : '';
    var paypalBtn = paypalOk
      ? '<a href="' +
        t.paypalLink +
        '" class="inline-flex h-11 w-full items-center justify-center rounded-lg border border-paper/15 px-4 font-display text-xs font-medium uppercase tracking-[0.14em] text-paper hover:border-paper/30">PayPal</a>'
      : '';
    var art = document.createElement("article");
    art.className =
      "flex flex-col rounded-xl bg-panel p-6 shadow-[0_0_0_1px_rgba(232,238,245,0.08)] sm:p-7";
    art.innerHTML =
      '<p class="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-gold">' +
      (t.badge || "") +
      "</p>" +
      '<h2 class="mt-3 font-display text-2xl tracking-[-0.02em]">' +
      t.name +
      "</h2>" +
      '<p class="mt-2 font-display text-3xl text-paper">' +
      (t.publishablePrice || "") +
      ' <span class="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted">' +
      (t.period || "") +
      "</span></p>" +
      '<p class="mt-4 flex-1 text-sm leading-relaxed text-muted">' +
      (t.blurb || "") +
      "</p>" +
      '<ul class="mt-4 space-y-1 text-sm text-muted prose-il">' +
      feats +
      "</ul>" +
      '<div class="mt-6 flex flex-col gap-2">' +
      stripeBtn +
      paypalBtn +
      "</div>";
    grid.appendChild(art);
  });
  // Low-ticket funnel entry (Substack) — slim banner under the tier grid.
  // Renders name/blurb/price always; the outbound link is shown ONLY when
  // config carries a live http(s) URL (never a placeholder).
  var lt = cfg.lowTicket;
  if (lt && grid) {
    var ltArt = document.createElement("article");
    ltArt.className =
      "flex flex-col rounded-xl bg-panel p-6 shadow-[0_0_0_1px_rgba(232,238,245,0.08)] sm:p-7 lg:col-span-3";
    var ltLink =
      lt.url && lt.url.indexOf("http") === 0
        ? '<div class="mt-6"><a href="' +
          lt.url +
          '" class="inline-flex h-11 items-center justify-center rounded-lg border border-paper/15 px-4 font-display text-xs font-medium uppercase tracking-[0.14em] text-paper hover:border-paper/30">Read the Dispatch</a></div>'
        : "";
    ltArt.innerHTML =
      '<p class="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-gold">Start with the writing</p>' +
      '<h2 class="mt-3 font-display text-2xl tracking-[-0.02em]">' +
      (lt.name || "") +
      "</h2>" +
      '<p class="mt-2 font-display text-3xl text-paper">' +
      (lt.publishablePrice || "") +
      "</p>" +
      '<p class="mt-4 text-sm leading-relaxed text-muted">' +
      (lt.blurb || "") +
      "</p>" +
      ltLink;
    grid.appendChild(ltArt);
  }
})();
