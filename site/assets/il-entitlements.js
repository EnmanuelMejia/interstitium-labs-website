/* =====================================================================
 * il-entitlements.js — PD-02 (2026-10-21, guided-portal Lane 3)
 *
 * "My learning — what you own": the portal's entitlement reflection.
 * Built ONLY on endpoints that exist today:
 *   GET /api/pay/cbt-check  -> { ok, entitled }  (all-courses scope for
 *                              the caller's entitlement cookie)
 *   GET /university/data/curriculum-sequence.json (the course catalog)
 *
 * Truth rules: ownership is claimed only when an endpoint says entitled.
 * G3 update (2026-10-21): GET /api/pay/entitlements has landed — it is
 * preferred (it lists per-course scopes, so single-course purchases now
 * render as owned cards). /api/pay/cbt-check remains the fallback when
 * the entitlements fetch itself fails.
 *
 * Mounts: [data-il-owned] (full grid, /progress/) and
 *         [data-il-owned-compact] (one-line status, /account/).
 * ===================================================================== */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fetchJSON(url) {
    return fetch(url, { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  function paintFull(section, entitled, courses) {
    var status = section.querySelector("[data-il-owned-status]");
    var grid = section.querySelector("[data-il-owned-grid]");
    section.hidden = false;
    if (entitled) {
      if (status) {
        status.textContent =
          "Lifetime All-Access is active on this browser — every course in the catalog is yours. " +
          "Open any course to keep going; your module progress is tracked in the Flagship courses section below.";
      }
      if (grid) {
        grid.innerHTML = (courses || []).map(function (c) {
          return '<div class="il-card"><p class="il-kicker">' + esc(c.code || "") + "</p>" +
            '<h3 class="font-semibold">' + esc(c.title || c.courseId) + "</h3>" +
            '<p class="il-muted">' + esc(c.moduleCount || "") + " modules · yours with All-Access</p>" +
            '<p class="mt-2"><a class="il-btn il-btn-ghost" href="/university/course?course=' +
            encodeURIComponent(c.courseId) + '">Open course</a></p></div>';
        }).join("");
      }
    } else {
      if (status) {
        status.innerHTML =
          "No course entitlement is active on this browser. " +
          "If you bought a course, its signed access token is stored in the browser you paid with and opens " +
          "that course directly from the <a href=\"/university/\">course catalog</a>.";
      }
      if (grid) {
        grid.innerHTML =
          '<div class="il-card"><p class="il-kicker">Enroll</p>' +
          '<h3 class="font-semibold">Lifetime All-Access — $999</h3>' +
          '<p class="il-muted">Every flagship course, unlocked on this browser the moment checkout completes.</p>' +
          '<p class="mt-2"><a class="il-btn" href="/enroll/">See enrollment options</a></p></div>';
      }
    }
  }

  function paintCompact(section, entitled) {
    section.hidden = false;
    section.innerHTML = entitled
      ? '<p class="il-auth-hint">Enrollment: <strong>Lifetime All-Access active</strong> on this browser. ' +
        'See <a href="/progress/">My learning on your dashboard</a> for your courses.</p>'
      : '<p class="il-auth-hint">Enrollment: no All-Access entitlement is active on this browser. ' +
        '<a href="/progress/">Your dashboard</a> shows exactly what this browser can open.</p>';
  }

  function paintOwnedCourses(section, slugs, catalog) {
    var status = section.querySelector("[data-il-owned-status]");
    var grid = section.querySelector("[data-il-owned-grid]");
    section.hidden = false;
    var bySlug = {};
    (catalog || []).forEach(function (c) { bySlug[c.courseId] = c; });
    if (status) {
      status.textContent =
        "Your purchase is active on this browser — you own " +
        (slugs.length === 1 ? "this course" : "these " + slugs.length + " courses") +
        ". Open it any time; access is carried by the signed token in this browser.";
    }
    if (grid) {
      grid.innerHTML = slugs.map(function (slug) {
        var c = bySlug[slug] || { courseId: slug, title: slug };
        return '<div class="il-card"><p class="il-kicker">' + esc(c.code || "") + "</p>" +
          '<h3 class="font-semibold">' + esc(c.title || c.courseId) + "</h3>" +
          '<p class="il-muted">' + esc(c.moduleCount || "") + " modules · yours</p>" +
          '<p class="mt-2"><a class="il-btn il-btn-ghost" href="/university/course?course=' +
          encodeURIComponent(c.courseId) + '">Open course</a></p></div>';
      }).join("");
    }
  }

  function boot() {
    var full = document.querySelectorAll("[data-il-owned]");
    var compact = document.querySelectorAll("[data-il-owned-compact]");
    if (!full.length && !compact.length) return;
    /* G3: prefer the per-scope endpoint; fall back to cbt-check below. */
    fetchJSON("/api/pay/entitlements")
      .then(function (res) {
        if (!res || res.ok !== true) throw new Error("entitlements unavailable");
        var slugs = Array.isArray(res.courses) ? res.courses : [];
        if (res.all_access) {
          if (compact.length) {
            Array.prototype.forEach.call(compact, function (s) { paintCompact(s, true); });
          }
          if (full.length) {
            return fetchJSON("/university/data/curriculum-sequence.json")
              .then(function (seq) {
                var courses = (seq && seq.courses) || [];
                Array.prototype.forEach.call(full, function (s) { paintFull(s, true, courses); });
              })
              .catch(function () {
                Array.prototype.forEach.call(full, function (s) { paintFull(s, true, []); });
              });
          }
          return null;
        }
        if (slugs.length) {
          if (compact.length) {
            Array.prototype.forEach.call(compact, function (s) {
              s.hidden = false;
              s.innerHTML = '<p class="il-auth-hint">Enrollment: <strong>course access active</strong> on this browser. ' +
                'See <a href="/progress/">My learning on your dashboard</a> for your courses.</p>';
            });
          }
          if (full.length) {
            return fetchJSON("/university/data/curriculum-sequence.json")
              .then(function (seq) {
                var courses = (seq && seq.courses) || [];
                Array.prototype.forEach.call(full, function (s) { paintOwnedCourses(s, slugs, courses); });
              })
              .catch(function () {
                Array.prototype.forEach.call(full, function (s) { paintOwnedCourses(s, slugs, []); });
              });
          }
          return null;
        }
        /* No scopes: not entitled — same paints as the cbt-check path. */
        if (compact.length) {
          Array.prototype.forEach.call(compact, function (s) { paintCompact(s, false); });
        }
        if (full.length) {
          Array.prototype.forEach.call(full, function (s) { paintFull(s, false, []); });
        }
        return null;
      })
      .catch(function () { bootViaCbtCheck(full, compact); });
  }

  function bootViaCbtCheck(full, compact) {
    fetchJSON("/api/pay/cbt-check")
      .then(function (res) {
        var entitled = !!(res && res.ok && res.entitled);
        if (compact.length) {
          Array.prototype.forEach.call(compact, function (s) { paintCompact(s, entitled); });
        }
        if (full.length) {
          if (!entitled) {
            Array.prototype.forEach.call(full, function (s) { paintFull(s, false, []); });
            return null;
          }
          return fetchJSON("/university/data/curriculum-sequence.json")
            .then(function (seq) {
              var courses = (seq && seq.courses) || [];
              Array.prototype.forEach.call(full, function (s) { paintFull(s, true, courses); });
            })
            .catch(function () {
              Array.prototype.forEach.call(full, function (s) { paintFull(s, true, []); });
            });
        }
        return null;
      })
      .catch(function () {
        Array.prototype.forEach.call(full, function (s) {
          s.hidden = false;
          var status = s.querySelector("[data-il-owned-status]");
          if (status) {
            status.textContent =
              "Couldn't check your enrollment just now. Access is enforced at each course — " +
              "open your course from the catalog and it will let you in if this browser holds its token.";
          }
        });
        Array.prototype.forEach.call(compact, function (s) {
          s.hidden = false;
          s.innerHTML = '<p class="il-auth-hint">Enrollment status unavailable right now — ' +
            'access is checked at each course.</p>';
        });
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
