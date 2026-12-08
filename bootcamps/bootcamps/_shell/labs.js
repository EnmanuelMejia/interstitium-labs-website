/* Interstitium Labs — guided labs engine (workstream C).
   Vanilla JS, zero dependencies, ES5-compatible.
   Renders lab cards from content.json "labs" into the existing #labsBody
   inside #view-labs (static markup lives in templates/bootcamp.html).
   Watches terminal commands via window.ILBTerminal.onCommand and ticks
   checks automatically. Completions persist to localStorage. */
(function () {
  'use strict';

  var SLUG = (window.BOOTCAMP_PAGE && window.BOOTCAMP_PAGE.slug) || '';
  var LS_KEY = 'ilb-bootcamp-' + SLUG + '-labs-v1';

  var state = {
    labs: null,      /* array from content.json */
    loaded: false,
    activeId: null,  /* lab the candidate is currently working */
    done: {},        /* {labId: true} from localStorage */
    ticked: {},      /* {labId: {checkIndex: true}} for the active run */
    listenerOn: false
  };

  /* ---------- utils ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  function loadDone() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveDone() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state.done)); }
    catch (e) { /* storage unavailable — session-only progress */ }
  }

  function labById(id) {
    for (var i = 0; i < state.labs.length; i++) {
      if (state.labs[i].id === id) return state.labs[i];
    }
    return null;
  }
  function doneCount() {
    var n = 0, i;
    for (i = 0; i < state.labs.length; i++) {
      if (state.done[state.labs[i].id]) n++;
    }
    return n;
  }

  /* ---------- view handling ---------- */
  function showLabsView() {
    var sec = $('view-labs');
    if (!sec) return;
    var views = document.querySelectorAll('#main .view');
    for (var i = 0; i < views.length; i++) {
      views[i].classList.toggle('active', views[i] === sec);
    }
  }

  /* ---------- rendering ---------- */
  function counterHtml() {
    return '<p class="labs-counter" style="color:var(--muted);font-size:13px">' +
      'Labs completed <strong style="color:var(--accent)">' + doneCount() +
      '</strong> / ' + state.labs.length + '</p>';
  }

  function hintBarHtml(lab) {
    if (!lab) return '';
    return '<div class="labs-hintbar" role="status" style="margin:0 0 16px">' +
      '<p style="margin:0"><strong>Active lab: ' + esc(lab.title) + '.</strong> ' +
      'Run each step\u2019s commands in the <strong>Terminal</strong> tab \u2014 ' +
      'checks validate automatically.</p></div>';
  }

  function terminalNoticeHtml() {
    return '<div class="labs-notice" role="alert" style="margin:0 0 16px">' +
      '<p style="margin:0"><strong>Interstitium Labs:</strong> the Terminal engine ' +
      'is not loaded, so live checks are unavailable right now. Open the Terminal ' +
      'tab once \u2014 checks will start validating from there.</p></div>';
  }

  function emptyHtml() {
    return '<div class="labs-empty"><p class="eyebrow">INTERSTITIUM LABS \u00B7 GUIDED PRACTICE</p>' +
      '<h3>No guided labs on this path yet</h3>' +
      '<p style="color:var(--muted)">The adaptive drill queue and the Terminal tab are ' +
      'ready when you are \u2014 labs for this bootcamp are still being built.</p></div>';
  }

  function checkRowHtml(lab, ci, check) {
    var ticked = state.ticked[lab.id] && state.ticked[lab.id][ci];
    var done = !!state.done[lab.id];
    var mark = (ticked || done) ? '\u2714' : '\u25CB';
    var cls = (ticked || done) ? 'lab-check is-done' : 'lab-check';
    return '<li class="' + cls + '"><span class="lab-tick" aria-hidden="true">' + mark +
      '</span><span>' + esc(check.hint || 'Run the step\u2019s command in the Terminal tab.') +
      '</span></li>';
  }

  /* ---------- synthetic-presenter lectures: lab pre-briefs ----------
     Lecture manifest at ./lectures/lectures.json (shared per-page via
     window.__ilLecPromise). Labs whose domain_id matches a lecture gain a
     "Watch the domain lecture" toggle that lazily builds the player.
     No manifest / no domain match -> cards render exactly as before. */
  function lecManifest() {
    if (!window.__ilLecPromise) {
      window.__ilLecPromise = fetch('./lectures/lectures.json', { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('lectures ' + r.status); return r.json(); })
        .then(function (d) { return (d && d.lectures && d.lectures.length) ? d : null; })
        .catch(function () { return null; });
    }
    return window.__ilLecPromise;
  }
  function lecForDomain(man, domainId) {
    if (!man || !domainId) return null;
    var list = man.lectures || [], i;
    for (i = 0; i < list.length; i++) {
      if (list[i].domain_id === domainId && list[i].primary) return list[i];
    }
    for (i = 0; i < list.length; i++) {
      if (list[i].domain_id === domainId) return list[i];
    }
    return null;
  }
  function lecDur(sec) {
    sec = Math.round(sec || 0);
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function enhanceLabBriefs(body) {
    lecManifest().then(function (man) {
      if (!man || !body) return;
      (state.labs || []).forEach(function (lab) {
        var lec = lecForDomain(man, lab.domain_id);
        if (!lec || !lec.file) return;
        var card = body.querySelector('[data-lab="' + lab.id + '"]');
        if (!card || card.querySelector('[data-il-brief]')) return;
        var row = card.querySelector('.action-row');
        if (!row) return;
        var brief = document.createElement('div');
        brief.setAttribute('data-il-brief', '');
        brief.style.margin = '14px 0 0';
        brief.innerHTML = '<button class="btn small" data-il-brief-btn ' +
          'title="Watch the narrated lecture for this lab\u2019s domain before you start">' +
          '\uD83C\uDFAC Watch the domain lecture</button>' +
          '<span class="small" style="color:var(--muted);margin-left:10px">' +
          esc(lec.title || '') +
          (lec.duration_sec ? ' \u00B7 ' + lecDur(lec.duration_sec) : '') + '</span>' +
          '<div data-il-brief-slot style="margin-top:12px"></div>';
        card.insertBefore(brief, row);
        var btn = brief.querySelector('[data-il-brief-btn]');
        var slot = brief.querySelector('[data-il-brief-slot]');
        var built = false;
        btn.addEventListener('click', function () {
          if (!built) {
            built = true;
            slot.innerHTML = '<video controls playsinline preload="metadata" ' +
              'style="width:100%;border-radius:8px;background:#000;aspect-ratio:16/9"' +
              (lec.poster ? ' poster="./lectures/' + esc(lec.poster) + '"' : '') +
              ' src="./lectures/' + esc(lec.file) + '"></video>';
            var v = slot.querySelector('video');
            v.addEventListener('error', function () { brief.style.display = 'none'; }, true);
            if (v.play) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
            btn.textContent = '\uD83C\uDFAC Hide the domain lecture';
          } else {
            var open = slot.style.display !== 'none';
            slot.style.display = open ? 'none' : '';
            var vv = slot.querySelector('video');
            if (vv && open) vv.pause();
            btn.textContent = open ? '\uD83C\uDFAC Watch the domain lecture'
                                   : '\uD83C\uDFAC Hide the domain lecture';
          }
        });
      });
    });
  }

  function cardHtml(lab) {
    var i, steps = '', checks = '';
    var isActive = state.activeId === lab.id;
    var isDone = !!state.done[lab.id];
    for (i = 0; i < lab.steps.length; i++) {
      steps += '<li>' + esc(lab.steps[i]) + '</li>';
    }
    for (i = 0; i < lab.checks.length; i++) {
      checks += checkRowHtml(lab, i, lab.checks[i]);
    }
    var btn = isDone
      ? '<span class="btn small" aria-label="Lab completed" style="opacity:.7">\u2714 Completed</span>'
      : '<button class="btn small primary" data-lab-start="' + esc(lab.id) + '">' +
        (isActive ? 'Restart lab' : 'Start lab') + ' \u2192</button>';
    return '<article class="panel lab-card' + (isActive ? ' is-active' : '') +
      (isDone ? ' is-done' : '') + '" data-lab="' + esc(lab.id) + '">' +
      '<div class="section-head" style="margin-bottom:12px"><div>' +
      '<p class="eyebrow">GUIDED LAB</p><h3 style="margin:0">' + esc(lab.title) + '</h3></div></div>' +
      '<p style="color:var(--muted)">' + esc(lab.objective) + '</p>' +
      (lab.narrative ? '<div class="lab-narrative" style="border-left:3px solid var(--accent);' +
        'padding:10px 14px;margin:12px 0;background:rgba(255,255,255,.03);border-radius:0 8px 8px 0">' +
        '<p class="eyebrow" style="margin:0 0 6px">\u26a1 DYNAMIC SCENARIO</p>' +
        '<p style="margin:0">' + esc(lab.narrative) + '</p></div>' : '') +
      '<ol class="lab-steps">' + steps + '</ol>' +
      '<p class="eyebrow" style="margin-top:14px">CHECKS</p>' +
      '<ul class="lab-checks">' + checks + '</ul>' +
      '<div class="action-row" style="margin-top:14px">' + btn +
      (isActive && window.AIDynamic ?
        ' <button class="btn small" data-lab-hint="' + esc(lab.id) + '" ' +
        'title="Get an AI hint for where you are stuck">💡 Hint</button>' : '') +
      (window.AIClient && window.AIClient.agent ?
        ' <button class="btn small" data-lab-ask="' + esc(lab.id) + '" ' +
        'title="Ask the lab agent about this lab">🤖 Ask the lab agent</button>' : '') +
      '</div>' +
      '<div class="lab-hint" aria-live="polite" style="margin-top:10px"></div>' +
      '<div class="lab-result" aria-live="polite"></div>' +
      '</article>';
  }

  function completePanelHtml(lab) {
    return '<div class="lab-complete" role="status">' +
      '<p class="eyebrow">INTERSTITIUM LABS \u00B7 LAB COMPLETE</p>' +
      '<h3>\u2714 ' + esc(lab.title) + ' \u2014 cleared</h3>' +
      '<p>' + esc(lab.success_message) + '</p></div>';
  }

  function paint() {
    var body = $('labsBody');
    if (!body || !state.labs) return;
    var html = '';
    var activeLab = state.activeId ? labById(state.activeId) : null;
    html += counterHtml();
    if (!window.ILBTerminal || typeof window.ILBTerminal.onCommand !== 'function') {
      html += terminalNoticeHtml();
    }
    if (!state.labs.length) {
      html += emptyHtml();
    } else {
      html += hintBarHtml(activeLab);
      html += '<div class="lab-grid" id="labsGrid">';
      for (var i = 0; i < state.labs.length; i++) {
        html += cardHtml(state.labs[i]);
      }
      html += '</div>';
    }
    body.innerHTML = html;
    bindCards(body);
    /* re-show completion panels for already-finished labs */
    for (var j = 0; j < state.labs.length; j++) {
      if (state.done[state.labs[j].id]) {
        var card = body.querySelector('[data-lab="' + state.labs[j].id + '"] .lab-result');
        if (card) card.innerHTML = completePanelHtml(state.labs[j]);
      }
    }
    enhanceLabBriefs(body);
  }

  function bindCards(body) {
    var btns = body.querySelectorAll('[data-lab-start]');
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener('click', function () {
          startLab(b.getAttribute('data-lab-start'));
        });
      })(btns[i]);
    }
    /* AI dynamic hints: progressive levels, tracked per lab per session. */
    var hints = body.querySelectorAll('[data-lab-hint]');
    for (var j = 0; j < hints.length; j++) {
      (function (b) {
        b.addEventListener('click', function () {
          requestHint(b.getAttribute('data-lab-hint'), b);
        });
      })(hints[j]);
    }
    /* Lab agent (2026-10-12, full-spectrum audit A-4): free-form help from
       the 'lab' agent — same AIClient pattern as the shell's tutor hooks. */
    var asks = body.querySelectorAll('[data-lab-ask]');
    for (var k = 0; k < asks.length; k++) {
      (function (b) {
        b.addEventListener('click', function () {
          requestLabAgent(b.getAttribute('data-lab-ask'), b);
        });
      })(asks[k]);
    }
  }

  function requestLabAgent(labId, btn) {
    var lab = labById(labId);
    if (!lab) return;
    /* The labs view can re-paint while the agent call is in flight (dynamic
       lab swap), detaching the slot/button captured at click time — the
       answer then renders into a detached node and is never seen, and the
       button just reverts (Round 2 item 3, 2026-10-14). Deliver to the
       LIVE card for this lab id, re-queried when the call settles, and
       never fail silently. */
    function liveCard() {
      var cards = document.querySelectorAll('#labsBody [data-lab]');
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute('data-lab') === labId) return cards[i];
      }
      return null;
    }
    function deliver(html) {
      var card = liveCard();
      var slot = card ? card.querySelector('.lab-hint') : null;
      if (slot) { slot.innerHTML = html; return; }
      var note = document.createElement('div');
      note.className = 'lab-hint';
      note.innerHTML = html;
      var body = document.getElementById('labsBody');
      if (body) body.insertBefore(note, body.firstChild);
    }
    function restoreBtn(label) {
      var card = liveCard();
      var b = (card && card.querySelector('[data-lab-ask]')) || btn;
      if (b) { b.disabled = false; b.textContent = label; }
    }
    if (!window.AIClient || !window.AIClient.agent) {
      deliver('<p style="margin:0">The lab agent is not available in this build.</p>');
      return;
    }
    btn.disabled = true;
    var oldLabel = btn.textContent;
    btn.textContent = 'Asking…';
    var steps = (lab.steps || []).map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n');
    var lastCmd = (hintState[labId] && hintState[labId].lastCommand) || '';
    var input = 'I am working through the guided lab "' + lab.title + '". Objective: ' +
      lab.objective + '\nSteps:\n' + steps +
      (lastCmd ? '\nMy last command was: ' + lastCmd : '') +
      '\nExplain what this lab is teaching, walk me through the approach step by step, ' +
      'and flag the mistakes learners most often make here. Coach me — do not just hand me final answers.';
    window.AIClient.agent('lab', input, { surface: 'cbt-lab', labId: lab.id, labTitle: lab.title }, { maxSteps: 3, timeoutMs: 120000 })
      .then(function (res) {
        restoreBtn(oldLabel);
        deliver('<div class="hint-box" style="border-left:3px solid var(--accent);' +
          'padding:10px 14px;background:rgba(255,255,255,.03);border-radius:0 8px 8px 0">' +
          '<p class="eyebrow" style="margin:0 0 6px">🤖 LAB AGENT</p>' +
          '<p style="margin:0;white-space:pre-wrap">' + esc(res.answer || 'No answer returned.') + '</p></div>');
      })
      .catch(function (err) {
        restoreBtn(oldLabel);
        deliver('<p style="margin:0">The lab agent is unavailable right now (' +
          esc((err && err.message) || 'error') + ').</p>');
      });
  }

  /* Per-session hint level tracking: {labId: {level, attempts, lastCommand}} */
  var hintState = {};

  function requestHint(labId, btn) {
    if (!window.AIDynamic) return;
    var lab = labById(labId);
    if (!lab) return;
    var hs = hintState[labId] || (hintState[labId] = { level: 0, attempts: 0 });
    hs.attempts++;
    btn.disabled = true;
    btn.textContent = 'Thinking…';
    var card = btn.closest('[data-lab]');
    var slot = card ? card.querySelector('.lab-hint') : null;
    /* Find the first unticked check to anchor the hint. */
    var stuckCheck = null, firstUnticked = -1;
    var ticked = state.ticked[labId] || {};
    for (var i = 0; i < lab.checks.length; i++) {
      if (!ticked[i]) { firstUnticked = i; stuckCheck = lab.checks[i]; break; }
    }
    window.AIDynamic.adaptiveHint({
      domain: guessDomain(lab),
      level: Math.min(hs.level, 3),
      objective: lab.objective,
      staticHint: stuckCheck ? stuckCheck.hint : lab.objective,
      lastCommand: hs.lastCommand || '',
      attempts: hs.attempts
    }).then(function (res) {
      btn.disabled = false;
      btn.textContent = hs.level >= 3 ? '💡 Hint (max)' : '💡 Hint again';
      if (slot) {
        var lvlName = window.AIDynamic.HINT_LEVELS[res.level] || '';
        slot.innerHTML = '<div class="hint-box" style="border-left:3px solid var(--accent);' +
          'padding:10px 14px;background:rgba(255,255,255,.03);border-radius:0 8px 8px 0">' +
          '<p class="eyebrow" style="margin:0 0 6px">AI HINT · ' + esc(lvlName.toUpperCase()) + '</p>' +
          '<p style="margin:0">' + esc(res.text) + '</p></div>';
      }
      if (hs.level < 3) hs.level++;
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = '💡 Hint';
    });
  }

  /* Track the student's last command so hints are contextual. */
  function noteCommand(cmd) {
    if (state.activeId && hintState[state.activeId]) {
      hintState[state.activeId].lastCommand = String(cmd || '').slice(0, 200);
    }
  }

  function guessDomain(lab) {
    var t = String((lab.title || '') + ' ' + (lab.objective || '')).toLowerCase();
    if (/active directory|\bad\b|ou=|gpo/i.test(t)) return 'active-directory';
    if (/network|vpn|firewall|dns|dhcp/i.test(t)) return 'networking';
    if (/linux|bash|systemd/i.test(t)) return 'linux';
    if (/azure|aws|cloud/i.test(t)) return 'cloud';
    if (/secur|threat|edr|zero trust/i.test(t)) return 'security';
    return 'general';
  }

  /* ---------- lab lifecycle ---------- */
  function startLab(id) {
    var lab = labById(id);
    if (!lab) return;
    /* AI dynamic engine: generate a unique variant of this lab.
       Renders the static lab immediately, upgrades when the variant arrives. */
    if (window.AIDynamic && !lab._dynResolved) {
      (function (staticLab) {
        window.AIDynamic.dynamicLab(staticLab, guessDomain(staticLab)).then(function (dyn) {
          if (dyn && dyn.dynamic && state.activeId === staticLab.id) {
            /* Swap the lab data in place, keep the same id for progress. */
            staticLab.steps = dyn.steps;
            staticLab.checks = dyn.checks;
            staticLab.narrative = dyn.narrative || '';
            staticLab._dynResolved = true;
            paint();
          }
        }).catch(function () {});
      })(lab);
    }
    state.activeId = id;
    state.ticked[id] = {};
    if (state.done[id]) {
      /* allow re-running a completed lab: clear the flag for this attempt */
      delete state.done[id];
      saveDone();
    }
    ensureListener();
    paint();
  }

  function ensureListener() {
    if (state.listenerOn) return;
    if (!window.ILBTerminal || typeof window.ILBTerminal.onCommand !== 'function') {
      return; /* notice already shown by paint() */
    }
    try {
      window.ILBTerminal.onCommand(handleCommand);
      state.listenerOn = true;
    } catch (e) { /* terminal present but hook failed; notice stays visible */ }
  }

  function handleCommand(cmd, output) {
    if (!state.activeId) return;
    noteCommand(cmd);
    var lab = labById(state.activeId);
    if (!lab || state.done[lab.id]) return;
    var out = String(output == null ? '' : output);
    var changed = false, i, check, rx, ok;
    if (!state.ticked[lab.id]) state.ticked[lab.id] = {};
    for (i = 0; i < lab.checks.length; i++) {
      if (state.ticked[lab.id][i]) continue;
      check = lab.checks[i];
      try { rx = new RegExp(check.command_pattern); }
      catch (e) { continue; }
      ok = rx.test(String(cmd)) && out.indexOf(String(check.expect_contains)) >= 0;
      if (ok) {
        state.ticked[lab.id][i] = true;
        changed = true;
      }
    }
    if (changed) {
      var all = true;
      for (i = 0; i < lab.checks.length; i++) {
        if (!state.ticked[lab.id][i]) { all = false; break; }
      }
      if (all) completeLab(lab);
      else paint();
    }
  }

  function completeLab(lab) {
    state.done[lab.id] = true;
    saveDone();
    state.activeId = null;
    paint();
    var body = $('labsBody');
    if (body) {
      var slot = body.querySelector('[data-lab="' + lab.id + '"] .lab-result');
      if (slot) slot.innerHTML = completePanelHtml(lab);
      if (slot && slot.scrollIntoView) {
        try { slot.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      }
    }
  }

  /* Paywall + load-error states (C-0 fix, 2026-10-21): a gated deck's
     content.json answers 402 to anonymous fetches \u2014 that is a paywall,
     not missing content (mirrors shell-core.js renderPaywall). Any other
     fetch failure is an honest load error with a retry. The branded
     "still being built" empty state is reserved for a genuinely empty
     list after a successful fetch. */
  function paywallHtml() {
    return '<div class="labs-empty"><p class="eyebrow">INTERSTITIUM LABS \u00B7 PAID LIBRARY</p>' +
      '<h3>This bootcamp is part of the paid Interstitium Labs library</h3>' +
      '<p style="color:var(--muted)">It unlocks with Lifetime All-Access \u2014 $999 one-time for all ' +
      '31 flagship courses and the full bootcamp library.</p>' +
      '<p style="margin-top:14px"><a class="btn primary" href="https://interstitiumlabs.dev/enroll/">Enroll \u2014 get Lifetime All-Access</a> ' +
      '<a class="btn secondary" href="https://interstitiumlabs.dev/account/">Sign in</a></p>' +
      '<p style="color:var(--muted)">Already purchased? Sign in with your checkout account to open ' +
      'your library \u2014 no need to buy again.</p></div>';
  }
  function loadErrorHtml() {
    return '<div class="labs-empty"><p class="eyebrow">INTERSTITIUM LABS \u00B7 CONNECTION PROBLEM</p>' +
      '<h3>We couldn\u2019t load this tab just now</h3>' +
      '<p style="color:var(--muted)">This bootcamp\u2019s content could not be fetched \u2014 ' +
      'a loading problem, not missing content. Check your connection and try again.</p>' +
      '<p style="margin-top:14px"><button type="button" class="btn primary" data-ilb-retry>Retry</button></p></div>';
  }
  function paintLoadError(body) {
    if (!body) return;
    body.innerHTML = loadErrorHtml();
    var btn = body.querySelector('[data-ilb-retry]');
    if (btn) btn.addEventListener('click', function () {
      state.loadError = false;
      state.loaded = false;
      render();
    });
  }

  /* ---------- load & events ---------- */
  function render() {
    showLabsView();
    state.done = loadDone();
    var body = $('labsBody');
    if (state.paywall) { if (body) body.innerHTML = paywallHtml(); return; }
    if (state.loadError) { paintLoadError(body); return; }
    if (state.loaded) { paint(); return; }
    if (body) {
      body.innerHTML = '<p style="color:var(--muted)">Loading guided labs\u2026</p>';
    }
    fetch('./content.json', { cache: 'no-store' })
      .then(function (r) {
        if (r.status === 402) {
          var paywallErr = new Error('payment_required');
          paywallErr.paywall = true;
          throw paywallErr;
        }
        if (!r.ok) throw new Error('content.json ' + r.status);
        return r.json();
      })
      .then(function (data) {
        state.labs = (data && data.labs) || [];
        state.loaded = true;
        ensureListener();
        paint();
      })
      .catch(function (err) {
        state.labs = [];
        state.loaded = true;
        if (err && err.paywall) {
          state.paywall = true;
          if (body) body.innerHTML = paywallHtml();
        } else {
          state.loadError = true;
          paintLoadError(body);
        }
      });
  }

  document.addEventListener('ilb:view', function (e) {
    if (e && e.detail === 'labs') render();
  });

  window.LabsView = { render: render, startLab: startLab };
})();
