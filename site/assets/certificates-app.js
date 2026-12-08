
(function () {
  "use strict";
  var HONEST = "Certificate of Completion — Interstitium Labs. This certifies completion of coursework on interstitiumlabs.dev. It is not an accreditation and is not affiliated with any vendor.";

  function esc(s) { return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function pretty(slug) { return String(slug).split(/[-_./]+/).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
  /* S-4 residual (2026-10-22): render the certificate record's `basis`
     field honestly wherever a certificate is displayed. The worker
     carries basis on the cert record, issuance/list responses, and the
     public verify response, and backfills pre-fix certs as
     self_attested — mirror that here: a missing basis is self-attested,
     never server-verified. */
  function basisLabel(cert) {
    var b = cert && cert.basis ? String(cert.basis) : "self_attested";
    if (b === "server_verified") return "Basis: server-verified";
    if (b === "self_attested") return "Basis: self-attested";
    return "Basis: " + b.replace(/_/g, "-");
  }

  function renderVerified(box, cert) {
    var d = "";
    try { d = new Date(cert.issued_at).toISOString().slice(0, 10); } catch (e) {}
    box.innerHTML =
      '<div class="il-cert-doc"><p class="il-kicker">Interstitium Labs</p>' +
      "<h2>Certificate of Completion</h2>" +
      "<p>Awarded to<br/><strong>" + esc(cert.email) + "</strong></p>" +
      "<p>for completion of coursework in<br/><strong>" + esc(pretty(cert.path)) + "</strong></p>" +
      '<p class="il-cert-id">' + esc(cert.id) + " · issued " + esc(d) + "</p>" +
      '<p class="il-cert-id">' + esc(basisLabel(cert)) + "</p>" +
      '<p class="il-muted mt-4" style="max-width:32rem;margin-left:auto;margin-right:auto">' + esc(HONEST) + "</p></div>";
  }

  function verify(id) {
    var box = document.querySelector("[data-il-verify-result]");
    box.innerHTML = '<p class="il-muted">Checking…</p>';
    fetch("/api/certificates/verify?id=" + encodeURIComponent(id), { credentials: "same-origin" })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (r && r.ok && r.certificate) {
          box.innerHTML = '<p class="il-ok">✓ Verified — this certificate is on record.</p>';
          renderVerified(box, r.certificate);
        } else {
          box.innerHTML = '<p class="il-err">Not found — no certificate with that ID is on record.</p>';
        }
      })
      .catch(function () { box.innerHTML = '<p class="il-err">Verification is temporarily unavailable. Try again shortly.</p>'; });
  }

  function wireVerifyForm() {
    var form = document.querySelector("[data-il-verify-form]");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var id = form.cid.value.trim();
      if (!id) return;
      var url = new URL(location.href);
      url.searchParams.set("id", id);
      history.replaceState(null, "", url.toString());
      verify(id);
    });
    var params = new URLSearchParams(location.search);
    /* PD-09 (2026-10-21): the verifiable-credential document's verify_url
       carries ?verify=<id> (worker-side string) while this page's own
       links carry ?id=<id>. Accept both so a credential's own URL
       auto-verifies on arrival. */
    var id = params.get("id") || params.get("verify");
    if (id) { form.cid.value = id; verify(id); }
  }

  function collectScopes() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf("il.progress.") !== 0) continue;
        var scope = k.slice("il.progress.".length).split(".")[0];
        if (out.indexOf(scope) === -1) out.push(scope);
      }
    } catch (e) {}
    return out.sort();
  }

  function paintMyCerts(list) {
    var grid = document.querySelector("[data-il-my-certs]");
    if (!list.length) {
      grid.innerHTML = '<div class="il-card"><p class="il-muted">No certificates issued yet.</p></div>';
      return;
    }
    grid.innerHTML = list.map(function (c) {
      return '<div class="il-card"><p class="il-kicker">Certificate</p>' +
        '<h3 class="font-semibold">' + esc(pretty(c.path)) + "</h3>" +
        '<p class="il-cert-id">' + esc(c.id) + "</p>" +
        '<p class="il-cert-id">' + esc(basisLabel(c)) + "</p>" +
        '<p class="mt-2"><a class="il-link" href="/certificates/?id=' + encodeURIComponent(c.id) + '">View / verify</a></p></div>';
    }).join("");
  }

  function refreshMyCerts() {
    fetch("/api/certificates", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (r) {
      paintMyCerts(r && r.ok && Array.isArray(r.certificates) ? r.certificates : []);
    }).catch(function () { paintMyCerts([]); });
  }

  function wireIssue() {
    var sel = document.querySelector("[data-il-path-select]");
    collectScopes().forEach(function (s) {
      var o = document.createElement("option");
      o.value = s;
      o.textContent = pretty(s);
      sel.appendChild(o);
    });
    var form = document.querySelector("[data-il-issue-form]");
    var errEl = document.querySelector("[data-il-issue-error]");
    var submitBtn = document.querySelector("[data-il-issue-submit]");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var pathId = (form.pathtext.value.trim() || form.path.value).trim();
      errEl.hidden = true;
      if (!pathId) { errEl.textContent = "Choose or type a path."; errEl.hidden = false; return; }
      submitBtn.disabled = true;
      submitBtn.textContent = "Issuing…";
      fetch("/api/certificates/issue", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ path: pathId }),
      }).then(function (r) { return r.json(); }).then(function (r) {
        if (r && r.ok && r.certificate) {
          form.reset();
          refreshMyCerts();
          location.hash = "";
          location.href = "/certificates/?id=" + encodeURIComponent(r.certificate.id);
        } else {
          errEl.textContent = (r && r.error === "path_required") ? "That path name isn't valid." : (r && r.error === "completion_not_verified") ? "Your recorded completion for this path is self-reported — certificates are issued only against a completion the platform has verified for your account." : (r && r.error === "completion_not_recorded") ? "No recorded completion for this path yet — a certificate is issued only when a completion is recorded for your account." : "Issue failed. Try again.";
          errEl.hidden = false;
          submitBtn.disabled = false;
          submitBtn.textContent = "Issue certificate";
        }
      }).catch(function () {
        errEl.textContent = "Network error. Try again.";
        errEl.hidden = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "Issue certificate";
      });
    });
  }

  function gate() {
    if (!window.ILAccount) return;
    ILAccount.me().then(function (email) {
      var issue = document.querySelector("[data-il-cert-issue]");
      var signin = document.querySelector("[data-il-cert-signin]");
      if (email) {
        issue.hidden = false;
        signin.hidden = true;
        wireIssue();
        refreshMyCerts();
      } else {
        // Public verify stays available; only issuing needs sign-in.
        var params = new URLSearchParams(location.search);
        if (!params.get("id") && !params.get("verify")) signin.hidden = false;
        else signin.hidden = true;
        issue.hidden = true;
      }
    });
  }

  wireVerifyForm();
  gate();
})();
