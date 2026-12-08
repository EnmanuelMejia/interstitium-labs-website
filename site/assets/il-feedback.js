/**
 * Interstitium Labs — in-site feedback widget (2026-12-08, owner
 * cybernetics-loop order). One floating "Report a bug / Suggest an
 * improvement" control + a small form, mounted on the flagship's main
 * surfaces and (via cross-tree script include) on every bootcamp page.
 * No account required. Submissions POST to the flagship worker's
 * first-party /api/feedback endpoint and land in the estate's own
 * storage (NOAH_STATS KV, feedback:* keys) — never a third party.
 * Triage: bugs/issues -> FAANG QA ledger findings; improvements ->
 * opportunities backlog (see TELEMETRY-BASELINE.md).
 */
(function () {
  "use strict";
  if (window.__ilFeedbackMounted) return;
  window.__ilFeedbackMounted = true;

  var ENDPOINT = "https://interstitiumlabs.dev/api/feedback";

  function mount() {
    if (!document.body) return;
    if (document.getElementById("il-fb-btn")) return;

    var style = document.createElement("style");
    style.textContent =
      "#il-fb-btn{position:fixed;right:16px;bottom:16px;z-index:99990;background:#c9a227;color:#0a0f1d;border:0;border-radius:999px;padding:10px 16px;font:600 13px/1.2 system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.35)}" +
      "#il-fb-btn:hover{background:#dcb845}" +
      "#il-fb-wrap{position:fixed;inset:0;z-index:99991;background:rgba(4,6,12,.66);display:flex;align-items:center;justify-content:center;padding:16px}" +
      "#il-fb-card{background:#0d1322;color:#e8eef5;border:1px solid rgba(201,162,39,.45);border-radius:14px;max-width:440px;width:100%;padding:22px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 18px 60px rgba(0,0,0,.5)}" +
      "#il-fb-card h2{margin:0 0 4px;font-size:18px}" +
      "#il-fb-card p{margin:0 0 12px;color:#9fb0c3;font-size:13px}" +
      "#il-fb-card label{display:block;margin:10px 0 4px;font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:#9fb0c3}" +
      "#il-fb-card select,#il-fb-card input,#il-fb-card textarea{width:100%;box-sizing:border-box;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.18);border-radius:8px;color:#e8eef5;padding:10px;font:14px system-ui,sans-serif}" +
      "#il-fb-card textarea{min-height:96px;resize:vertical}" +
      "#il-fb-send{margin-top:14px;width:100%;background:#c9a227;color:#0a0f1d;border:0;border-radius:8px;padding:12px;font:600 13px system-ui,sans-serif;cursor:pointer}" +
      "#il-fb-send[disabled]{opacity:.55;cursor:wait}" +
      "#il-fb-close{float:right;background:none;border:0;color:#9fb0c3;font-size:20px;cursor:pointer;line-height:1}" +
      "#il-fb-msg{margin-top:10px;font-size:13px;min-height:18px}" +
      "#il-fb-msg.err{color:#f87171}#il-fb-msg.ok{color:#7ee2a8}" +
      ".il-fb-hp{position:absolute;left:-9999px;top:-9999px}";
    document.head.appendChild(style);

    var btn = document.createElement("button");
    btn.id = "il-fb-btn";
    btn.type = "button";
    btn.textContent = "Report a bug / Suggest an improvement";
    btn.setAttribute("aria-haspopup", "dialog");
    document.body.appendChild(btn);

    var wrap = null;
    function close() {
      if (wrap) { wrap.remove(); wrap = null; }
    }
    function open() {
      if (wrap) return;
      wrap = document.createElement("div");
      wrap.id = "il-fb-wrap";
      wrap.innerHTML =
        '<div id="il-fb-card" role="dialog" aria-modal="true" aria-labelledby="il-fb-h">' +
        '<button id="il-fb-close" type="button" aria-label="Close">&times;</button>' +
        "<h2 id=\"il-fb-h\">Tell us what you found</h2>" +
        "<p>Bugs, issues, and improvement ideas go straight to the team that builds this site. No account needed.</p>" +
        '<form id="il-fb-form" novalidate>' +
        '<label for="il-fb-type">Type</label>' +
        '<select id="il-fb-type"><option value="bug">Bug — something is broken</option><option value="issue">Issue — something is wrong or confusing</option><option value="improvement">Improvement — make it better</option></select>' +
        '<label for="il-fb-page">Page it concerns</label>' +
        '<input id="il-fb-page" type="text" maxlength="300"/>' +
        '<label for="il-fb-text">What happened / what would you improve?</label>' +
        '<textarea id="il-fb-text" maxlength="2000" placeholder="Describe it in your own words…"></textarea>' +
        '<label for="il-fb-email">Email (optional — only if you want a reply)</label>' +
        '<input id="il-fb-email" type="email" maxlength="254" placeholder="you@example.com"/>' +
        '<span class="il-fb-hp" aria-hidden="true"><input type="text" id="il-fb-hp" tabindex="-1" autocomplete="off"/></span>' +
        '<button id="il-fb-send" type="submit">Send feedback</button>' +
        '<p id="il-fb-msg" role="alert"></p>' +
        "</form></div>";
      document.body.appendChild(wrap);
      var pageEl = wrap.querySelector("#il-fb-page");
      pageEl.value = location.pathname + location.search;
      wrap.querySelector("#il-fb-close").addEventListener("click", close);
      wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
      wrap.querySelector("#il-fb-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var msg = wrap.querySelector("#il-fb-msg");
        var send = wrap.querySelector("#il-fb-send");
        var payload = {
          type: wrap.querySelector("#il-fb-type").value,
          page: pageEl.value,
          message: wrap.querySelector("#il-fb-text").value,
          email: wrap.querySelector("#il-fb-email").value,
          hp: wrap.querySelector("#il-fb-hp").value
        };
        if (!payload.message || payload.message.trim().length < 3) {
          msg.className = "err";
          msg.textContent = "Write a few words first — what happened, or what would you improve?";
          return;
        }
        send.disabled = true;
        msg.className = "";
        msg.textContent = "Sending…";
        fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            return res.json().then(function (data) { return { status: res.status, data: data }; });
          })
          .then(function (r) {
            if ((r.status === 200 || r.status === 201) && r.data && r.data.ok) {
              msg.className = "ok";
              msg.textContent = "Thank you — received. It goes into our findings pipeline and gets worked, not just filed.";
              send.textContent = "Sent";
              setTimeout(close, 2400);
              return;
            }
            msg.className = "err";
            msg.textContent = (r.data && r.data.error) || "Something interrupted the send — try again in a moment.";
            send.disabled = false;
          })
          .catch(function () {
            msg.className = "err";
            msg.textContent = "Network error — your feedback was not sent. Check your connection and try again.";
            send.disabled = false;
          });
      });
      var t = wrap.querySelector("#il-fb-text");
      if (t) t.focus();
    }
    btn.addEventListener("click", open);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
