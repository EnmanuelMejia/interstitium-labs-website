/* =====================================================================
 * Interstitium Labs — Noah AI Voice + Model Selector (2026-10-09)
 *
 * Adds to the existing Noah AI widget (noah-ai.js):
 *  1. VOICE INPUT — microphone button using Web Speech API (SpeechRecognition).
 *     Falls back gracefully where unsupported.
 *  2. VOICE OUTPUT — speaker toggle using speechSynthesis. Noah's replies
 *     are read aloud when enabled.
 *  3. HANDS-FREE MODE — 📞 toggle: talk → auto-send on pause → reply spoken
 *     aloud → mic re-opens automatically. Full voice conversation, no typing,
 *     no send button. Tap again to stop.
 *  4. MODEL SELECTOR — dropdown populated from GET /api/noah/models.
 *     Lets the user pick the Workers AI open-source model. The selection is
 *     injected into the live /api/ai/chat path (honored via AI_MODEL_META).
 *
 * (2026-10-11 audit: the old Tutor/General MODE TOGGLE was removed — its
 * `mode` param is honored by no backend path, so it never affected answers.)
 *
 * This file loads after noah-ai.js and patches the widget at build time.
 * It does NOT modify noah-ai.js itself.
 * ===================================================================== */
(function (g) {
  'use strict';

  var VOICE_CSS = [
    '#noah-voice-btn{background:rgba(34,211,238,.08);border:1px solid rgba(34,211,238,.3);border-radius:12px;',
    'color:#a5e8fc;cursor:pointer;font-size:18px;padding:0 12px;min-height:48px;min-width:48px;display:inline-flex;align-items:center;justify-content:center;}',
    '#noah-voice-btn:hover{background:rgba(34,211,238,.18);}',
    '#noah-voice-btn.listening{background:rgba(239,68,68,.2);border-color:rgba(239,68,68,.6);color:#fca5a5;',
    'animation:noah-pulse 1.2s ease-in-out infinite;}',
    '@keyframes noah-pulse{0%,100%{opacity:1;}50%{opacity:.55;}}',
    '#noah-voice-btn:disabled{opacity:.4;cursor:default;}',
    '#noah-panel .noah-speak-btn{background:none;border:none;color:#7d8ea3;font-size:18px;cursor:pointer;padding:0;width:48px;height:48px;min-width:48px;line-height:1;display:inline-flex;align-items:center;justify-content:center;}',
    '#noah-panel .noah-speak-btn:hover{color:#f2e8c9;}',
    '#noah-panel .noah-speak-btn.on{color:#34d399;}',
    '#noah-panel .noah-model-row{display:flex;gap:8px;padding:8px 14px;border-bottom:1px solid rgba(255,255,255,.06);',
    'background:rgba(0,0,0,.25);align-items:center;}',
    '#noah-panel .noah-model-select{flex:1;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);',
    'border-radius:8px;color:#dbe4ee;font-size:11.5px;padding:5px 8px;max-width:170px;}',
    '#noah-panel .noah-model-select option{background:#0d141d;color:#dbe4ee;}',
    '#noah-panel .noah-voice-note{margin:8px 14px;padding:8px 10px;border:1px solid rgba(52,211,153,.35);border-radius:8px;background:rgba(6,32,24,.55);color:#b7e4cf;font-size:11.5px;line-height:1.45;}',
    '#noah-panel .noah-hf-btn{background:none;border:none;color:#7d8ea3;font-size:18px;cursor:pointer;padding:0;width:48px;height:48px;min-width:48px;line-height:1;display:inline-flex;align-items:center;justify-content:center;}',
    '#noah-panel .noah-hf-btn:hover{color:#f2e8c9;}',
    '#noah-panel .noah-hf-btn.on{color:#00e5ff;animation:noah-pulse 1.6s ease-in-out infinite;}',
    '#noah-panel .noah-hf-btn:disabled{opacity:.35;cursor:default;}',
    '#noah-panel .noah-ab-btn{background:none;border:none;color:#7d8ea3;font-size:18px;cursor:pointer;padding:0;width:48px;height:48px;min-width:48px;line-height:1;display:inline-flex;align-items:center;justify-content:center;}',
    '#noah-panel .noah-ab-btn:hover{color:#f2e8c9;}',
    '#noah-panel .noah-ab-btn.on{color:#00e5ff;}',
    '#noah-panel .noah-ab-btn.live{color:#f87171;animation:noah-pulse 1.2s ease-in-out infinite;}',
    '#noah-panel .noah-ab-btn:disabled{opacity:.35;cursor:default;}'
  ].join('\n');

  var state = {
    voiceOut: false,
    listening: false,
    handsFree: false,
    manualStop: false,
    recognition: null,
    model: null,
    models: [],
  };

  /* ---------- Speech synthesis (TTS output) ---------- */

  function cleanForSpeech(text) {
    return String(text || '')
      .replace(/```[\s\S]*?```/g, ' code block ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\n{2,}/g, '. ');
  }

  function speak(text) {
    if (!state.voiceOut || !('speechSynthesis' in g)) return;
    try {
      g.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(cleanForSpeech(text).slice(0, 2000));
      u.rate = 1.0;
      u.pitch = 1.0;
      g.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* Speak with an end callback (for hands-free chaining). Never throws;
     the callback always fires exactly once. */
  function speakUtterance(text, onend) {
    var done = false;
    function fin() { if (!done) { done = true; if (onend) { try { onend(); } catch (e) {} } } }
    if (!('speechSynthesis' in g)) { fin(); return; }
    try {
      g.speechSynthesis.cancel();
      var clean = cleanForSpeech(text).slice(0, 2000);
      if (!clean.trim()) { fin(); return; }
      var u = new SpeechSynthesisUtterance(clean);
      u.rate = 1.0;
      u.pitch = 1.0;
      u.onend = fin;
      u.onerror = fin;
      // Safety net: some platforms drop onend for long utterances
      setTimeout(fin, Math.min(120000, 5000 + clean.length * 120));
      g.speechSynthesis.speak(u);
    } catch (e) { fin(); }
  }

  function stopSpeak() {
    try { if ('speechSynthesis' in g) g.speechSynthesis.cancel(); } catch (e) {}
    try { if (g.__noahStopServerAudio) g.__noahStopServerAudio(); } catch (e) {}
  }

  /* Listening pose: tell the widget (noah-ai.js) when the mic is actively
     listening so the avatar + status text can reflect it. The drawer being
     open or closed never affects this — it is event-driven. */
  function micListening(on) {
    try {
      if (document.dispatchEvent && typeof CustomEvent !== 'undefined') {
        document.dispatchEvent(new CustomEvent('il:mic-listening', { detail: { on: !!on } }));
      }
    } catch (e) {}
  }

  /* ---------- V-08 voice privacy notice gate (EA-15) ----------
     ONE gate for every surface — widget, /noah/ page, in-course tutor
     panel (V-04), bootcamp pair panel (V-05): same text, same shared
     localStorage key ('noah-voice-notice'). Returns true when the user
     has already seen the notice (caller proceeds); on first use it marks
     the key seen, renders the note into `container` before `beforeEl`
     (appended when beforeEl is null), and returns false — the caller
     must NOT start listening on that tap ("tap again to start"). */
  var VOICE_NOTICE_TEXT = '🔒 Your voice, your business: your speech is transcribed by AI speech providers (Whisper-class models) only to run this session. Audio is processed in memory — never stored, never sold, and never used to train models. Tap the mic again to start.';
  function ensureVoiceNotice(container, beforeEl) {
    try { if (localStorage.getItem('noah-voice-notice') === 'seen') return true; } catch (e) { return true; }
    try { localStorage.setItem('noah-voice-notice', 'seen'); } catch (e) {}
    try {
      if (container && !container.querySelector('.noah-voice-note')) {
        var note = document.createElement('div');
        note.className = 'noah-voice-note';
        note.setAttribute('role', 'note');
        note.textContent = VOICE_NOTICE_TEXT;
        if (beforeEl && beforeEl.parentNode === container) container.insertBefore(note, beforeEl);
        else container.appendChild(note);
      }
    } catch (e) {}
    return false;
  }

  /* ---------- Voice language (FQ-32, 2026-10-30) ----------
     One resolver for every surface: an explicit voice-language choice
     ('noah-voice-lang', set by the pages' EN/ES toggle) wins; otherwise
     the site locale ('il.lang' from il-i18n.js) maps es* -> es-ES;
     otherwise en-US. Spanish first (Plaza's home language); the value
     is a BCP-47 tag so more languages slot in without rework. */
  function speechLang() {
    try {
      var v = localStorage.getItem('noah-voice-lang');
      if (v === 'es-ES' || v === 'en-US') return v;
      var il = localStorage.getItem('il.lang');
      if (il && String(il).toLowerCase().indexOf('es') === 0) return 'es-ES';
    } catch (e) {}
    return 'en-US';
  }

  /* ---------- Speech recognition (STT input) ---------- */

  function sttSupported() {
    return ('SpeechRecognition' in g) || ('webkitSpeechRecognition' in g);
  }

  function recorderSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia &&
      typeof MediaRecorder !== 'undefined');
  }

  /* Server transcription via POST /api/ai/transcribe — NVIDIA Parakeet
     (parakeet-tdt-0.6b-v3) when a self-hosted upstream is configured,
     Workers AI Whisper otherwise. Takes a Blob, resolves transcript
     text ('' on failure). Audio is sent once, never stored. */
  function transcribeBlob(blob, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var rd = new FileReader();
      rd.onload = function () {
        var b64 = String(rd.result || '').split(',')[1] || '';
        if (!b64) { resolve(''); return; }
        fetch('/api/ai/transcribe', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ audio: b64, language: opts.language || 'auto' }),
        }).then(function (r) { return r.json(); }).then(function (d) {
          resolve(d && d.text ? String(d.text) : '');
        }).catch(function () { resolve(''); });
      };
      rd.onerror = function () { resolve(''); };
      rd.readAsDataURL(blob);
    });
  }

  /* Push-to-talk via MediaRecorder -> /api/ai/transcribe. Used where
     SpeechRecognition is unavailable (Firefox, some WebViews). */
  function toggleRecordListen(btn, inputEl, sendFn) {
    if (state.listening) {
      if (toggleListen._stopRec) toggleListen._stopRec();
      return;
    }
    if (!recorderSupported()) return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mime = '';
      ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].forEach(function (m) {
        if (!mime && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) mime = m;
      });
      var mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      var chunks = [];
      state.listening = true;
      state.manualStop = false;
      micListening(true);
      btn.classList.add('listening');
      btn.setAttribute('aria-label', 'Stop listening');
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () {
        toggleListen._stopRec = null; /* no stale closure for the next session */
        stream.getTracks().forEach(function (t) { t.stop(); });
        state.listening = false;
        micListening(false);
        btn.classList.remove('listening');
        btn.setAttribute('aria-label', 'Voice input');
        // Hands-free stop (📞 tap) cancels the in-flight recording: never submit.
        if (state.manualStop) {
          state.manualStop = false;
          if (inputEl) inputEl.value = '';
          return;
        }
        var blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        if (inputEl) inputEl.value = 'Transcribing…';
        transcribeBlob(blob, { language: speechLang().slice(0, 2) }).then(function (text) {
          if (text && text.trim()) {
            if (inputEl) inputEl.value = '';
            sendFn(text.trim());
          } else if (inputEl) {
            inputEl.value = '';
          }
        });
      };
      toggleListen._stopRec = function () { try { mr.stop(); } catch (e) {} };
      mr.start(250);
    }).catch(function () { /* mic denied: no-op, button stays available */ });
  }

  function toggleListen(btn, inputEl, sendFn) {
    if (state.listening) {
      /* Stop-tap semantics, deterministic per active engine:
         - SpeechRecognition path (state.recognition live): manual stop =
           CANCEL. The partial transcript is cleared and rec.onend never
           submits — state.manualStop is ALWAYS set here, never inherited
           from a stale toggleListen._stop left over by an earlier session.
         - MediaRecorder fallback (state.recognition null): there is no
           natural-end event, so the stop-tap ends the recording and the
           transcript still sends — the only way to finish a recording
           there.
         (Natural speech end in the SpeechRecognition path auto-sends —
         see rec.onend below. A hands-free 📞 tap sets manualStop itself
         and cancels everything — see hfSet.) */
      if (state.recognition) {
        state.manualStop = true;
        if (inputEl) inputEl.value = '';
        if (toggleListen._stop) toggleListen._stop();
      } else if (toggleListen._stopRec) {
        toggleListen._stopRec();
      }
      return;
    }
    state.manualStop = false;
    /* BARGE-IN (EA-15 V-09): starting to speak stops any reply still
       playing — the persona stops mid-sentence and listens. stopSpeak
       cancels browser synthesis AND the server-TTS stream (via the
       personas stop hook), so playback and listening never overlap.
       Every surface's mic funnels through here (widget, tutor panel,
       pair panel), so this one line is the estate-wide barge-in. */
    stopSpeak();
    if (!sttSupported()) { toggleRecordListen(btn, inputEl, sendFn); return; }
    var SR = g.SpeechRecognition || g.webkitSpeechRecognition;
    var rec = new SR();
    rec.lang = speechLang();
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    state.recognition = rec;
    state.listening = true;
    micListening(true);
    btn.classList.add('listening');
    btn.setAttribute('aria-label', 'Stop listening');

    var finalTranscript = '';
    rec.onresult = function (e) {
      var interim = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalTranscript += t;
        else interim += t;
      }
      inputEl.value = finalTranscript + interim;
    };
    rec.onerror = function (ev) {
      var err = ev && ev.error;
      stopListen();
      // Hands-free: fatal mic errors end the loop; transient ones retry
      if (state.handsFree) {
        if (err === 'not-allowed' || err === 'service-not-allowed') hfSet(false);
        else setTimeout(function () { hfListen(); }, 1200);
      }
    };
    rec.onend = function () {
      var wasListening = state.listening;
      var cancelled = state.manualStop;
      var sent = false;
      state.manualStop = false;
      stopListen();
      // Manual stop-tap cancelled: the transcript was already cleared —
      // never submit it.
      if (cancelled && inputEl) inputEl.value = '';
      // Natural end with a final transcript: auto-send, no Send tap needed.
      if (wasListening && !cancelled && finalTranscript.trim()) {
        inputEl.value = finalTranscript.trim();
        sendFn(finalTranscript.trim());
        inputEl.value = '';
        sent = true;
      }
      // Hands-free: nothing said — re-open the mic to keep the loop alive
      if (state.handsFree && !sent) setTimeout(function () { hfListen(); }, 700);
    };
    try { rec.start(); } catch (e) { stopListen(); }

    function stopListen() {
      state.listening = false;
      micListening(false);
      if (btn) { btn.classList.remove('listening'); btn.setAttribute('aria-label', 'Voice input'); }
      try { if (state.recognition) state.recognition.stop(); } catch (e) {}
      state.recognition = null;
      toggleListen._stop = null; /* no stale closure for the next session */
    }
    // Expose for the outer toggle
    toggleListen._stop = stopListen;
  }

  /* ---------- Hands-free conversation mode ----------
     Talk → auto-send on pause → reply spoken aloud → mic re-opens.
     One toggle, no typing, no send button. */

  function hfListen() {
    if (!state.handsFree || state.listening) return;
    /* Never stomp an in-flight reply: hands-free SR sessions that end
       or error schedule retries into this function every few seconds,
       and the stopSpeak below would kill the very reply the loop is
       playing (observed in harness conditions: an error-cycling SR
       stopped a barge-in test stream before the VAD could sustain).
       The reply's own completion chain re-opens the mic when playback
       truly ends, and an acoustic barge-in stops the stream BEFORE
       handing over, so deferring here loses no hand-over. */
    try {
      var nv = window.IL && IL.noahVoice;
      if (nv && typeof nv.streamState === 'function') {
        var ss = nv.streamState();
        if (ss && (ss.playing || ss.live > 0 || ss.busy)) return;
      }
    } catch (e) {}
    stopSpeak(); // don't let the mic hear the previous reply's tail
    /* The widget's own mic — panel-scoped, never a page-level element. */
    var panel = document.getElementById('noah-panel');
    var micBtn = panel ? panel.querySelector('#noah-voice-btn') : null;
    if (!micBtn || micBtn.disabled) { hfSet(false); return; }
    micBtn.click();
  }

  function hfSet(on) {
    state.handsFree = !!on;
    if (document.dispatchEvent && typeof CustomEvent !== 'undefined') {
      document.dispatchEvent(new CustomEvent('il:handsfree', { detail: { on: !!on } }));
    }
    var btn = document.querySelector('#noah-panel .noah-hf-btn');
    if (btn) {
      btn.classList.toggle('on', state.handsFree);
      btn.setAttribute('aria-label', state.handsFree ?
        'Stop hands-free conversation' : 'Hands-free conversation mode');
    }
    if (state.handsFree) {
      // Hands-free implies voice output — flip the speaker toggle if off
      var sb = document.querySelector('#noah-panel .noah-speak-btn');
      if (sb && !state.voiceOut) sb.click();
      hfListen();
    } else {
      stopSpeak();
      /* Tapping 📞 again stops everything: kill any in-flight utterance,
         cancel any partial transcript (never submit on the way out). */
      state.manualStop = true;
      try {
        var hp = document.getElementById('noah-panel');
        var hinp = hp ? hp.querySelector('#noah-input') : null;
        if (hinp) hinp.value = '';
      } catch (e2) {}
      micListening(false);
      try { if (toggleListen._stop) toggleListen._stop(); } catch (e) {}
      try { if (toggleListen._stopRec) toggleListen._stopRec(); } catch (e) {}
    }
  }

  /* ---------- Acoustic barge-in (EA-15 remainder, item 3) ----------
     OPT-IN hands-free interrupt: while a reply is playing, the mic
     listens (echoCancellation + noiseSuppression requested) and a
     voice-activity detector watches the level. Sustained voice energy
     at/above a conservative threshold fires the SAME stop as the
     control-level barge-in (stopSpeak — the generation-counter stream
     stop), then, in hands-free, hands the floor to the normal
     listening loop. DEFAULT OFF, persisted per user
     ('noah-acoustic-barge'). The mic stream exists ONLY while a reply
     is actually playing (plus a sub-second tail) — never at page
     load, never while idle. The toggle shows its state: 'on' class
     when armed, 'live' while the mic is hot. Tuning is deliberately
     conservative — a missed interrupt costs one tap; a false one
     steals the reply: threshold RMS 0.10 (calibrated below from
     harness measurements), sustained 400 ms with a 120 ms dip
     tolerance, 2 s post-trigger cooldown.
     The detector input is the mic stream; the harness can inject a
     measured MediaStream through acousticBarge._feed to drive the
     identical code path.
     CALIBRATION (measured on the served surface, verify-acoustic
     2026-10-20, fake-capture path): speech-like signal RMS typical
     0.155 / peak 0.202; the real narrator clip attenuated −13 dB (a
     pessimistic AEC-residual simulation) peak 0.044; room tone peak
     0.004; silence 0. The first shipped threshold (0.20) sat above
     the speech signal's sustained level and could never fire; 0.10
     splits the measured space — ~1.5x under speech's typical level,
     2.3x above the leak's peak, 25x above room tone. */
  var AB_THRESHOLD = 0.10, AB_SUSTAIN_MS = 400, AB_DIP_MS = 120, AB_COOLDOWN_MS = 2000;
  var acoustic = {
    enabled: false, watching: false, stream: null, ctx: null, src: null,
    analyser: null, raf: 0, poll: 0, aboveSince: 0, dipSince: 0,
    cooldownUntil: 0, triggers: 0, lastLevel: 0, peak: 0, silentSince: 0,
    feed: null, btn: null, _buf: null,
  };
  try { acoustic.enabled = localStorage.getItem('noah-acoustic-barge') === '1'; } catch (e) {}

  function abSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia &&
      (g.AudioContext || g.webkitAudioContext));
  }
  function abSpeakingNow() {
    try { if ('speechSynthesis' in g && g.speechSynthesis.speaking) return true; } catch (e) {}
    try {
      var nv = g.IL && g.IL.noahVoice;
      if (nv && typeof nv.streamState === 'function') { var ss = nv.streamState(); return !!(ss && (ss.playing || ss.busy)); }
    } catch (e) {}
    return false;
  }
  function abLevel() {
    if (!acoustic.analyser) return 0;
    if (!acoustic._buf) acoustic._buf = new Float32Array(acoustic.analyser.fftSize);
    var buf = acoustic._buf;
    try { acoustic.analyser.getFloatTimeDomainData(buf); } catch (e) { return 0; }
    var s = 0;
    for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.sqrt(s / buf.length);
  }
  function abFire() {
    acoustic.triggers++;
    acoustic.cooldownUntil = Date.now() + AB_COOLDOWN_MS;
    acoustic.aboveSince = 0; acoustic.dipSince = 0;
    stopSpeak(); // the existing generation-counter stop — same as tapping mute
    abWatchStop();
    try { document.dispatchEvent(new CustomEvent('il:acoustic-barge', { detail: { triggers: acoustic.triggers } })); } catch (e) {}
    if (state.handsFree) {
      setTimeout(function () { if (state.handsFree && !state.listening) hfListen(); }, 350);
    }
  }
  function abTick() {
    if (!acoustic.watching) return;
    var now = Date.now();
    if (abSpeakingNow()) {
      acoustic.silentSince = 0;
      var lvl = abLevel();
      acoustic.lastLevel = lvl;
      if (lvl > acoustic.peak) acoustic.peak = lvl;
      if (now >= acoustic.cooldownUntil) {
        if (lvl >= AB_THRESHOLD) {
          if (!acoustic.aboveSince) acoustic.aboveSince = now;
          acoustic.dipSince = 0;
          if (now - acoustic.aboveSince >= AB_SUSTAIN_MS) { abFire(); return; }
        } else if (acoustic.aboveSince) {
          if (!acoustic.dipSince) acoustic.dipSince = now;
          if (now - acoustic.dipSince > AB_DIP_MS) acoustic.aboveSince = 0;
        }
      }
    } else {
      acoustic.aboveSince = 0; acoustic.dipSince = 0;
      if (!acoustic.silentSince) acoustic.silentSince = now;
      if (now - acoustic.silentSince > 900) { abWatchStop(); return; }
    }
    acoustic.raf = requestAnimationFrame(abTick);
  }
  function abWatchStart() {
    if (acoustic.watching || !acoustic.enabled || !abSupported()) return;
    acoustic.watching = true; // set before the async mic grant resolves
    var AC = g.AudioContext || g.webkitAudioContext;
    var begin = function (stream) {
      if (!acoustic.enabled) { // disabled while the grant was in flight
        try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        acoustic.watching = false; return;
      }
      try {
        acoustic.ctx = new AC();
        acoustic.stream = stream || null;
        acoustic.src = acoustic.ctx.createMediaStreamSource(stream);
        acoustic.analyser = acoustic.ctx.createAnalyser();
        acoustic.analyser.fftSize = 2048;
        acoustic.src.connect(acoustic.analyser); // analyser only — never routed to speakers
        acoustic.aboveSince = 0; acoustic.dipSince = 0; acoustic.silentSince = 0;
        if (acoustic.btn) acoustic.btn.classList.add('live');
        acoustic.raf = requestAnimationFrame(abTick);
      } catch (e) { acoustic.watching = false; }
    };
    if (acoustic.feed) {
      var f = acoustic.feed; acoustic.feed = null;
      begin(f);
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } })
      .then(function (stream) { begin(stream); })
      .catch(function () { acoustic.watching = false; });
  }
  function abWatchStop() {
    if (acoustic.raf) { try { cancelAnimationFrame(acoustic.raf); } catch (e) {} acoustic.raf = 0; }
    try { if (acoustic.src) acoustic.src.disconnect(); } catch (e) {}
    try { if (acoustic.ctx) acoustic.ctx.close(); } catch (e) {}
    try { if (acoustic.stream) acoustic.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    acoustic.src = null; acoustic.ctx = null; acoustic.stream = null; acoustic.analyser = null;
    acoustic.watching = false;
    if (acoustic.btn) acoustic.btn.classList.remove('live');
  }
  function abPollTick() {
    if (!acoustic.enabled) return;
    if (!acoustic.watching && abSpeakingNow()) abWatchStart();
  }
  function abSetEnabled(on, btn) {
    acoustic.enabled = !!on;
    try { localStorage.setItem('noah-acoustic-barge', acoustic.enabled ? '1' : '0'); } catch (e) {}
    if (btn) acoustic.btn = btn;
    if (acoustic.btn) {
      acoustic.btn.classList.toggle('on', acoustic.enabled);
      acoustic.btn.setAttribute('aria-pressed', String(acoustic.enabled));
    }
    if (acoustic.enabled) {
      if (!acoustic.poll) acoustic.poll = setInterval(abPollTick, 300);
      abPollTick();
    } else {
      if (acoustic.poll) { clearInterval(acoustic.poll); acoustic.poll = 0; }
      abWatchStop();
    }
    return acoustic.enabled;
  }
  /* Toggle with the estate's notice gate: the first enable shows the
     V-08 notice and does NOT enable (tap again) — same pattern as the
     mic itself, because enabling arms a microphone. */
  function abRequestToggle(container, beforeEl, btn) {
    if (acoustic.enabled) return abSetEnabled(false, btn);
    if (!ensureVoiceNotice(container, beforeEl)) return false;
    return abSetEnabled(true, btn);
  }
  var acousticBarge = {
    supported: abSupported,
    isEnabled: function () { return acoustic.enabled; },
    setEnabled: function (on) { return abSetEnabled(!!on, acoustic.btn); },
    requestToggle: abRequestToggle,
    stats: function () {
      return { enabled: acoustic.enabled, watching: acoustic.watching, triggers: acoustic.triggers,
        lastLevel: Math.round(acoustic.lastLevel * 1000) / 1000, peak: Math.round(acoustic.peak * 1000) / 1000,
        threshold: AB_THRESHOLD, sustainMs: AB_SUSTAIN_MS };
    },
    _feed: function (stream) { acoustic.feed = stream || null; },
    _bindBtn: function (btn) {
      acoustic.btn = btn || null;
      if (btn) { btn.classList.toggle('on', acoustic.enabled); btn.setAttribute('aria-pressed', String(acoustic.enabled)); }
    },
  };
  /* Persisted ON resumes the (mic-less) poll at load; the microphone
     itself still opens only while a reply is playing. */
  if (acoustic.enabled && abSupported()) acoustic.poll = setInterval(abPollTick, 300);

  /* ---------- Model fetching ---------- */

  /* 2026-10-11 FIX: populate from the LIVE /api/ai/models (same origin) at
     widget boot. The old /api/noah/models path could leave the select with
     zero options on some boots — an empty dropdown is worse than no
     dropdown, so: idempotent populate (safe to re-run), saved-selection
     restore, a sane fallback if the fetch fails, and a delayed retry that
     re-populates if the select is still empty (covers drawer-build races).
     The chosen model is injected as body.model on POST /api/ai/chat by the
     fetch patch below. */
  var MODEL_FALLBACK_ID = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  function populateModelSelect(selectEl, models, defaultId) {
    if (!selectEl || !Array.isArray(models) || !models.length) return false;
    var savedModel = null;
    try { savedModel = localStorage.getItem('noah-model'); } catch (e) {}
    while (selectEl.firstChild) selectEl.removeChild(selectEl.firstChild);
    var known = models.some(function (m) { return m && m.id === savedModel; });
    state.model = (known && savedModel) || defaultId || (models[0] && models[0].id) || MODEL_FALLBACK_ID;
    models.forEach(function (m) {
      if (!m || !m.id) return;
      var o = document.createElement('option');
      o.value = m.id;
      o.textContent = m.label || m.id;
      if (m.id === state.model) o.selected = true;
      selectEl.appendChild(o);
    });
    if (!selectEl.options.length) {
      var fo = document.createElement('option');
      fo.value = state.model; fo.textContent = 'Llama 3.3 70B (default)'; fo.selected = true;
      selectEl.appendChild(fo);
    }
    try { localStorage.setItem('noah-model', state.model); } catch (e2) {}
    selectEl.dataset.noahModelsReady = '1';
    return true;
  }
  function fetchModels(selectEl) {
    if (!selectEl) return;
    function load() {
      return fetch('/api/ai/models', { credentials: 'same-origin' })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (d) {
          if (!d || !Array.isArray(d.models) || !d.models.length) throw new Error('bad shape');
          populateModelSelect(selectEl, d.models, d.default || (d.models[0] && d.models[0].id));
        });
    }
    load().catch(function () {
      /* Never leave the dropdown empty — fall back to the known default. */
      populateModelSelect(selectEl, [{ id: MODEL_FALLBACK_ID, label: 'Llama 3.3 70B (default)' }], null);
    });
    /* Delayed safety net: if the select is still empty (drawer-build race),
       try once more from the live endpoint. */
    setTimeout(function () {
      try {
        var live = (selectEl && document.contains(selectEl)) ? selectEl : document.querySelector('#noah-panel .noah-model-select');
        if (live && !live.options.length) load().catch(function () {
          populateModelSelect(live, [{ id: MODEL_FALLBACK_ID, label: 'Llama 3.3 70B (default)' }], null);
        });
      } catch (e) {}
    }, 4000);
  }
  /* Refresh hook: the gear-open handler calls this so the drawer never
     shows an empty model select even if boot population raced. */
  try {
    g.IL = g.IL || {}; g.IL.noahVoice = g.IL.noahVoice || {};
    var _nv = g.IL.noahVoice;
    _nv.refreshModels = function () {
      try {
        var sel = document.querySelector('#noah-panel .noah-model-select');
        if (sel && !sel.options.length) fetchModels(sel);
      } catch (e) {}
    };
    _nv.getModel = function () { return state.model; };
  } catch (e3) {}

  /* ---------- Patch the widget ---------- */

  /* 2026-10-11: cap the retry loop — 40 tries (~20s), then stop with a
     warning. A widget that never materializes should not retry forever. */
  var patchTries = 0;
  function retryPatch() {
    patchTries++;
    if (patchTries >= 40) {
      console.warn('noah-voice: widget panel not ready after 40 retries; giving up');
      return;
    }
    setTimeout(patch, 500);
  }

  function patch() {
    /* Full-page Noah surfaces mount the workspace instead of the floating
       widget (noah-ai.js buildWidget guard) — #noah-panel will never exist
       here, so do not start the retry loop at all. */
    try { if (document.querySelector('[data-il-muse], [data-noah-workspace]')) return; } catch (e) {}
    // Wait for the widget to exist
    var panel = document.getElementById('noah-panel');
    if (!panel) {
      retryPatch();
      return;
    }
    /* RQ-08: per-instance-root idempotency — this module can execute twice
       on one page (cinematic-init auto-inject + noah-full loader); the
       settings controls for this root must be created exactly once. */
    if (panel.querySelector('.noah-speak-btn, .noah-model-row')) return;

    var style = document.createElement('style');
    style.textContent = VOICE_CSS;
    document.head.appendChild(style);

    /* EA-15 V-08: the notice gate is the module-scope ensureVoiceNotice
       (shared by every surface); the widget calls it with its own panel
       + form so the note renders above the composer. */

    /* FIX WAVE 2026-10-26 (IL-6): inline SVG icons in currentColor — the
       emoji set rendered the muted speaker (U+1F507) as a red prohibition
       glyph in the Android WebView. */
    var SVG_SPK_ON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 5.4a9.2 9.2 0 0 1 0 13.2"/></svg>';
    var SVG_SPK_OFF = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" stroke="none"/><line x1="16" y1="9.5" x2="21.5" y2="15"/><line x1="21.5" y1="9.5" x2="16" y2="15"/></svg>';
    var SVG_PHONE = '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>';
    var SVG_MIC = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><line x1="12" y1="18" x2="12" y2="21.5"/></svg>';

    var head = panel.querySelector('#noah-head');
    var form = panel.querySelector('.noah-form');
    var input = panel.querySelector('#noah-input');
    if (!head || !form || !input) {
      retryPatch();
      return;
    }

    // 1. Speaker toggle in header (before close button)
    var closeBtn = panel.querySelector('#noah-close');
    var speakBtn = document.createElement('button');
    speakBtn.className = 'noah-speak-btn';
    speakBtn.type = 'button';
    speakBtn.innerHTML = SVG_SPK_ON;
    speakBtn.setAttribute('aria-label', 'Toggle voice responses');
    speakBtn.title = 'Voice responses on/off';
    speakBtn.addEventListener('click', function () {
      state.voiceOut = !state.voiceOut;
      speakBtn.classList.toggle('on', state.voiceOut);
      speakBtn.innerHTML = state.voiceOut ? SVG_SPK_ON : SVG_SPK_OFF;
      if (!state.voiceOut) stopSpeak();
      try { localStorage.setItem('noah-voice-out', state.voiceOut ? '1' : '0'); } catch (e) {}
    });
    // Restore preference
    try {
      if (localStorage.getItem('noah-voice-out') === '1') {
        state.voiceOut = true;
        speakBtn.classList.add('on');
      } else {
        speakBtn.innerHTML = SVG_SPK_OFF;
      }
    } catch (e) { speakBtn.innerHTML = SVG_SPK_OFF; }
    head.insertBefore(speakBtn, closeBtn);

    // 1b. Hands-free conversation toggle (before close button)
    var hfBtn = document.createElement('button');
    hfBtn.className = 'noah-hf-btn';
    hfBtn.type = 'button';
    hfBtn.innerHTML = SVG_PHONE;
    hfBtn.setAttribute('aria-label', 'Hands-free conversation mode');
    hfBtn.title = 'Hands-free: talk, auto-send, hear the reply, repeat. Tap again to stop.';
    if (!sttSupported()) {
      hfBtn.disabled = true;
      hfBtn.title = 'Hands-free not supported in this browser';
    } else {
      hfBtn.addEventListener('click', function () { if (!state.handsFree && !ensureVoiceNotice(panel, form)) return; hfSet(!state.handsFree); });
    }
    head.insertBefore(hfBtn, closeBtn);

    // 1c. Acoustic barge-in toggle (EA-15 remainder, item 3) — OPT-IN,
    // default OFF. While armed and a reply plays, the mic listens and
    // sustained voice energy interrupts (see the module above). The
    // notice gate applies on first enable, like every mic surface.
    var abBtn = document.createElement('button');
    abBtn.className = 'noah-ab-btn';
    abBtn.type = 'button';
    abBtn.innerHTML = SVG_MIC;
    abBtn.setAttribute('aria-label', 'Acoustic barge-in: interrupt by speaking over the reply');
    abBtn.title = 'Acoustic barge-in (opt-in, off by default): while Noah speaks, your voice interrupts him.';
    if (!abSupported()) {
      abBtn.disabled = true;
      abBtn.title = 'Acoustic barge-in not supported in this browser';
    } else {
      abBtn.addEventListener('click', function () { abRequestToggle(panel, form, abBtn); });
    }
    acousticBarge._bindBtn(abBtn);
    head.insertBefore(abBtn, closeBtn);

    // 2. Model row (in the settings drawer — advanced control, not chat chrome)
    var msgs = panel.querySelector('#noah-msgs');
    var modelRow = document.createElement('div');
    modelRow.className = 'noah-model-row';

    var modelSelect = document.createElement('select');
    modelSelect.className = 'noah-model-select';
    modelSelect.setAttribute('aria-label', 'AI model');
    modelSelect.title = 'Choose the AI model';
    modelSelect.addEventListener('change', function () {
      state.model = modelSelect.value;
      try { localStorage.setItem('noah-model', state.model); } catch (e) {}
    });

    modelRow.appendChild(modelSelect);
    var drawer = (g.IL && g.IL.noahWidgetDrawer) ? g.IL.noahWidgetDrawer() : null;
    if (drawer) {
      var modelLabel = document.createElement('div');
      modelLabel.className = 'noah-drawer-label';
      modelLabel.textContent = 'AI model';
      drawer.appendChild(modelLabel);
      drawer.appendChild(modelRow);
    } else {
      panel.insertBefore(modelRow, msgs);
    }
    fetchModels(modelSelect);

    // 3. Mic button in form (before send button)
    var sendBtn = panel.querySelector('#noah-send');
    var micBtn = document.createElement('button');
    micBtn.id = 'noah-voice-btn';
    micBtn.type = 'button';
    micBtn.innerHTML = SVG_MIC;
    micBtn.setAttribute('aria-label', 'Voice input');
    micBtn.title = 'Speak your message';
    if (!sttSupported()) {
      micBtn.disabled = true;
      micBtn.title = 'Voice input not supported in this browser';
    } else {
      micBtn.addEventListener('click', function () {
        if (!ensureVoiceNotice(panel, form)) return;
        // Get the widget's sendText via the IL namespace if available
        toggleListen(micBtn, input, function (text) {
          // Simulate form submission with the transcribed text
          var evt = new Event('submit', { cancelable: true });
          // Set input value first (already done in onend), then submit
          form.dispatchEvent(evt);
        });
      });
    }
    form.insertBefore(micBtn, sendBtn);

    // 4. Speak Noah's replies: hook into message rendering via MutationObserver
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes.forEach(function (node) {
          if (node.nodeType === 1 && node.classList &&
              node.classList.contains('noah-msg') && node.classList.contains('noah')) {
            if (node.__hfSpoken) return; // one utterance per reply
            node.__hfSpoken = true;
            // Don't speak the greeting on load (only speak after user interaction)
            if (state.handsFree) {
              // Hands-free: speak the reply, then re-open the mic.
              // MUTE-INDEPENDENCE: when the speaker is muted, replies stay
              // text-only — the loop chains straight back to listening, so
              // muting never breaks hands-free, and unmuting resumes spoken
              // replies mid-loop without restarting.
              setTimeout(function () {
                if (!state.handsFree) return;
                if (state.voiceOut) {
                  /* Server-TTS streaming when the personas bridge is
                     up (EA-15 V-09): the reply is spoken in the
                     persona's real voice, sentence by sentence, and
                     the mic re-opens when the stream truly ends.
                     Browser synthesis (speakUtterance) remains the
                     fallback when the bridge has not landed. */
                  var nv = g.IL && g.IL.noahVoice;
                  if (nv && typeof nv.speakAsync === 'function') {
                    nv.speakAsync(node.textContent || '').then(function () {
                      if (state.handsFree) setTimeout(hfListen, 400);
                    });
                  } else {
                    speakUtterance(node.textContent || '', function () {
                      setTimeout(hfListen, 400);
                    });
                  }
                } else {
                  setTimeout(hfListen, 600);
                }
              }, 1500);
            } else if (state.voiceOut && document.hasFocus()) {
              // Small delay to let streaming finish
              // Route through the PUBLIC property: noah-personas.js replaces
              // IL.noahVoice.speak with the server-TTS override; calling the
              // closure here would bypass it and always use browser speech.
              setTimeout(function () { var sp = (g.IL.noahVoice && g.IL.noahVoice.speak) || speak; sp(node.textContent || ''); }, 1500);
            }
          }
        });
      });
    });
    observer.observe(msgs, { childList: true });

    // 5. Inject the selected model into AI requests via fetch patch.
    // The model select is honored by the LIVE /api/ai/chat path (the
    // backend's AI_MODEL_META); the legacy /api/noah path keeps it too.
    // (The old Tutor/General `mode` toggle was removed in the 2026-10-11
    // audit — /api/ai/chat honors no such param, so it never affected
    // live answers.)
    var origFetch = g.fetch;
    g.fetch = function (url, opts) {
      if (typeof url === 'string' && opts && opts.method === 'POST' && opts.body) {
        var isNoah = url.indexOf('/api/noah') === 0 && !url.startsWith('/api/noah-');
        var isAiChat = url.indexOf('/api/ai/chat') === 0;
        if (isNoah || isAiChat) {
          try {
            var body = JSON.parse(opts.body);
            if (state.model) body.model = state.model;
            opts = Object.assign({}, opts, { body: JSON.stringify(body) });
          } catch (e) {}
        }
      }
      return origFetch.call(this, url, opts);
    };
  }

  // Start patching when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(patch, 1000); });
  } else {
    setTimeout(patch, 1000);
  }

  // Public API
  g.IL = g.IL || {};
  g.IL.noahVoice = {
    speak: speak,
    stop: stopSpeak,
    speechLang: speechLang,
    transcribeBlob: transcribeBlob,
    recorderSupported: recorderSupported,
    /* EA-15 V-04/V-05: surfaces with their own composer (in-course tutor
       panel, bootcamp pair panel) drive the SAME dictation engine and
       notice gate the widget uses — no forked STT/TTS logic anywhere. */
    listen: toggleListen,
    sttSupported: sttSupported,
    ensureNotice: ensureVoiceNotice,
    /* EA-15 remainder, item 3: opt-in acoustic barge-in (see module). */
    acousticBarge: acousticBarge,
    setHandsFree: function (on) { hfSet(!!on); },
    // Surfaces with their own voice toggle (e.g. the /noah/ page) drive the
    // shared state through here so speak() and the personas wrapper — both
    // gated on state.voiceOut — honor the surface's toggle. Mirrors the
    // widget speaker-button handler exactly (state + persist + stop on off).
    setVoiceOut: function (on) {
      state.voiceOut = !!on;
      if (!state.voiceOut) stopSpeak();
      try { localStorage.setItem('noah-voice-out', state.voiceOut ? '1' : '0'); } catch (e) {}
    },
    get state() { return { voiceOut: state.voiceOut, handsFree: state.handsFree,
      model: state.model }; },
    setModel: function (id) { state.model = id; },
  };
})(window);

/* 2026-10-09: stopSpeak also silences server TTS */
