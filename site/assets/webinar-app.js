(function () {
  'use strict';
  /* Evergreen webinar funnel (conversion plays, 2026-11-08; research §3).
     One script, two modes, chosen by which root element the page carries:
       #webinar-reg   — /webinar/         registration + JIT slot + calendar
       #webinar-watch — /webinar/watch/   lead-keyed access, timeline, pitch
     JIT rule: the next quarter-hour slot (:00/:15/:30/:45) that is at
     least ~12 minutes out, computed from the VISITOR's clock. The slot
     is stored server-side on the lead record at capture; the watch
     window (doors -10m, live 60m, replay 72h) is enforced server-side
     by /api/webinar/access + /webinar/media — this script only renders
     the state the server reports. */

  /* ---- Session playlist — STAGED EMPTY (2026-11-08) ------------------
     The media census found ~20 min of on-topic narrated long-form,
     short of a coherent 35–45 min session, so no playlist is wired
     rather than a padded fake. Full script + segment map + the exact
     missing-asset spec: ~/workspace/social/viral-engine-20261106/
     WEBINAR-SCRIPT-STAGED.md. Staging the session = filling this array
     ({file, title, mins, note, pitchAfter?}) AND WEBINAR_MEDIA_FILES
     in _worker.js with the same basenames, in the same change. */
  var WEBINAR_PLAYLIST = [];

  var CHECKOUT_249 = '/enroll/checkout.html?course=il-13-software-engineering-interview-prep&utm_source=webinar&utm_medium=evergreen&utm_campaign=jit-webinar';
  var ENROLL_TIERS = '/enroll/?utm_source=webinar&utm_medium=evergreen&utm_campaign=jit-webinar';
  var LS_KEY = 'il.webinar.v1';

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmtSlot(d) {
    try { return d.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
    catch (e) { return d.toISOString(); }
  }
  function nextJitSlot(nowMs) {
    var STEP = 15 * 60000, MIN_LEAD = 12 * 60000;
    var t = Math.ceil((nowMs + MIN_LEAD) / STEP) * STEP;
    return new Date(t);
  }
  function saveLocal(obj) { try { localStorage.setItem(LS_KEY, JSON.stringify(obj)); } catch (e) {} }
  function loadLocal() { try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { return null; } }

  function icsBlob(slotDate, watchUrl) {
    function p(n) { return (n < 10 ? '0' : '') + n; }
    function utc(d) {
      return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + 'T' +
        p(d.getUTCHours()) + p(d.getUTCMinutes()) + '00Z';
    }
    var end = new Date(slotDate.getTime() + 45 * 60000);
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Interstitium Labs//Webinar//EN',
      'BEGIN:VEVENT',
      'UID:webinar-' + slotDate.getTime() + '@interstitiumlabs.dev',
      'DTSTAMP:' + utc(new Date()),
      'DTSTART:' + utc(slotDate),
      'DTEND:' + utc(end),
      'SUMMARY:Interstitium Labs webinar — Resume to Interview: one complete win',
      'DESCRIPTION:Your evergreen session. Watch here: ' + watchUrl + ' Replay stays open 72 hours from the session start.',
      'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:Webinar starts in 10 minutes', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    return new Blob([ics], { type: 'text/calendar' });
  }
  function wireCalendar(btn, slotDate, watchUrl) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      var url = URL.createObjectURL(icsBlob(slotDate, watchUrl));
      var a = document.createElement('a');
      a.href = url; a.download = 'interstitium-webinar.ics';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
    });
  }

  /* ============================ REGISTRATION ============================ */
  var reg = document.getElementById('webinar-reg');
  if (reg) {
    var slotEl = document.getElementById('webinar-slot');
    var form = document.getElementById('webinar-form');
    var doneEl = document.getElementById('webinar-done');
    var msgEl = document.getElementById('webinar-msg');
    var btn = document.getElementById('webinar-btn');
    var slot = nextJitSlot(Date.now());
    function paintSlot() { if (slotEl) slotEl.textContent = fmtSlot(slot); }
    paintSlot();
    var slotTimer = setInterval(function () {
      if (form && !form.hidden) { slot = nextJitSlot(Date.now()); paintSlot(); }
    }, 30000);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      function fail(t) { msgEl.textContent = t; msgEl.hidden = false; btn.disabled = false; }
      msgEl.hidden = true;
      var name = (document.getElementById('webinar-name').value || '').trim();
      var email = (document.getElementById('webinar-email').value || '').trim();
      var consent = document.getElementById('webinar-consent').checked;
      var hp = document.getElementById('webinar-hp');
      if (name.length < 2) { fail('Add your name — the session confirmation is addressed to you.'); return; }
      if (!email || email.indexOf('@') === -1) { fail('That email doesn\u2019t look right — check it and try again.'); return; }
      if (!consent) { fail('Tick the box so we can email your session link and replay reminders.'); return; }
      btn.disabled = true;
      slot = nextJitSlot(Date.now());
      var payload = {
        name: name, email: email, source: 'webinar', consent: true,
        goal_track: 'job-seeker', interest_tag: 'other',
        webinar_slot: slot.toISOString(),
        honeypot: hp ? hp.value : '', referrer: location.href
      };
      try {
        var qs = new URLSearchParams(location.search);
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) {
          var v = qs.get(k); if (v) payload[k] = v;
        });
        if (!payload.utm_source && qs.get('kw') === 'INTERVIEW') {
          payload.utm_source = 'dm'; payload.utm_medium = 'keyword'; payload.utm_campaign = 'interview';
        }
      } catch (e) {}
      fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().catch(function () { return null; }).then(function (d) {
          if ((res.status === 201 || res.status === 200) && d && d.webinar_token) {
            clearInterval(slotTimer);
            var watchUrl = '/webinar/watch/?k=' + encodeURIComponent(d.webinar_token);
            saveLocal({ token: d.webinar_token, slot: d.webinar_slot || slot.toISOString(), email: email });
            form.hidden = true;
            if (doneEl) {
              doneEl.hidden = false;
              var ds = document.getElementById('webinar-done-slot');
              if (ds) ds.textContent = fmtSlot(new Date(d.webinar_slot || slot.toISOString()));
              var wl = document.getElementById('webinar-watch-link');
              if (wl) wl.href = watchUrl;
              wireCalendar(document.getElementById('webinar-ics'), new Date(d.webinar_slot || slot.toISOString()),
                'https://interstitiumlabs.dev' + watchUrl);
            }
            return;
          }
          if (res.status === 429) { fail('Too many sends right now — wait a minute and try again.'); return; }
          fail('Something interrupted the registration — try again in a moment.');
        });
      }).catch(function () { fail('Something interrupted the registration — check your connection and try again.'); });
    });
  }

  /* ================================ WATCH ================================ */
  var watch = document.getElementById('webinar-watch');
  if (watch) {
    var stateEl = document.getElementById('webinar-state');
    var token = null;
    try { token = new URLSearchParams(location.search).get('k'); } catch (e) {}
    if (!token) { var saved = loadLocal(); if (saved && saved.token) token = saved.token; }

    function panel(html) { stateEl.innerHTML = html; }
    function pitchHtml() {
      return '<div class="wb-pitch">' +
        '<p class="wb-kicker">The offer — in the order the session teaches it</p>' +
        '<h3>Go from one win to the whole system</h3>' +
        '<p>The session teaches one complete resume-to-interview win. The full course system behind it: ' +
        '<strong>any single course $249</strong> one time · the <strong>$549 track bundle</strong> as the stack · ' +
        '<strong>$999 Lifetime All-Access</strong> (all 37 courses + 685 programs) with instalments at checkout. Lifetime access, no subscription.</p>' +
        '<p class="wb-cta-row"><a class="wb-btn wb-btn--gold" href="' + CHECKOUT_249 + '">Start with the interview-prep course — $249</a>' +
        '<a class="wb-btn" href="' + ENROLL_TIERS + '">See the $549 stack + $999 all-access</a></p></div>';
    }

    if (!token) {
      panel('<h2>Registration not found</h2><p>This watch page opens with the link from your registration. ' +
        'Register once and your personal session slot + replay window are set.</p>' +
        '<p class="wb-cta-row"><a class="wb-btn wb-btn--gold" href="/webinar/">Register for the next session</a></p>');
      return;
    }

    var beaconSent = false;
    function beacon() {
      if (beaconSent) return; beaconSent = true;
      fetch('/api/webinar/attend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ k: token })
      }).catch(function () {});
    }

    function renderSession(w) {
      if (!WEBINAR_PLAYLIST.length) {
        /* Staged state — honest: the machinery is live, the session
           asset is not yet produced (see WEBINAR-SCRIPT-STAGED.md). */
        panel('<p class="wb-kicker">Your session — ' + esc(fmtSlot(new Date(w.slot))) + '</p>' +
          '<h2>Your seat is saved. The session cut is being finalized.</h2>' +
          '<p>Your registration, slot, and 72-hour replay window are live on your record right now. ' +
          'The final session assembly is in production with Noah AI and Genesis AI; the moment it is staged, ' +
          'this page plays it and your replay window runs from your slot.</p>' +
          '<p>Do not wait idle: the 3-minute diagnostic is the session\u2019s first exercise — take it now and ' +
          'the webinar picks up from your own gap map.</p>' +
          '<p class="wb-cta-row"><a class="wb-btn wb-btn--gold" href="/start/">Take the 3-minute diagnostic</a>' +
          '<a class="wb-btn" href="' + ENROLL_TIERS + '">Browse the catalog — 685 programs · 37 courses</a></p>');
        return;
      }
      var total = WEBINAR_PLAYLIST.reduce(function (a, s) { return a + (s.mins || 0); }, 0);
      var tl = WEBINAR_PLAYLIST.map(function (s, i) {
        return '<li><button type="button" class="wb-seg" data-seg="' + i + '"><span>' + esc(s.title) + '</span>' +
          '<span class="wb-seg-mins">' + esc(String(s.mins)) + ' min</span></button></li>';
      }).join('');
      panel('<p class="wb-kicker">' + (w.state === 'replay' ? 'Replay — open until ' + esc(fmtSlot(new Date(w.replay_expires_at))) : 'Live session') + '</p>' +
        '<h2>Resume to Interview: one complete win</h2>' +
        '<video id="wb-video" controls playsinline preload="metadata" style="width:100%;border-radius:12px;background:#000"></video>' +
        '<p id="wb-now" class="wb-now"></p>' +
        '<ol class="wb-timeline">' + tl + '</ol>' +
        '<div id="wb-pitch-slot"></div>' + pitchHtml());
      var video = document.getElementById('wb-video');
      var nowEl = document.getElementById('wb-now');
      var cur = -1;
      function playSeg(i) {
        if (i < 0 || i >= WEBINAR_PLAYLIST.length) return;
        cur = i;
        var s = WEBINAR_PLAYLIST[i];
        video.src = '/webinar/media/' + encodeURIComponent(s.file) + '?k=' + encodeURIComponent(token);
        nowEl.textContent = 'Segment ' + (i + 1) + ' of ' + WEBINAR_PLAYLIST.length + ' — ' + s.title + (s.note ? ' · ' + s.note : '');
        var ps = document.getElementById('wb-pitch-slot');
        if (ps) ps.innerHTML = s.pitchAfter ? pitchHtml() : '';
        var p = video.play(); if (p && p.catch) p.catch(function () {});
      }
      video.addEventListener('play', beacon);
      video.addEventListener('ended', function () { if (cur + 1 < WEBINAR_PLAYLIST.length) playSeg(cur + 1); });
      stateEl.querySelectorAll('.wb-seg').forEach(function (b) {
        b.addEventListener('click', function () { playSeg(+b.getAttribute('data-seg')); });
      });
      playSeg(0);
    }

    fetch('/api/webinar/access?k=' + encodeURIComponent(token), { headers: { 'Accept': 'application/json' } })
      .then(function (res) { return res.json(); })
      .then(function (w) {
        if (!w || w.state === 'not_registered') {
          panel('<h2>Registration not found</h2><p>That link does not match a webinar registration. ' +
            'Register once and your personal session slot + replay window are set.</p>' +
            '<p class="wb-cta-row"><a class="wb-btn wb-btn--gold" href="/webinar/">Register for the next session</a></p>');
          return;
        }
        if (w.state === 'expired') {
          panel('<p class="wb-kicker">Replay closed</p><h2>Your 72-hour replay window has ended</h2>' +
            '<p>The replay for your ' + esc(fmtSlot(new Date(w.slot))) + ' session closed on ' +
            esc(fmtSlot(new Date(w.replay_expires_at))) + '. The teaching does not have to wait for the next session: ' +
            'the diagnostic below is the same first exercise the webinar opens with, scored by Noah AI and gap-mapped by Genesis AI.</p>' +
            '<p class="wb-cta-row"><a class="wb-btn wb-btn--gold" href="/start/">Take the 3-minute diagnostic</a>' +
            '<a class="wb-btn" href="' + ENROLL_TIERS + '">See courses — $249 · $549 · $999</a></p>' +
            '<p>Want the next session instead? <a href="/webinar/">Register again</a> — a fresh slot is set at registration.</p>');
          return;
        }
        if (w.state === 'upcoming' || w.state === 'doors') {
          var slotDate = new Date(w.slot);
          panel('<p class="wb-kicker">You are registered</p><h2>Your session starts ' + esc(fmtSlot(slotDate)) + '</h2>' +
            '<p id="wb-count" class="wb-count"></p>' +
            '<p>Doors open 10 minutes early. Your replay stays open for 72 hours after the session starts — ' +
            'if you miss it live, the replay link in your email is this same page.</p>' +
            '<p class="wb-cta-row"><button type="button" class="wb-btn wb-btn--gold" id="wb-ics2">Add to calendar</button>' +
            '<a class="wb-btn" href="/start/">Do the first exercise now — the 3-minute diagnostic</a></p>');
          wireCalendar(document.getElementById('wb-ics2'), slotDate, 'https://interstitiumlabs.dev/webinar/watch/?k=' + encodeURIComponent(token));
          var cd = document.getElementById('wb-count');
          function tick() {
            var ms = slotDate.getTime() - Date.now();
            if (ms <= 0) { cd.textContent = 'Doors are opening — refresh this page.'; return; }
            var m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
            cd.textContent = 'Starts in ' + m + 'm ' + (s < 10 ? '0' : '') + s + 's';
            setTimeout(tick, 1000);
          }
          tick();
          return;
        }
        renderSession(w); /* live | replay */
      })
      .catch(function () {
        panel('<h2>Something interrupted the check</h2><p>Reload this page in a moment — your registration and replay window are stored, not lost.</p>');
      });
  }
})();
