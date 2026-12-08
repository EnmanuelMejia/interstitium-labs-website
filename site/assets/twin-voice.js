/* =====================================================================
 * TwinVoice — hands-free continuous voice conversation for Noah & Genesis
 * WS0 first slice (2026-12-07). Self-contained, zero dependencies.
 *
 * PRIMARY FLOW (binding spec, owner 2026-12-07 22:28 EST): ONE tap opens
 * the call (start()). From there ZERO button presses per turn:
 *   continuous mic + VAD -> automatic end-of-turn -> Workers AI reply
 *   (via the host page's IL.noahAI.converse) -> sentence-streamed TTS
 *   playback -> mic is ALREADY open for the next turn.
 * Barge-in both ways: user speech during playback halts TTS (VAD onset);
 * the twin never talks over sustained user speech.
 * Push-to-talk exists ONLY as an accessibility fallback
 * (pushToTalkStart/pushToTalkStop), clearly secondary, never required.
 *
 * AVATAR CONTRACT (avatar lane builds window.TwinAvatar to exactly this):
 *   TwinAvatar.setState('idle'|'listening'|'thinking'|'speaking')
 *   TwinAvatar.setLevel(0..1) — driven here from a WebAudio AnalyserNode
 *   on the TTS playback stream (and from the mic analyser while listening).
 *
 * ROUTES (measured/selected in ws0-voice-chat-20261207.md):
 *   ASR primary : browser SpeechRecognition (streaming partials, zero
 *                 network leg) where available.
 *   ASR fallback: VAD-segmented MediaRecorder clip ->
 *                 POST /api/ai/transcribe (worker cascade: self-hosted
 *                 Parakeet parakeet-tdt-0.6b-v3 upstream when configured,
 *                 else Workers AI whisper-large-v3-turbo, else legacy
 *                 whisper). NVIDIA Riva/NVCF gRPC is STACK-LIMITED from a
 *                 browser/worker (documented in the worker's own
 *                 handleVoiceTurn comment) — never called client-side.
 *   Reasoning   : Workers AI ONLY, through the host's converse()
 *                 (IL.noahAI.converse -> /api/ai/chat, voice:true).
 *                 STREAMED (2026-12-07 latency increment): when the host
 *                 exposes IL.noahAI.converseStream, _submitTurn uses it —
 *                 /api/ai/chat {stream:true} emits sentence events as
 *                 Workers AI tokens arrive and each sentence's TTS starts
 *                 immediately (see _beginStreamSpeak), cutting the chat
 *                 leg (1,088 ms measured) off the critical path after the
 *                 first sentence. converse() remains the fallback path.
 *   TTS primary : POST /api/noah/tts — the worker streams ElevenLabs
 *                 /stream (eleven_multilingual_v2) server-side when its
 *                 ELEVENLABS_API_KEY is set; the API key NEVER exists in
 *                 client code. Sentence-chunked here, prefetched, played
 *                 in order; first chunk capped ~150 chars for fast
 *                 time-to-first-audio.
 *   TTS fallback: same endpoint's Kokoro/Aura legs (worker-side), then
 *                 browser speechSynthesis as last resort.
 *
 * GENDER GATE (owner 2026-12-07 22:30 EST, gate BEFORE latency):
 *   Noah = masculine ONLY, Genesis = feminine ONLY, on every route.
 *   Catalog-verified pins (worker TWIN_VOICE_REGISTRY + personas mirror):
 *     EN Noah    Brian   nPczCjzI2devNBz1zQrb  male
 *     EN Genesis Matilda XrExE9yKIg1WjnnlVkGX  female
 *     ES Noah    Chaer   6yJbRCDgjQDmHJ6NrRYG  male (Dominican, pinned 2026-11-13)
 *     ES Genesis Crystal dfbit8KZwSN0OJGuj7pq  female (Dominican, pinned 2026-11-13)
 *   Kokoro fallbacks: Noah am_michael (catalog prefix am_ = American male),
 *   Genesis af_bella (af_ = American female) — tts-server/server.py VOICE_MAP.
 *   Any adapter result whose resolved gender mismatches the twin is
 *   refused (see assertGender) — a wrong-gender route is disqualified,
 *   never a latency trade-off.
 * ===================================================================== */
(function (g) {
  'use strict';

  var VOICES = {
    noah:    { gender: 'male',   profile: 'narrator', kokoro: 'am_michael',
               en: { name: 'Brian',   id: 'nPczCjzI2devNBz1zQrb' },
               es: { name: 'Chaer',   id: '6yJbRCDgjQDmHJ6NrRYG' } },
    genesis: { gender: 'female', profile: 'guide',    kokoro: 'af_bella',
               en: { name: 'Matilda', id: 'XrExE9yKIg1WjnnlVkGX' },
               es: { name: 'Crystal', id: 'dfbit8KZwSN0OJGuj7pq' } }
  };

  /* VAD / barge-in tuning — calibrated constants carried from the estate's
     measured acoustic barge-in (noah-voice.js, verify-acoustic 2026-10-20:
     speech RMS ~0.155 typ / 0.202 peak; AEC residual peak 0.044; room tone
     peak 0.004). Threshold 0.10 sits ~1.5x under speech, 2.3x above leak. */
  var VAD = {
    onsetRms: 0.045,      // any-speech detection for end-of-turn segmentation
    bargeRms: 0.10,       // sustained level that interrupts playback
    bargeSustainMs: 400,  // sustained voice before TTS halts
    bargeDipMs: 120,
    bargeCooldownMs: 2000,
    endSilenceMs: 700,    // silence after speech => end of turn (SR path is primary; this drives the recorder path + SR silence watchdog)
    minSpeechMs: 250
  };

  function cleanForSpeech(t) {
    return String(t || '')
      .replace(/```[\s\S]*?```/g, ' code block ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\s+/g, ' ').trim().slice(0, 2000);
  }
  /* Sentence chunks, first chunk shrunk — same discipline as
     noah-personas.js splitSpeechChunks (estate reference loop). */
  function splitChunks(text) {
    var clean = cleanForSpeech(text);
    if (!clean) return [];
    var parts = clean.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [clean];
    var out = [], cur = '';
    parts.forEach(function (p) {
      if (cur && (cur + p).length > 300) { out.push(cur.trim()); cur = ''; }
      cur += p;
    });
    if (cur.trim()) out.push(cur.trim());
    var flat = [];
    out.forEach(function (c) {
      while (c.length > 300) {
        var cut = c.lastIndexOf(', ', 300); if (cut < 120) cut = c.lastIndexOf(' ', 300); if (cut < 120) cut = 300;
        flat.push(c.slice(0, cut).trim()); c = c.slice(cut).trim();
      }
      if (c) flat.push(c);
    });
    if (flat.length > 1 && flat[0].length > 150) {
      var f = flat[0], cut2 = f.lastIndexOf(', ', 150); if (cut2 < 60) cut2 = f.lastIndexOf(' ', 150);
      if (cut2 >= 60) { flat.splice(0, 1, f.slice(0, cut2).trim(), f.slice(cut2).replace(/^,\s*/, '').trim()); }
    }
    return flat.filter(Boolean);
  }

  function TwinVoice(opts) {
    opts = opts || {};
    this.twin = opts.twin === 'genesis' ? 'genesis' : 'noah';
    this.lang = opts.lang || 'en-US';
    this.converse = opts.converse || null;   // (text, {voice:true}) -> Promise<{reply}>
    this.converseStream = opts.converseStream || null; // (text, {voice:true}, onSentence) -> Promise<{reply}> — streamed-token path (2026-12-07 latency increment); onSentence fires per completed sentence so TTS starts before the reply finishes generating
    this.onState = opts.onState || function () {};
    this.onTranscript = opts.onTranscript || function () {}; // (text, isFinal)
    this.onReply = opts.onReply || function () {};           // (text)
    this.onMetric = opts.onMetric || function () {};         // (name, ms, detail)
    this.onError = opts.onError || function () {};
    this.state = 'idle';
    this.active = false;        // call open
    this.muted = false;
    this.history = [];          // in-conversation memory (also lives in host thread via converse)
    this.metrics = { turns: 0, lastEndOfTurnToFirstAudioMs: null, lastBargeInStopMs: null, lastAsrMs: null, lastChatMs: null, lastTtsTtfbMs: null };
    this._gen = 0;              // playback generation (barge-in cancellation)
    this._ctx = null; this._micStream = null; this._micAnalyser = null; this._micBuf = null;
    this._ttsAnalyser = null; this._raf = 0;
    this._recog = null; this._recorder = null; this._recChunks = []; this._recActive = false;
    this._vad = { speechSince: 0, lastVoiceAt: 0, aboveSince: 0, dipSince: 0, cooldownUntil: 0, segmentStart: 0 };
    this._turnEndAt = 0; this._pendingFinal = '';
    this._audios = []; this._ctls = [];
  }

  TwinVoice.VOICES = VOICES; TwinVoice.VAD = VAD;

  TwinVoice.prototype.assertGender = function (gender) {
    var want = VOICES[this.twin].gender;
    if (gender && gender !== want) throw new Error('gender-gate: ' + this.twin + ' requires ' + want + ', route resolved ' + gender);
  };

  TwinVoice.prototype._setState = function (s) {
    this.state = s;
    try { if (g.TwinAvatar && g.TwinAvatar.setState) g.TwinAvatar.setState(s); } catch (e) {}
    try { this.onState(s); } catch (e) {}
  };
  TwinVoice.prototype._setLevel = function (v) {
    try { if (g.TwinAvatar && g.TwinAvatar.setLevel) g.TwinAvatar.setLevel(Math.max(0, Math.min(1, v))); } catch (e) {}
  };
  TwinVoice.prototype._metric = function (name, ms, detail) {
    try { this.onMetric(name, ms, detail); } catch (e) {}
  };

  /* ---------- pre-warm (called on the opening tap) ---------- */
  TwinVoice.prototype.warmup = function () {
    var t0 = (g.performance || Date).now();
    var self = this;
    return Promise.all([
      fetch('/api/ai/models', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      // TTS leg pre-warm: a 1-char synthesis warms the worker + ElevenLabs
      // stream path; result discarded, cost = 1 character.
      this.adapters.ttsFetch('.', this).then(function (b) { return b; }).catch(function () { return null; })
    ]).then(function () {
      self._metric('warmup', Math.round((g.performance || Date).now() - t0), {});
      return true;
    });
  };

  /* ---------- adapters (estate routes; keys/endpoints plug in HERE) ---- */
  TwinVoice.prototype.adapters = {
    /* ASR fallback adapter: clip -> POST /api/ai/transcribe.
       Resolves transcript text ('' on failure). */
    transcribeBlob: function (blob, lang) {
      return new Promise(function (resolve) {
        var rd = new FileReader();
        rd.onload = function () {
          var b64 = String(rd.result || '').split(',')[1] || '';
          if (!b64) { resolve(''); return; }
          fetch('/api/ai/transcribe', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audio: b64, language: (lang || 'en').slice(0, 2) })
          }).then(function (r) { return r.json(); })
            .then(function (d) { resolve(d && d.text ? String(d.text) : ''); })
            .catch(function () { resolve(''); });
        };
        rd.onerror = function () { resolve(''); };
        rd.readAsDataURL(blob);
      });
    },
    /* TTS adapter: one sentence chunk -> audio Blob via the worker.
       PLUG-IN POINT: the worker (docs/_worker.js handleNoahTts) holds
       ELEVENLABS_API_KEY server-side and streams ElevenLabs; Kokoro
       (Legion tts-server, TTS_UPSTREAM_URL) is its Backend 1. No key,
       endpoint secret, or direct ElevenLabs call belongs in this file. */
    ttsFetch: function (text, self, ctl) {
      var v = VOICES[self.twin];
      var lang2 = self.lang.slice(0, 2) === 'es' ? 'es' : 'en';
      var entry = v[lang2];
      self.assertGender(v.gender);
      var body = { text: text, voice: v.profile, speed: 1.0, lang: self.lang,
                   character: self.twin, gender: v.gender, voice_id: entry.id };
      return fetch('/api/noah/tts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined
      }).then(function (resp) {
        var backend = resp.headers.get('X-TTS-Backend');
        var gHdr = resp.headers.get('X-TTS-Gender');
        if (gHdr) self.assertGender(gHdr.toLowerCase());
        if (!resp.ok) throw new Error('tts ' + resp.status + ' backend=' + backend);
        return resp.blob();
      });
    }
  };

  /* ---------- mic + VAD (one continuous stream for the whole call) ---- */
  TwinVoice.prototype._openMic = function () {
    var self = this;
    if (this._micStream) return Promise.resolve(true);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(false);
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false }
    }).then(function (stream) {
      self._micStream = stream;
      var AC = g.AudioContext || g.webkitAudioContext;
      if (AC) {
        if (!self._ctx) self._ctx = new AC();
        var src = self._ctx.createMediaStreamSource(stream);
        self._micAnalyser = self._ctx.createAnalyser();
        self._micAnalyser.fftSize = 2048;
        src.connect(self._micAnalyser);
        self._micBuf = new Float32Array(self._micAnalyser.fftSize);
        self._vadLoop();
      }
      return true;
    }).catch(function () { return false; });
  };
  TwinVoice.prototype._rms = function (analyser, buf) {
    if (!analyser || !buf) return 0;
    try { analyser.getFloatTimeDomainData(buf); } catch (e) { return 0; }
    var s = 0; for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.sqrt(s / buf.length);
  };
  TwinVoice.prototype._vadLoop = function () {
    var self = this;
    cancelAnimationFrame(this._raf);
    var tick = function () {
      if (!self.active) return;
      var now = Date.now();
      var micLevel = self.muted ? 0 : self._rms(self._micAnalyser, self._micBuf);
      if (self.state === 'listening') self._setLevel(Math.min(1, micLevel * 3.2));
      /* --- barge-in: sustained voice while speaking halts TTS --- */
      if (self.state === 'speaking' && now >= self._vad.cooldownUntil) {
        if (micLevel >= VAD.bargeRms) {
          if (!self._vad.aboveSince) self._vad.aboveSince = now;
          self._vad.dipSince = 0;
          if (now - self._vad.aboveSince >= VAD.bargeSustainMs) {
            var onset = self._vad.aboveSince;
            self.stopPlayback();
            self._vad.cooldownUntil = Date.now() + VAD.bargeCooldownMs;
            self._vad.aboveSince = 0;
            self.metrics.lastBargeInStopMs = Math.max(0, Date.now() - onset - VAD.bargeSustainMs);
            /* NOTE: this measures detection->halt inside the browser only;
               the owed live measurement protocol is in INTEGRATION.md. */
            self._metric('barge-in-stop', self.metrics.lastBargeInStopMs, { onsetRms: micLevel });
            self._beginListening();
          }
        } else if (self._vad.aboveSince) {
          if (!self._vad.dipSince) self._vad.dipSince = now;
          if (now - self._vad.dipSince > VAD.bargeDipMs) self._vad.aboveSince = 0;
        }
      }
      /* --- end-of-turn segmentation for the recorder (fallback) path --- */
      if (self.state === 'listening' && self._recActive) {
        if (micLevel >= VAD.onsetRms) {
          if (!self._vad.speechSince) self._vad.speechSince = now;
          self._vad.lastVoiceAt = now;
        } else if (self._vad.speechSince && now - self._vad.lastVoiceAt >= VAD.endSilenceMs
                   && now - self._vad.speechSince >= VAD.minSpeechMs) {
          self._vad.speechSince = 0;
          self._finishRecorderTurn();
        }
      }
      self._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  };

  /* ---------- listening: SR streaming primary, recorder fallback ------ */
  TwinVoice.prototype._beginListening = function () {
    if (!this.active || this.state === 'thinking') return;
    this._setState('listening');
    var SR = g.SpeechRecognition || g.webkitSpeechRecognition;
    if (SR && !this._recog) this._startSR(SR);
    else if (!SR && !this._recActive) this._startRecorder();
    /* If neither engine exists the call UI still works as text fallback:
       host page shows its composer (see INTEGRATION.md §fallback). */
  };
  TwinVoice.prototype._startSR = function (SR) {
    var self = this;
    var rec = new SR();
    rec.lang = this.lang; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
    var finalText = '';
    rec.onresult = function (ev) {
      var interim = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalText += t; else interim += t;
      }
      self.onTranscript((finalText + interim).trim(), false);
      if (finalText.trim()) {
        /* SR final = end-of-turn signal on this path. Debounce briefly so
           a mid-sentence final doesn't cut the turn: wait one silence
           window with no new result before submitting. */
        clearTimeout(self._srTimer);
        var snapshot = finalText.trim();
        self._srTimer = setTimeout(function () {
          if (self.state !== 'listening') return;
          finalText = '';
          self._submitTurn(snapshot);
        }, 350);
      }
    };
    rec.onerror = function (ev) {
      var err = ev && ev.error;
      self._recog = null;
      if (err === 'not-allowed' || err === 'service-not-allowed') { self.onError('mic-denied'); self.end(); return; }
      if (self.active && self.state === 'listening') setTimeout(function () { self._beginListening(); }, 900);
    };
    rec.onend = function () {
      self._recog = null;
      if (self.active && self.state === 'listening' && !finalText.trim()) {
        setTimeout(function () { if (self.active && self.state === 'listening') self._beginListening(); }, 300);
      }
    };
    this._recog = rec;
    try { rec.start(); } catch (e) { this._recog = null; }
  };
  TwinVoice.prototype._startRecorder = function () {
    var self = this;
    if (!this._micStream || typeof MediaRecorder === 'undefined') { this.onError('no-asr-engine'); return; }
    var mime = '';
    ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].forEach(function (m) {
      if (!mime && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) mime = m;
    });
    var mr = new MediaRecorder(this._micStream, mime ? { mimeType: mime } : undefined);
    this._recChunks = [];
    mr.ondataavailable = function (e) { if (e.data && e.data.size) self._recChunks.push(e.data); };
    mr.onstop = function () { self._recActive = false; };
    this._recorder = mr; this._recActive = true; this._vad.speechSince = 0;
    try { mr.start(250); } catch (e) { this._recActive = false; }
  };
  TwinVoice.prototype._finishRecorderTurn = function () {
    var self = this;
    if (!this._recorder) return;
    var mr = this._recorder; this._recorder = null;
    var t0 = Date.now();
    try { mr.stop(); } catch (e) {}
    setTimeout(function () {
      var blob = new Blob(self._recChunks, { type: mr.mimeType || 'audio/webm' });
      self._setState('thinking');
      self.adapters.transcribeBlob(blob, self.lang).then(function (text) {
        self.metrics.lastAsrMs = Date.now() - t0;
        self._metric('asr-recorder', self.metrics.lastAsrMs, {});
        if (text && text.trim()) { self.onTranscript(text.trim(), true); self._submitTurn(text.trim(), t0); }
        else if (self.active) self._beginListening();
      });
    }, 60);
  };

  /* ---------- turn: converse (Workers AI) -> streamed speech ---------- */
  TwinVoice.prototype._submitTurn = function (text, turnStartAt) {
    var self = this;
    if (!this.active || !text) return;
    this._turnEndAt = Date.now();
    this._setState('thinking');
    if (this._recog) { try { this._recog.stop(); } catch (e) {} this._recog = null; }
    this.history.push({ role: 'user', content: text });
    var tChat = Date.now();
    /* Streamed-token chat->TTS (2026-12-07 latency increment, parity
       record §8(b)): when a streaming converse is bound (host mount passes
       IL.noahAI.converseStream; otherwise it is picked up from the host's
       IL.noahAI directly), each completed sentence enters the TTS queue
       the moment it streams in — TTS of sentence 1 overlaps generation of
       the rest, so the measured 1,088 ms chat leg is on the critical path
       only up to the first sentence. Workers AI only (worker-side stream
       handler). No streaming binding -> the original converse path below,
       unchanged. */
    var streamFn = this.converseStream || (g.IL && g.IL.noahAI && g.IL.noahAI.converseStream
      ? function (t, o, cb) { return g.IL.noahAI.converseStream(t, o, cb); } : null);
    if (streamFn) {
      var speaker = self._beginStreamSpeak();
      var streamedAny = false;
      streamFn(text, { voice: true }, function (sentence) {
        streamedAny = true;
        speaker.enqueue(sentence);
      }).then(function (out) {
        self.metrics.lastChatMs = Date.now() - tChat;
        self._metric('chat-workers-ai', self.metrics.lastChatMs, { model: out && out.model || null, streamed: true });
        var reply = (out && out.reply) ? String(out.reply) : '';
        if (!reply) { speaker.finish(null); if (self.active) self._beginListening(); return; }
        self.history.push({ role: 'assistant', content: reply });
        if (self.history.length > 40) self.history = self.history.slice(-40);
        self.metrics.turns++;
        try { self.onReply(reply); } catch (e) {}
        if (!self.active) { speaker.finish(null); return; }
        /* If nothing streamed (host fell back internally), finish()
           enqueues the full reply — identical to the pre-stream speak. */
        return speaker.finish(streamedAny ? null : reply);
      }).then(function () {
        if (self.active && self.state !== 'listening') self._beginListening();
      }).catch(function (err) {
        speaker.finish(null);
        self.onError('converse-failed: ' + ((err && err.message) || err));
        if (self.active) self._beginListening();
      });
      return;
    }
    var converse = this.converse || function (t) {
      if (g.IL && g.IL.noahAI && g.IL.noahAI.converse) return g.IL.noahAI.converse(t, { voice: true });
      return Promise.reject(new Error('no converse route bound'));
    };
    converse(text, { voice: true }).then(function (out) {
      self.metrics.lastChatMs = Date.now() - tChat;
      self._metric('chat-workers-ai', self.metrics.lastChatMs, { model: out && out.model || null });
      var reply = (out && out.reply) ? String(out.reply) : '';
      if (!reply) { if (self.active) self._beginListening(); return; }
      self.history.push({ role: 'assistant', content: reply });
      if (self.history.length > 40) self.history = self.history.slice(-40);
      self.metrics.turns++;
      try { self.onReply(reply); } catch (e) {}
      if (!self.active) return;
      return self.speak(reply);
    }).then(function () {
      if (self.active && self.state !== 'listening') self._beginListening();
    }).catch(function (err) {
      self.onError('converse-failed: ' + ((err && err.message) || err));
      if (self.active) self._beginListening();
    });
  };

  /* ---------- speech playback: sentence-streamed, analyser-driven ---- */
  TwinVoice.prototype.speak = function (text) {
    var self = this;
    var chunks = splitChunks(text);
    if (!chunks.length) return Promise.resolve();
    this._gen++; var gen = this._gen;
    this._setState('speaking');
    var profile = VOICES[this.twin].profile; // eslint-disable-line no-unused-vars
    var fetches = chunks.map(function (c) {
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      if (ctl) self._ctls.push(ctl);
      return self.adapters.ttsFetch(c, self, ctl).catch(function () { return null; });
    });
    var firstAudioAt = null;
    var chain = Promise.resolve(); var failed = 0;
    chunks.forEach(function (c, i) {
      chain = chain.then(function () {
        if (gen !== self._gen) return;
        return fetches[i].then(function (blob) {
          if (gen !== self._gen) return;
          if (!blob) { failed++; return; }
          if (firstAudioAt === null) {
            firstAudioAt = Date.now();
            self.metrics.lastTtsTtfbMs = firstAudioAt - self._turnEndAt - (self.metrics.lastChatMs || 0);
            self.metrics.lastEndOfTurnToFirstAudioMs = firstAudioAt - self._turnEndAt;
            self._metric('end-of-turn-to-first-audio', self.metrics.lastEndOfTurnToFirstAudioMs,
              { chatMs: self.metrics.lastChatMs, ttsAfterChatMs: self.metrics.lastTtsTtfbMs });
          }
          return self._playBlob(blob, gen);
        });
      });
    });
    return chain.then(function () {
      if (gen === self._gen) {
        self._setLevel(0);
        if (failed === chunks.length) self._browserSpeak(text); // last resort only
        self._setState('listening');
      }
    });
  };
  /* ---------- streamed speech: TTS queue fed sentence-by-sentence ----
     Same playback discipline as speak() (prefetched chunk fetches, strict
     order, generation-counter barge-in cancellation, first-audio metrics),
     except chunks arrive incrementally from the chat stream instead of
     from a completed reply. enqueue() may be called any number of times
     before finish(); finish(fallbackText) enqueues fallbackText only if
     nothing ever streamed, then resolves when the queue drains. */
  TwinVoice.prototype._beginStreamSpeak = function () {
    var self = this;
    this._gen++; var gen = this._gen;
    var chain = Promise.resolve();
    var fetches = []; var total = 0; var failed = 0; var firstAudioAt = null; var speaking = false;
    function enqueue(text) {
      splitChunks(text).forEach(function (c) {
        if (!speaking) { speaking = true; self._setState('speaking'); }
        total++;
        var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        if (ctl) self._ctls.push(ctl);
        var f = self.adapters.ttsFetch(c, self, ctl).catch(function () { return null; });
        fetches.push(f);
        var idx = fetches.length - 1;
        chain = chain.then(function () {
          if (gen !== self._gen) return;
          return fetches[idx].then(function (blob) {
            if (gen !== self._gen) return;
            if (!blob) { failed++; return; }
            if (firstAudioAt === null) {
              firstAudioAt = Date.now();
              self.metrics.lastTtsTtfbMs = firstAudioAt - self._turnEndAt - (self.metrics.lastChatMs || 0);
              self.metrics.lastEndOfTurnToFirstAudioMs = firstAudioAt - self._turnEndAt;
              self._metric('end-of-turn-to-first-audio', self.metrics.lastEndOfTurnToFirstAudioMs,
                { chatMs: self.metrics.lastChatMs, ttsAfterChatMs: self.metrics.lastTtsTtfbMs, streamed: true });
            }
            return self._playBlob(blob, gen);
          });
        });
      });
    }
    return {
      enqueue: enqueue,
      finish: function (fallbackText) {
        if (fallbackText && total === 0) enqueue(fallbackText);
        return chain.then(function () {
          if (gen === self._gen) {
            self._setLevel(0);
            if (total > 0 && failed === total && fallbackText) self._browserSpeak(fallbackText); // last resort only
            self._setState('listening');
          }
        });
      }
    };
  };
  TwinVoice.prototype._playBlob = function (blob, gen) {
    var self = this;
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(blob);
      var a = new Audio(url);
      self._audios.push(a);
      /* Route through WebAudio: analyser feeds TwinAvatar.setLevel;
         ILSpatial.out(ctx) is the HRTF stage when il-spatial.js is live,
         else straight to destination (fail-open, same as il-spatial). */
      try {
        var AC = g.AudioContext || g.webkitAudioContext;
        if (AC) {
          if (!self._ctx) self._ctx = new AC();
          if (self._ctx.state === 'suspended') self._ctx.resume();
          var srcNode = self._ctx.createMediaElementSource(a);
          self._ttsAnalyser = self._ctx.createAnalyser();
          self._ttsAnalyser.fftSize = 2048;
          var dest = (g.ILSpatial && g.ILSpatial.out) ? g.ILSpatial.out(self._ctx) : self._ctx.destination;
          srcNode.connect(self._ttsAnalyser); self._ttsAnalyser.connect(dest);
          var buf = new Float32Array(self._ttsAnalyser.fftSize);
          var drive = function () {
            if (gen !== self._gen || a.paused || a.ended) { self._setLevel(0); return; }
            self._setLevel(Math.min(1, self._rms(self._ttsAnalyser, buf) * 3.2));
            requestAnimationFrame(drive);
          };
          requestAnimationFrame(drive);
        }
      } catch (e) { /* native output path stands (fail-open) */ }
      var done = false;
      function fin() { if (done) return; done = true; try { URL.revokeObjectURL(url); } catch (e) {} resolve(); }
      a.onended = fin; a.onerror = fin;
      setTimeout(fin, 120000); /* safety net only; onended is the real settle */
      var p = a.play(); if (p && p.catch) p.catch(fin);
    });
  };
  TwinVoice.prototype._browserSpeak = function (text) {
    try {
      if (!('speechSynthesis' in g)) return;
      var v = VOICES[this.twin];
      var u = new SpeechSynthesisUtterance(cleanForSpeech(text).slice(0, 1200));
      u.lang = this.lang;
      var vs = g.speechSynthesis.getVoices();
      for (var i = 0; i < vs.length; i++) {
        var nm = (vs[i].name || '').toLowerCase();
        /* Gender gate applies to the fallback too: only pick a voice whose
           catalog name is known for the twin's gender family; else default. */
        if (v.gender === 'male' && /(david|daniel|george|guy|christopher|eric|brian)/.test(nm)) { u.voice = vs[i]; break; }
        if (v.gender === 'female' && /(zira|samantha|emma|aria|jenny|matilda|bella)/.test(nm)) { u.voice = vs[i]; break; }
      }
      g.speechSynthesis.speak(u);
    } catch (e) {}
  };
  TwinVoice.prototype.stopPlayback = function () {
    this._gen++;
    this._ctls.forEach(function (c) { try { c.abort(); } catch (e) {} }); this._ctls = [];
    this._audios.forEach(function (a) { try { a.pause(); } catch (e) {} }); this._audios = [];
    try { if ('speechSynthesis' in g) g.speechSynthesis.cancel(); } catch (e) {}
    this._setLevel(0);
  };

  /* ---------- call lifecycle: ONE tap in, end/mute only --------------- */
  TwinVoice.prototype.start = function () {
    var self = this;
    if (this.active) return Promise.resolve(true);
    this.active = true;
    return this.warmup().then(function () { return self._openMic(); }).then(function (ok) {
      if (!ok) { self.onError('mic-unavailable'); /* text fallback: host keeps composer */ }
      if (self._ctx && self._ctx.state === 'suspended') self._ctx.resume();
      self._beginListening();
      return ok;
    });
  };
  TwinVoice.prototype.setMuted = function (m) {
    this.muted = !!m;
    if (this._micStream) this._micStream.getAudioTracks().forEach(function (t) { t.enabled = !m; });
  };
  TwinVoice.prototype.end = function () {
    this.active = false;
    this.stopPlayback();
    if (this._recog) { try { this._recog.stop(); } catch (e) {} this._recog = null; }
    if (this._recorder) { try { this._recorder.stop(); } catch (e) {} this._recorder = null; }
    if (this._micStream) { this._micStream.getTracks().forEach(function (t) { t.stop(); }); this._micStream = null; }
    cancelAnimationFrame(this._raf);
    this._setLevel(0); this._setState('idle');
  };
  /* Accessibility fallback ONLY — never required by the primary flow. */
  TwinVoice.prototype.pushToTalkStart = function () { if (!this.active) return this.start(); this._beginListening(); };
  TwinVoice.prototype.pushToTalkStop = function () {
    if (this._recActive) this._finishRecorderTurn();
    else if (this._recog) { try { this._recog.stop(); } catch (e) {} }
  };

  g.TwinVoice = TwinVoice;
})(window);
