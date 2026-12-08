/* =====================================================================
 * Interstitium Labs — Noah AI Persona & Voice Expansion (2026-10-09)
 *
 * Adds to the Noah AI widget (patches noah-ai.js + noah-voice.js at runtime):
 *
 *  1. TWIN SWITCHER — Noah / Genesis face buttons. Sets the tutor in
 *     il-noah-profile, driving the widget faces, the AI identity, and all
 *     twin-aware labels. (2026-10-11 audit: replaced the old procedural
 *     avatar picker, which wrote legacy avatar ids that clobbered the
 *     Genesis twin selection — a twin-parity break — and the Persona
 *     selector, whose `persona` param is honored by no backend path.)
 *
 *  2. VOICE SELECTOR — lists browser speechSynthesis voices with descriptive
 *     labels (Scholar, Narrator, Guide, Sage, Spark). Each persona maps to
 *     a preferred voice profile (rate/pitch/voice).
 *
 *  3. TWIN SWITCHER + ACCENT — the twin faces (Noah / Genesis) plus accent
 *     colors. Writes il-noah-profile; twin parity is never broken.
 *
 *  4. ADAPTIVE VOICE TECH —
 *     - Adaptive speech rate: analyzes text complexity, slows for dense
 *       technical content, speeds for casual conversation.
 *     - Emotion-aware TTS: detects encouraging vs. serious vs. playful tone,
 *       adjusts pitch and rate accordingly.
 *     - Lip-sync: drives avatar "speaking" state via speechSynthesis
 *       boundary events for word-level sync.
 *
 * Loads after noah-voice.js. Patches the widget DOM at build time.
 * Does NOT modify noah-ai.js or noah-voice.js directly.
 * ===================================================================== */
(function (g) {
  'use strict';

  var PERSONA_CSS = [
    '#noah-panel .noah-voice-row{display:flex;gap:8px;padding:8px 14px;border-bottom:1px solid rgba(255,255,255,.06);',
    'background:rgba(0,0,0,.25);align-items:center;}',
    '#noah-panel .noah-voice-select{flex:1;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);',
    'border-radius:8px;color:#dbe4ee;font-size:11.5px;padding:5px 8px;min-width:120px;}',
    '#noah-panel .noah-voice-select option{background:#0d141d;color:#dbe4ee;}',
    '.noah-persona-label{font-size:10px;color:#7d8ea3;letter-spacing:.08em;text-transform:uppercase;}',
    '#noah-panel .noah-avatar-row{display:flex;gap:6px;padding:8px 14px;border-bottom:1px solid rgba(255,255,255,.06);',
    'background:rgba(0,0,0,.2);align-items:center;flex-wrap:wrap;}',
    '.noah-avatar-opt{width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.15);',
    'cursor:pointer;padding:0;background:rgba(255,255,255,.04);display:flex;align-items:center;justify-content:center;',
    'font-size:16px;transition:border-color .2s;}',
    '.noah-avatar-opt:hover{border-color:rgba(34,211,238,.5);}',
    '.noah-avatar-opt.active{border-color:#d4af37;box-shadow:0 0 8px rgba(212,175,55,.4);}',
    '.noah-accent-opt{width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.2);',
    'cursor:pointer;padding:0;}',
    '.noah-accent-opt.active{border-color:#fff;box-shadow:0 0 6px rgba(255,255,255,.5);}',
    '.noah-outfit-opt{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.18);border-radius:999px;',
    'color:#dbe4ee;font-size:11.5px;padding:6px 11px;cursor:pointer;min-height:32px;}',
    '.noah-outfit-opt:hover{border-color:rgba(34,211,238,.5);}',
    '.noah-outfit-opt.active{border-color:var(--il-muse-accent,#d4af37);color:#f2e8c9;',
    'box-shadow:0 0 8px rgba(212,175,55,.35);}',
    '.noah-twin-opt img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;}',
    '#noah-adaptive-note{font-size:10px;color:#5a6b7d;padding:4px 14px;text-align:center;}',
  ].join('\n');

  /* ---------- Persona definitions (must match backend NOAH_PERSONAS) ---------- */

  var PERSONAS = {
    visionary:   { label: 'Visionary',   icon: '🔭', voice: { rate: 1.05, pitch: 1.0  }, avatar: 'sigil',  accent: 'gold'    },
    engineer:    { label: 'Engineer',    icon: '⚙️', voice: { rate: 0.95, pitch: 0.9  }, avatar: 'orrery', accent: 'cyan'    },
    philosopher: { label: 'Philosopher', icon: '🏛️', voice: { rate: 0.85, pitch: 0.85 }, avatar: 'monas',  accent: 'violet'  },
    mentor:      { label: 'Mentor',      icon: '🌱', voice: { rate: 0.95, pitch: 1.1  }, avatar: 'wisp',   accent: 'emerald' },
    trickster:   { label: 'Trickster',   icon: '🃏', voice: { rate: 1.15, pitch: 1.2  }, avatar: 'sigil',  accent: 'cyan'    },
    companion:   { label: 'Companion',   icon: '🎧', voice: { rate: 1.0,  pitch: 1.0  }, avatar: 'operator', accent: 'cyan'  },
  };
  var PERSONA_ORDER = ['companion', 'visionary', 'engineer', 'philosopher', 'mentor', 'trickster'];

  var AVATARS = {
    monas:    { label: 'Monas',    icon: '💠' },
    orrery:   { label: 'Orrery',   icon: '🪐' },
    sigil:    { label: 'Sigil',    icon: '✨' },
    wisp:     { label: 'Wisp',     icon: '🌌' },
    operator: { label: 'Operator', icon: '🎧' },
  };
  var ACCENTS = {
    cyan:    { label: 'Cyan',    css: '#5EEAD4' },
    gold:    { label: 'Gold',    css: '#c9a227' },
    violet:  { label: 'Violet',  css: '#A78BFA' },
    emerald: { label: 'Emerald', css: '#34D399' },
  };

  /* Voice profiles — descriptive labels, NOT named after real people.
     All mapped to natural, human-like voices. Robotic/synthetic voices
     are excluded by the pickBestVoice() filter below. */
  var VOICE_PROFILES = [
    { id: 'scholar',  label: 'Scholar 📖',  desc: 'Measured, precise — Athena', rate: 0.92, pitch: 0.95, ttsVoice: 'avocado_v2:MAI_01' },
    { id: 'narrator', label: 'Narrator 🎙️', desc: 'Warm, engaging — Zeus',     rate: 1.0,  pitch: 1.0,  ttsVoice: 'avocado_v2:MAI_03' },
    { id: 'guide',    label: 'Guide 🧭',    desc: 'Clear, encouraging — Luna', rate: 1.0,  pitch: 1.1,  ttsVoice: 'avocado_v2:MAI_01' },
    { id: 'sage',     label: 'Sage 🦉',     desc: 'Deep, contemplative — Apollo', rate: 0.85, pitch: 0.8, ttsVoice: 'avocado_v2:MAI_03' },
    { id: 'spark',    label: 'Spark ⚡',    desc: 'Energetic, quick — Mars',   rate: 1.15, pitch: 1.15, ttsVoice: 'avocado_v2:MAI_01' },
  ];

  /* Server-side TTS voice IDs ranked by naturalness (per skill docs).
     MAI_01 (Warm) and MAI_03 (Smooth) are the recommended production-quality set. */
  var TTS_VOICE_RANKING = [
    'avocado_v2:MAI_01',  // Warm — most natural
    'avocado_v2:MAI_03',  // Smooth — most natural
    'avocado_v2:rumi',
    'avocado_v2:chip',
    'avocado_v2:briggs',
  ];

  var state = {
    persona: 'companion',
    voiceProfile: 'narrator',
    browserVoice: null, // actual SpeechSynthesisVoice
    avatar: 'sigil',
    accent: 'gold',
    personas: [], // fetched from /api/noah/models
  };

  /* ---------- Adaptive speech analysis ---------- */

  /**
   * Analyze text complexity to determine optimal speech rate.
   * Dense technical content -> slower. Casual conversation -> faster.
   * Returns rate multiplier 0.8 - 1.2.
   */
  function analyzeComplexity(text) {
    var t = String(text || '');
    if (!t.length) return 1.0;

    var words = t.split(/\s+/).length;
    var sentences = Math.max(t.split(/[.!?]+/).length, 1);
    var avgWordsPerSentence = words / sentences;

    // Technical indicators
    var techTerms = (t.match(/\b(function|class|interface|algorithm|quantum|neural|tensor|api|sdk|framework|protocol|encryption|async|await|promise|callback|recursion|polymorphism|encapsulation)\b/gi) || []).length;
    var codeBlocks = (t.match(/```/g) || []).length / 2;
    var numbers = (t.match(/\d+/g) || []).length;

    var complexity = 0;
    if (avgWordsPerSentence > 20) complexity += 0.3;
    if (avgWordsPerSentence > 30) complexity += 0.2;
    if (techTerms > 5) complexity += 0.3;
    if (codeBlocks > 0) complexity += 0.4;
    if (numbers > 10) complexity += 0.2;

    // Map complexity 0-1.5 to rate 1.15 (simple) -> 0.8 (complex)
    var rate = 1.15 - (Math.min(complexity, 1.5) * 0.23);
    return Math.max(0.8, Math.min(1.15, rate));
  }

  /**
   * Detect emotional tone for TTS adjustment.
   * Returns { pitch: multiplier, rate: multiplier, label }
   */
  function detectEmotion(text) {
    var t = String(text || '').toLowerCase();

    var encouraging = (t.match(/\b(great|excellent|amazing|wonderful|proud|celebrate|success|achieve|interactive-math-science-computing|fantastic|congratulations)\b/g) || []).length;
    var serious = (t.match(/\b(critical|urgent|warning|danger|risk|failure|error|breach|vulnerability|threat|caution)\b/g) || []).length;
    var playful = (t.match(/\b(ha|haha|funny|joke|playful|absurd|ridiculous|hilarious|whimsical)\b/g) || []).length;
    var questioning = (t.match(/\?/g) || []).length;

    if (encouraging >= 2) return { pitch: 1.15, rate: 1.05, label: 'encouraging' };
    if (serious >= 2)     return { pitch: 0.9,  rate: 0.9,  label: 'serious' };
    if (playful >= 2)     return { pitch: 1.2,  rate: 1.1,  label: 'playful' };
    if (questioning >= 3) return { pitch: 1.1,  rate: 0.95, label: 'inquiring' };
    return { pitch: 1.0, rate: 1.0, label: 'neutral' };
  }

  /* ---------- Server-side TTS (5 genuinely distinct voices) ----------
     POST /api/noah/tts -> audio/mpeg. Tries the server first; falls back
     to browser speechSynthesis only if the server fails. */
  var serverAudio = null;
  var serverTtsFailed = false; // latch: stop hammering a dead endpoint

  /* ---------- Streaming state (EA-15 V-09) ----------
     The server-TTS path streams sentence-by-sentence (see
     serverSpeakAsync below). streamGen is a generation counter in the
     style of the mock-interview engine: bumping it cancels the whole
     stream — in-flight fetches abort, queued chunks never play, the
     current clip pauses mid-sentence. That is the barge-in / mute /
     supersede mechanism for every surface on this bridge. */
  var streamGen = 0;
  var streamBusyGens = {};  // generations between stream start and chain settle
  var streamCtls = [];  // AbortControllers of in-flight chunk fetches
  var streamUrls = [];  // object URLs awaiting revoke

  /* ---------- Single-playback guarantee (EA-15 remainder, item 5) ----------
     EVERY Audio element the stream creates is tracked in liveAudios
     from construction until it ends, errors, or is stopped — the old
     code tracked only the latest element in `serverAudio`, so an
     element whose play() outlived a supersede (or whose safety timer
     resolved the chain early) could keep sounding underneath the next
     stream: two clips at once, heard as duplicate speech. Rules now:
     (1) a new play() pauses every other live element first;
     (2) stopServerAudio pauses ALL live elements, not just the latest;
     (3) a clip's safety timer, on expiry, PAUSES its own element
     (truncate — never overlap); (4) pacing waits are registered and
     flushed by stop so a barged stream unwinds immediately instead of
     sleeping out its pause. */
  var liveAudios = [];
  var streamWaits = []; // pending pacing waits {id, resolve}
  function trackAudio(a) { if (liveAudios.indexOf(a) === -1) liveAudios.push(a); }
  function untrackAudio(a) { var i = liveAudios.indexOf(a); if (i >= 0) liveAudios.splice(i, 1); }
  function streamWait(ms) {
    return new Promise(function (resolve) {
      var rec = { id: 0, resolve: resolve };
      rec.id = setTimeout(function () {
        var i = streamWaits.indexOf(rec); if (i >= 0) streamWaits.splice(i, 1);
        resolve();
      }, ms);
      streamWaits.push(rec);
    });
  }
  function flushWaits() {
    streamWaits.slice().forEach(function (rec) {
      try { clearTimeout(rec.id); } catch (e) {}
      var i = streamWaits.indexOf(rec); if (i >= 0) streamWaits.splice(i, 1);
      try { rec.resolve(); } catch (e) {}
    });
  }

  function stopServerAudio() {
    streamGen++;
    try { streamCtls.forEach(function (c) { try { c.abort(); } catch (e) {} }); } catch (e) {}
    streamCtls = [];
    flushWaits();
    try {
      var els = liveAudios.slice();
      liveAudios = [];
      els.forEach(function (a) {
        try { a.pause(); } catch (e) {}
        /* pause() alone never fires onended — settle the play promise
           explicitly so the stream chain unwinds immediately. */
        if (a._ilDone) { try { a._ilDone(); } catch (e) {} }
      });
      serverAudio = null;
    } catch (e) {}
    try { streamUrls.forEach(function (u) { try { (g.URL || window.URL).revokeObjectURL(u); } catch (e) {} }); } catch (e) {}
    streamUrls = [];
    setAvatarState('idle');
  }

  /* ---------- Per-twin voice binding (SPEC-VOCAL §2.4, EA-15 V-09) ----------
     Noah speaks with the narrator profile (Kokoro am_michael; Aura-2
     zeus). Genesis speaks with the guide profile (Kokoro bf_emma;
     Aura-2 luna) — a female voice on BOTH backends. af_heart (the
     'spark' profile) is deliberately NOT her default: its Aura-2
     fall-through speaker is 'mars', a male voice, so Genesis would
     change sex whenever the Kokoro backend is down. A profile the
     user explicitly picked in the voice selector (persisted as
     'noah-voice-profile') always overrides the twin default. */
  var TWIN_VOICE_DEFAULTS = { noah: 'narrator', genesis: 'guide' };

  function userChoseVoiceProfile() {
    try { return !!localStorage.getItem('noah-voice-profile'); } catch (e) { return false; }
  }

  function effectiveVoiceProfile() {
    if (userChoseVoiceProfile()) return state.voiceProfile || 'narrator';
    return TWIN_VOICE_DEFAULTS[currentTutor()] || state.voiceProfile || 'narrator';
  }

  function applyTwinVoiceDefault() {
    if (userChoseVoiceProfile()) return;
    var p = TWIN_VOICE_DEFAULTS[currentTutor()];
    if (p && state.voiceProfile !== p) { state.voiceProfile = p; syncVoiceSelect(); }
  }

  /* ---------- User voice options (owner order 2026-11-06) ----------
     Language × character × gender, user-selectable in the widget
     drawer (picker built in patch()). Mirror of the worker's
     TWIN_VOICE_REGISTRY (docs/_worker.js) — the worker re-validates
     every field against its own registry, so this mirror only shapes
     the UI and the request; it is never trusted. ONLY
     documentation-verified ElevenLabs IDs are pinned (Brian/Matilda);
     the Spanish (Dominican) cells were pinned 2026-11-13 (owner
     order, Plaza Spanish Voice Fold): male = Chaer, female =
     Crystal — matching the worker registry. Spec:
     elevenlabs-integration-20261030/USER-VOICE-OPTIONS-SPEC.md. */
  var TWIN_VOICE_OPTIONS = {
    languages: [
      { id: 'en', label: 'English', bcp47: 'en-US' },
      { id: 'es', label: 'Español', bcp47: 'es-ES' },
    ],
    entries: [
      { lang: 'en', gender: 'male',   name: 'Brian',   elevenlabs: 'nPczCjzI2devNBz1zQrb' },
      { lang: 'en', gender: 'female', name: 'Matilda', elevenlabs: 'XrExE9yKIg1WjnnlVkGX' },
      { lang: 'es', gender: 'male',   name: 'Chaer',   elevenlabs: '6yJbRCDgjQDmHJ6NrRYG' }, // Dominican — PINNED-OWNER-20261113
      { lang: 'es', gender: 'female', name: 'Crystal', elevenlabs: 'dfbit8KZwSN0OJGuj7pq' }, // Dominican — PINNED-OWNER-20261113
    ],
  };
  var VOICE_OPTIONS_KEY = 'il-twin-voice-options';
  function voiceOptions() {
    var o = { lang: null, gender: null };
    try {
      var raw = localStorage.getItem(VOICE_OPTIONS_KEY);
      if (raw) { var p = JSON.parse(raw); if (p) { o.lang = p.lang || null; o.gender = p.gender || null; } }
    } catch (e) {}
    if (o.lang !== 'en' && o.lang !== 'es') o.lang = (speechLang().toLowerCase().indexOf('es') === 0) ? 'es' : 'en';
    if (o.gender !== 'male' && o.gender !== 'female') o.gender = currentTutor() === 'genesis' ? 'female' : 'male';
    return o;
  }
  function saveVoiceOptions(o) {
    try { localStorage.setItem(VOICE_OPTIONS_KEY, JSON.stringify({ lang: o.lang, gender: o.gender })); } catch (e) {}
    /* Language also lands in the shared voice-lang key so speechLang()
       (browser fallback + STT) follows the same choice. */
    try { localStorage.setItem('noah-voice-lang', o.lang === 'es' ? 'es-ES' : 'en-US'); } catch (e) {}
  }
  function voiceOptionEntry(lang, gender) {
    for (var i = 0; i < TWIN_VOICE_OPTIONS.entries.length; i++) {
      var e = TWIN_VOICE_OPTIONS.entries[i];
      if (e.lang === lang && e.gender === gender) return e;
    }
    return null;
  }

  /* Adaptive rate for the server path: the same complexity × emotion
     analysis the browser path uses, clamped to the band Kokoro renders
     naturally. Sent as the request's speed — Kokoro honors it
     natively. No SSML is faked anywhere: Kokoro has none. */
  function adaptiveSpeed(text) {
    var s = analyzeComplexity(text) * detectEmotion(text).rate;
    return Math.max(0.85, Math.min(1.12, Math.round(s * 100) / 100));
  }

  /* Sentence-aware chunking (ported from the mock-interview engine,
     the estate's reference streaming loop): clean for speech, split
     at sentence boundaries, accumulate to <=300-char chunks so the
     first clip synthesizes fast; an over-long sentence is cut at a
     clause/word boundary instead of blocking the stream.

     PAUSE SHAPING (EA-15 remainder, item 2 — the honest equivalent of
     in-clip SSML pauses, which Kokoro cannot honor): pause markers in
     the tutor text become REAL timed silence in the playback chain —
     each returned chunk is {t, pause} and the player waits `pause` ms
     after the chunk's clip ends before starting the next one.
       [pause] / [pause=1200]  explicit break (default 900 ms, clamp 150–2500)
       … or ...                650 ms (trailing thought)
       — or – (dash break)     400 ms (a beat)
     Any other boundary keeps the standard 140 ms pacing. Emphasis is
     NOT shaped here: Kokoro exposes no emphasis lever — the only real
     one is per-chunk speed (adaptiveSpeed), and nothing else is faked.

     FIRST-CHUNK SHRINK (item 4): when a reply has more than one chunk,
     the first is capped at ~150 chars (clause/word boundary) so
     time-to-first-audio is bounded by a short synthesis, not a full
     300-char sentence. */
  var PAUSE_DEFAULT = 140, PAUSE_ELLIPSIS = 650, PAUSE_DASH = 400, PAUSE_EXPLICIT = 900;
  var FIRST_CHUNK_CAP = 150;
  function splitSpeechChunks(text) {
    var clean = String(text || '')
      .replace(/```[\s\S]*?```/g, ' code block ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 2000);
    if (!clean) return [];
    /* Extract pause markers into segment boundaries BEFORE the
       sentence split: sentinel \u0001<ms>\u0002 between segments. The
       marker glyphs themselves never reach the TTS text (an ellipsis
       becomes the sentence's closing period; a dash becomes a clause
       comma at the segment tail). */
    var marked = clean
      .replace(/\[pause(?:\s*=\s*(\d{2,4}))?\]/gi, function (m, n) {
        var ms = n ? Math.max(150, Math.min(2500, parseInt(n, 10))) : PAUSE_EXPLICIT;
        return '\u0001' + ms + '\u0002';
      })
      .replace(/\.\.\.|…/g, '.\u0001' + PAUSE_ELLIPSIS + '\u0002')
      /* Dash = a beat only when it breaks a sentence (whitespace on at
         least one side) — a space-less en dash is a range (10–12) and
         is left for the voice to read as written. */
      .replace(/\s+[—–]\s*|\s*[—–]\s+/g, ', \u0001' + PAUSE_DASH + '\u0002');
    var segs = marked.split(/\u0001(\d+)\u0002/); // [text, ms, text, ms, ...]
    var out = [];
    var pendingPause = 0;
    for (var s = 0; s < segs.length; s += 2) {
      var segText = (segs[s] || '').trim();
      var segPause = (s + 1 < segs.length) ? parseInt(segs[s + 1], 10) : PAUSE_DEFAULT;
      if (!segText) {
        /* A marker at the very start / doubled markers: fold its pause
           onto the previous chunk rather than dropping the silence. */
        if (out.length) out[out.length - 1].pause = Math.max(out[out.length - 1].pause, segPause);
        continue;
      }
      var parts = segText.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [segText];
      var chunks = [], cur = '';
      parts.forEach(function (p) {
        if (cur && (cur + p).length > 300) { chunks.push(cur.trim()); cur = ''; }
        cur += p;
      });
      if (cur.trim()) chunks.push(cur.trim());
      var segOut = [];
      chunks.forEach(function (c) {
        while (c.length > 300) {
          var cut = c.lastIndexOf(', ', 300);
          if (cut < 120) cut = c.lastIndexOf(' ', 300);
          if (cut < 120) cut = 300;
          segOut.push(c.slice(0, cut).trim());
          c = c.slice(cut).trim();
        }
        if (c) segOut.push(c);
      });
      segOut.forEach(function (t, i) {
        var p = (i === segOut.length - 1) ? Math.max(PAUSE_DEFAULT, segPause) : PAUSE_DEFAULT;
        if (!/[A-Za-z0-9\u00C0-\u024F]/.test(t)) {
          /* Punctuation-only fragment (e.g. a leading ellipsis leaves a
             bare "."): never worth a synthesis — fold its pause onto
             the previous chunk, or hold it for the next real one. */
          if (out.length) out[out.length - 1].pause = Math.max(out[out.length - 1].pause, p);
          else pendingPause = Math.max(pendingPause, p);
          return;
        }
        if (pendingPause) { p = Math.max(p, pendingPause); pendingPause = 0; }
        out.push({ t: t, pause: p });
      });
    }
    if (!out.length) return [{ t: clean, pause: PAUSE_DEFAULT }];
    /* First-chunk shrink: split an over-cap first chunk at a clause /
       word boundary; the tail keeps the original boundary pause only
       when it stays its own chunk (merging forward would erase a
       marker pause, so merge only across a default boundary). */
    if (out.length > 1 && out[0].t.length > FIRST_CHUNK_CAP) {
      var first = out[0].t;
      var cut = first.lastIndexOf(', ', FIRST_CHUNK_CAP);
      if (cut < 60) cut = first.lastIndexOf(' ', FIRST_CHUNK_CAP);
      if (cut >= 60) {
        var head = first.slice(0, cut).trim();
        var tail = first.slice(cut).replace(/^,\s*/, '').trim();
        var tailPause = out[0].pause;
        out[0] = { t: head, pause: PAUSE_DEFAULT };
        if (tailPause === PAUSE_DEFAULT && (tail + ' ' + out[1].t).length <= 300) {
          out[1] = { t: tail + ' ' + out[1].t, pause: out[1].pause };
        } else {
          out.splice(1, 0, { t: tail, pause: tailPause });
        }
      }
    }
    return out;
  }

  /* Voice language (FQ-32, 2026-10-30): the shared resolver lives in
     noah-voice.js (IL.noahVoice.speechLang); mirror its rule here for
     the window before that module lands. Sent on every TTS request —
     the worker/Kokoro path maps profile+lang to the twin's voice in
     that language (Spanish today); the browser fallback below honors
     it via utterance lang + a language-matched OS voice. */
  function speechLang() {
    try {
      var nv = g.IL && g.IL.noahVoice;
      if (nv && typeof nv.speechLang === 'function') return nv.speechLang();
    } catch (e) {}
    try {
      var v = localStorage.getItem('noah-voice-lang');
      if (v === 'es-ES' || v === 'en-US') return v;
      var il = localStorage.getItem('il.lang');
      if (il && String(il).toLowerCase().indexOf('es') === 0) return 'es-ES';
    } catch (e) {}
    return 'en-US';
  }
  function pickLangVoice(prefix) {
    if (!('speechSynthesis' in g)) return null;
    try {
      var vs = g.speechSynthesis.getVoices();
      for (var i = 0; i < vs.length; i++) {
        if (vs[i].lang && vs[i].lang.toLowerCase().indexOf(prefix) === 0) return vs[i];
      }
    } catch (e) {}
    return null;
  }

  function fetchChunkUrl(text, profile, speed, gen) {
    var ctl = new AbortController();
    streamCtls.push(ctl);
    var timeout = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 25000);
    /* Voice options (2026-11-06): the user's language × character ×
       gender selection rides every chunk request. character is the
       live twin at send time (page/tutor authority, FQ-36); gender
       comes from the persisted picker choice; voice_id is sent only
       when the mirrored registry pins a verified ElevenLabs ID for
       the cell — the worker allowlist-validates all three regardless. */
    var vo = voiceOptions();
    var voEntry = voiceOptionEntry(vo.lang, vo.gender);
    var ttsBody = { text: text, voice: profile, speed: speed, lang: speechLang(), character: currentTutor(), gender: vo.gender };
    if (voEntry && voEntry.elevenlabs) ttsBody.voice_id = voEntry.elevenlabs;
    return fetch('/api/noah/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ttsBody),
      signal: ctl.signal,
    }).then(function (resp) {
      clearTimeout(timeout);
      if (!resp.ok) throw new Error('tts ' + resp.status);
      return resp.blob();
    }).then(function (blob) {
      if (!blob || blob.size < 800) throw new Error('tts empty');
      var url = (g.URL || window.URL).createObjectURL(blob);
      if (gen === streamGen) streamUrls.push(url);
      return url;
    });
  }

  function playChunkUrl(url, chunkText) {
    /* Resolves TRUE when the clip actually played (or was barged-in
       after starting), FALSE when playback never started — e.g. a
       page-level CSP whose media-src omits blob: rejects the source
       (MEDIA_ERR_SRC_NOT_SUPPORTED) or autoplay is refused. Counting
       a rejected play() as success made voice-out SILENT on those
       surfaces with no fallback; now it feeds the same failure
       accounting as a failed fetch, so an all-failed stream falls
       back to the browser voice instead of playing silence.
       Single-playback guarantee (item 5): the element is tracked in
       liveAudios for its whole life; before it starts, every OTHER
       live element is paused (two clips can never sound at once);
       the safety timer pauses its own element on expiry instead of
       letting the chain advance over a still-sounding clip. */
    return new Promise(function (resolve) {
      var a = new Audio(url);
      trackAudio(a);
      serverAudio = a;
      var done = false;
      var safety = setTimeout(function () {
        try { a.pause(); } catch (e) {}
        fin(true);
      }, Math.max(8000, (chunkText ? chunkText.length : 0) * 200 + 8000));
      function fin(played) {
        if (done) return; done = true;
        clearTimeout(safety);
        untrackAudio(a);
        if (serverAudio === a) serverAudio = null;
        resolve(played !== false);
      }
      a._ilDone = function () { fin(true); }; // stopServerAudio settles playback explicitly (barge-in after start)
      a.onended = function () { fin(true); };
      a.onerror = function () { fin(false); };
      setAvatarState('speaking');
      liveAudios.slice().forEach(function (o) { if (o !== a) { try { o.pause(); } catch (e) {} } });
      var p = a.play();
      if (p && p.catch) p.catch(function () { fin(false); });
    });
  }

  /* Stream-speak: every chunk's fetch starts immediately (prefetch),
     playback chains in order — sentence N plays while N+1 is already
     synthesized or in flight, so speech begins after the FIRST
     sentence instead of the whole reply. Resolves when the stream
     finishes or is cancelled; never rejects. If every chunk fails the
     latch trips and the reply is spoken once by the browser voice. */
  function serverSpeakAsync(text) {
    return new Promise(function (resolve) {
      if (serverTtsFailed || !('fetch' in g)) { browserSpeak(text); resolve(); return; }
      stopServerAudio();
      if ('speechSynthesis' in g) { try { g.speechSynthesis.cancel(); } catch (e) {} }
      var gen = streamGen;
      var chunks = splitSpeechChunks(text);
      if (!chunks.length) { resolve(); return; }
      /* Busy from THIS moment (first synthesis fetch) until the chain
         settles — streamState().live/.playing only see chunks that
         already became Audio elements, so without this flag a stream
         in its synthesis gap looks idle and hands-free listen retries
         stomp it before the first clip exists. */
      streamBusyGens[gen] = true;
      var profile = effectiveVoiceProfile();
      var speed = adaptiveSpeed(text);
      var fetches = chunks.map(function (c) {
        return fetchChunkUrl(c.t, profile, speed, gen).catch(function () { return null; });
      });
      var chain = Promise.resolve();
      var failed = 0;
      chunks.forEach(function (c, i) {
        chain = chain.then(function () {
          if (gen !== streamGen) return; // barged in / muted / superseded
          return fetches[i].then(function (url) {
            if (gen !== streamGen) return;
            if (!url) { failed++; return; }
            return playChunkUrl(url, c.t).then(function (played) {
              if (!played && gen === streamGen) failed++;
              /* Pause shaping (item 2): the silence after this chunk
                 is REAL time in the playback chain — the chunk's
                 marker-derived pause (ellipsis 650 ms, dash 400 ms,
                 [pause] 900 ms / explicit ms), floored at the standard
                 140 ms inter-sentence pacing. streamWait is flushed by
                 stopServerAudio, so a barge-in never sleeps it out. */
              if (gen === streamGen && i < chunks.length - 1) {
                return streamWait(Math.max(PAUSE_DEFAULT, c.pause || 0));
              }
            });
          });
        });
      });
      chain.then(function () {
        delete streamBusyGens[gen];
        if (gen === streamGen) {
          setAvatarState('idle');
          if (failed === chunks.length) {
            serverTtsFailed = true; // don't retry server this session
            browserSpeak(text);      // last-resort fallback, whole reply
          }
        }
        resolve();
      });
    });
  }

  /* Browser-synthesis completion promise (hands-free chaining when the
     server path is latched off): browserSpeak has no end hook, so poll
     the speaking flag. */
  function browserSpeakPromise(text) {
    return new Promise(function (resolve) {
      if (!('speechSynthesis' in g)) { resolve(); return; }
      browserSpeak(text);
      var t0 = Date.now();
      var iv = setInterval(function () {
        var speaking = false;
        try { speaking = g.speechSynthesis.speaking || g.speechSynthesis.pending; } catch (e) {}
        if (!speaking || Date.now() - t0 > 120000) { clearInterval(iv); resolve(); }
      }, 300);
    });
  }

  /* speakPromise(text): the completion-aware entry point — resolves
     when speech actually ends (or is cancelled). Used by hands-free
     chaining so the mic re-opens at the true end of the reply. */
  function speakPromise(text) {
    if (serverTtsFailed || !('fetch' in g)) return browserSpeakPromise(text);
    return serverSpeakAsync(text);
  }

  function serverSpeak(text) {
    if (serverTtsFailed) return false;
    if (!('fetch' in g)) return false;
    serverSpeakAsync(text);
    return true;
  }

  // Expose a stop hook so the widget's mute/stop also silences server audio.
  try {
    g.__noahStopServerAudio = stopServerAudio;
    if (g.IL) g.IL.noahStopServerAudio = stopServerAudio;
  } catch (e) {}

  /* ---------- Enhanced speak with adaptive tech ---------- */

  function adaptiveSpeak(text, baseRate, basePitch) {
    // Prefer server-side TTS (5 distinct natural voices). Fall back to
    // browser speechSynthesis only if the server path fails.
    if (serverSpeak(text)) return;
    browserSpeak(text, baseRate, basePitch);
  }

  function browserSpeak(text, baseRate, basePitch) {
    if (!('speechSynthesis' in g)) return;
    try {
      g.speechSynthesis.cancel();

      var clean = String(text || '')
        .replace(/```[\s\S]*?```/g, ' code block ')
        .replace(/\[pause(?:\s*=\s*\d{2,4})?\]/gi, ' ')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/#{1,6}\s/g, '')
        .replace(/\n{2,}/g, '. ');

      var complexityRate = analyzeComplexity(clean);
      var emotion = detectEmotion(clean);

      var persona = PERSONAS[state.persona] || PERSONAS.companion;
      var voiceProf = VOICE_PROFILES.find(function (v) { return v.id === state.voiceProfile; }) || VOICE_PROFILES[1];

      // Combine: persona base × voice profile × adaptive × emotion
      var finalRate = (baseRate || persona.voice.rate) * voiceProf.rate * complexityRate * emotion.rate;
      var finalPitch = (basePitch || persona.voice.pitch) * voiceProf.pitch * emotion.pitch;

      // Clamp to safe ranges
      finalRate = Math.max(0.5, Math.min(2.0, finalRate));
      finalPitch = Math.max(0.5, Math.min(2.0, finalPitch));

      var u = new SpeechSynthesisUtterance(clean.slice(0, 2000));
      u.rate = finalRate;
      u.pitch = finalPitch;
      /* FQ-32: speak in the session's voice language. The ranked
         browserVoice pool is English-only by design (the selector);
         for another language, a language-matched OS voice (or the
         lang tag alone, which lets the platform choose) is correct —
         an English voice reading Spanish is not. */
      var slang = speechLang();
      u.lang = slang;
      if (slang.toLowerCase().indexOf('en') === 0) {
        if (state.browserVoice) u.voice = state.browserVoice;
      } else {
        var lv = pickLangVoice(slang.slice(0, 2).toLowerCase());
        if (lv) u.voice = lv;
      }

      // Lip-sync: drive avatar speaking state via boundary events
      var avatarCtl = getAvatarCtl();
      u.onstart = function () { setAvatarState('speaking'); };
      u.onend = function () { setAvatarState('idle'); };
      u.onerror = function () { setAvatarState('idle'); };
      // Word-level sync for smoother animation
      u.onboundary = function (e) {
        if (e.name === 'word' && avatarCtl && avatarCtl.pulse) {
          try { avatarCtl.pulse(); } catch (err) {}
        }
      };

      g.speechSynthesis.speak(u);

      // Debug info (visible in console)
      if (g.console && g.console.debug) {
        g.console.debug('[Noah voice] rate=' + finalRate.toFixed(2) +
          ' pitch=' + finalPitch.toFixed(2) +
          ' emotion=' + emotion.label +
          ' complexityRate=' + complexityRate.toFixed(2));
      }
    } catch (e) {}
  }

  function getAvatarCtl() {
    // Try to find the avatar controller from noah-ai.js
    try {
      if (g.IL && g.IL.noahAvatarCtl) return g.IL.noahAvatarCtl;
    } catch (e) {}
    return null;
  }

  function setAvatarState(s) {
    var ctl = getAvatarCtl();
    if (ctl && ctl.setState) {
      try { ctl.setState(s); } catch (e) {}
    }
  }

  /* ---------- Browser voice enumeration ---------- */

  function getBrowserVoices() {
    if (!('speechSynthesis' in g)) return [];
    try {
      return g.speechSynthesis.getVoices().filter(function (v) {
        return v.lang.startsWith('en');
      });
    } catch (e) { return []; }
  }

  function pickBestVoice(voices, profileId) {
    if (!voices.length) return null;

    // EXCLUDE robotic/synthetic-sounding voices
    var roboticPatterns = /robot|synthetic|espeak|festival|flite|pico|svox|eloquence|dectalk/i;
    var natural = voices.filter(function (v) {
      return !roboticPatterns.test(v.name);
    });
    // If all are flagged robotic, fall back to full list (better than silence)
    var pool = natural.length ? natural : voices;

    // Build a ranked list of preferred voices (best first)
    var keywords = ['google us english', 'natural', 'human', 'neural', 'wavenet', 'samantha', 'alex', 'daniel', 'karen', 'moira', 'tessa'];
    var ranked = [];
    // First: keyword matches in priority order
    for (var i = 0; i < keywords.length; i++) {
      var matches = pool.filter(function (v) {
        return v.name.toLowerCase().includes(keywords[i]) && ranked.indexOf(v) === -1;
      });
      ranked = ranked.concat(matches);
    }
    // Then: premium/enhanced
    var premium = pool.filter(function (v) {
      var n = v.name.toLowerCase();
      return (n.includes('premium') || n.includes('enhanced') || n.includes('plus')) && ranked.indexOf(v) === -1;
    });
    ranked = ranked.concat(premium);
    // Then: remaining voices
    pool.forEach(function (v) {
      if (ranked.indexOf(v) === -1) ranked.push(v);
    });

    // Distribute different voices to different profiles for distinctness
    // Each profile gets a different offset into the ranked list
    var profileOrder = ['scholar', 'narrator', 'guide', 'sage', 'spark'];
    var profileIdx = profileOrder.indexOf(profileId);
    if (profileIdx === -1) profileIdx = 0;

    // Use profile index to pick a different voice from the ranked list
    // This ensures Scholar, Narrator, Guide, Sage, Spark all sound different
    return ranked[profileIdx % ranked.length] || ranked[0];
  }

  /* ---------- Avatar picker ---------- */

  /* Twin-parity guard (2026-10-11): only 'noah' | 'genesis' may ever be
     written to il-noah-profile.avatar. Legacy persona dressing ids
     (sigil/orrery/monas/wisp/operator) are NOT twins — writing one would
     clobber the Genesis twin selection. A legacy id keeps the current
     twin; only the accent is applied. */
  function isTwinAvatar(id) { return id === 'noah' || id === 'genesis'; }

  /* 2026-10-11 FIX: swatches must visibly re-tint the widget. Sets
     --il-muse-accent (+ the rgb triplet the stylesheet's rgba() calls
     need) on #noah-panel and #noah-launcher. The variable is only ever
     SET — never removed — so the widget can never lose its accent. */
  function hexToRgbTriplet(hex) {
    try {
      var h = String(hex || '').replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      if (isNaN(n)) return '212,175,55';
      return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
    } catch (e) { return '212,175,55'; }
  }
  function applyAccentVars(accentId) {
    var css = (ACCENTS[accentId] && ACCENTS[accentId].css) || '#d4af37';
    var rgb = hexToRgbTriplet(css);
    ['noah-panel', 'noah-launcher'].forEach(function (id) {
      try {
        var n = document.getElementById(id);
        if (n && n.style && n.style.setProperty) {
          n.style.setProperty('--il-muse-accent', css);
          n.style.setProperty('--il-muse-accent-rgb', rgb);
        }
      } catch (e) {}
    });
  }

  function applyAvatar(avatarId, accentId) {
    var twinId = isTwinAvatar(avatarId) ? avatarId : currentTutor();
    state.avatar = twinId;
    state.accent = accentId;
    applyAccentVars(accentId); /* re-tint the widget chrome immediately */
    try {
      // Update the il-noah-avatar profile
      var profile = { avatar: twinId, accent: accentId };
      if (g.localStorage) {
        var existing = {};
        try { existing = JSON.parse(g.localStorage.getItem('il-noah-profile') || '{}'); } catch (e) {}
        existing.avatar = twinId;
        existing.accent = accentId;
        g.localStorage.setItem('il-noah-profile', JSON.stringify(existing));
      }
      // Trigger re-render if avatar system exposes it
      if (g.NoahAvatar && g.NoahAvatar.applyProfile) {
        g.NoahAvatar.applyProfile(profile);
      }
      localStorage.setItem('noah-persona-avatar', twinId);
      localStorage.setItem('noah-persona-accent', accentId);
      /* Notify every profile listener (widget labels, faces, AI identity).
         2026-10-11 FIX: every il-noah-profile listener lives on window;
         dispatch there — document-with-bubbles:false never reaches them. */
      try {
        var prof = null;
        try { prof = (g.ILNoahAvatar && g.ILNoahAvatar.getProfile) ? g.ILNoahAvatar.getProfile() : null; } catch (e2) {}
        if (window.dispatchEvent && typeof window.CustomEvent !== 'undefined') {
          window.dispatchEvent(new window.CustomEvent('il-noah-profile', { detail: prof || profile }));
        }
      } catch (e3) {}
    } catch (e) {}
  }

  /* Twin switcher: sets the tutor (Noah / Genesis) in il-noah-profile and
     notifies every listener — widget faces, twin-aware labels, the AI
     identity on the next request. Twin parity is never broken here: only
     'noah' | 'genesis' are ever written. */
  function setTwin(twin) {
    twin = (twin === 'genesis') ? 'genesis' : 'noah';
    state.avatar = twin;
    try {
      var raw = (g.localStorage && g.localStorage.getItem('il-noah-profile')) || '{}';
      var p = JSON.parse(raw) || {};
      p.avatar = twin;
      p.name = twin === 'genesis' ? 'Genesis' : 'Noah';
      g.localStorage.setItem('il-noah-profile', JSON.stringify(p));
      try { g.localStorage.setItem('noah-avatar-custom', '1'); } catch (e2) {}
      try { g.localStorage.setItem('noah-persona-avatar', twin); } catch (e3) {}
    } catch (e) {}
    try {
      var detail = null;
      try { detail = (g.ILNoahAvatar && g.ILNoahAvatar.getProfile) ? g.ILNoahAvatar.getProfile() : null; } catch (e4) {}
      /* 2026-10-11 FIX: every il-noah-profile listener lives on window;
         dispatch there — document-with-bubbles:false never reaches them. */
      if (window.dispatchEvent && typeof window.CustomEvent !== 'undefined') {
        window.dispatchEvent(new window.CustomEvent('il-noah-profile', { detail: detail || { avatar: twin } }));
      }
    } catch (e5) {}
    /* Twin switch re-binds the twin's voice default (SPEC-VOCAL §2.4)
       unless the user explicitly chose a profile in the selector. */
    applyTwinVoiceDefault();
  }

  /* ---------- Twin tutor (Noah / Genesis) ---------- */

  /* The tutor choice is owned by the avatar profile (il-noah-profile):
     avatar 'genesis' → Genesis, anything else → Noah. Read live so the
     chat engine always matches the visible avatar. */
  function currentTutor() {
    /* FQ-36 leg 2 (parity program, 2026-11-03): dedicated twin pages are
       the persona authority (see noah-ai.js tutorId) — page-native
       precedence over the stored profile, which post-pin writers can
       re-set between load and send. Neutral pages keep profile behavior. */
    try {
      var pn = (g.location && g.location.pathname) || '';
      if (/^\/noah(\/|$)/.test(pn)) return 'noah';
      if (/^\/genesis(\/|$)/.test(pn)) return 'genesis';
    } catch (e0) {}
    try {
      var p = JSON.parse((g.localStorage && g.localStorage.getItem('il-noah-profile')) || '{}');
      if (p && p.avatar === 'genesis') return 'genesis';
    } catch (e) {}
    return 'noah';
  }

  /* 2026-10-11 audit: the Persona selector was removed (its `persona` param
     is honored by no backend path), so the backend persona fetch goes with
     it. The internal persona state still shapes TTS rate/pitch locally. */

  function setPersona(personaId, save) {
    if (!PERSONAS[personaId]) return;
    state.persona = personaId;
    var p = PERSONAS[personaId];

    // Persona avatars are legacy dressing (sigil/orrery/…) — applyAvatar maps
    // them to the current twin so the Genesis selection is never clobbered.
    // Only the persona's accent is ever adopted. (2026-10-11 twin-parity guard)
    var userCustomized = false;
    try { userCustomized = localStorage.getItem('noah-avatar-custom') === '1'; } catch (e) {}
    if (!userCustomized) {
      applyAvatar(p.avatar, p.accent);
      syncAvatarPicker();
    }

    // Auto-switch voice profile to match persona energy
    var voiceMap = {
      visionary: 'narrator', engineer: 'scholar', philosopher: 'sage',
      mentor: 'guide', trickster: 'spark',
    };
    state.voiceProfile = voiceMap[personaId] || 'narrator';
    syncVoiceSelect();

    if (save !== false) {
      try { localStorage.setItem('noah-persona', personaId); } catch (e) {}
    }
  }

  function syncAvatarPicker() {
    document.querySelectorAll('.noah-avatar-opt').forEach(function (el) {
      var on = el.dataset.avatar === state.avatar;
      el.classList.toggle('active', on);
      el.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('.noah-accent-opt').forEach(function (el) {
      var on = el.dataset.accent === state.accent;
      el.classList.toggle('active', on);
      el.setAttribute('aria-pressed', String(on));
    });
  }

  function syncVoiceSelect() {
    var sel = document.querySelector('#noah-panel .noah-voice-select');
    if (sel) sel.value = state.voiceProfile;
  }

  /* ---------- Patch the widget ---------- */

  /* 2026-10-11: cap the retry loop — 40 tries (~20s), then stop. A widget
     that never materializes should not retry forever. */
  var patchTries = 0;
  function retryPatch() {
    patchTries++;
    if (patchTries >= 40) {
      /* Widget-less surfaces (bootcamp decks, EA-15 V-05) never grow a
         #noah-panel: the widget-DOM build is moot there, but the
         surface-agnostic voice bridge (server-TTS speak override +
         persona fetch patch) must still land — the same reasoning as
         the full-page workspace branch in patch(). */
      patchVoiceBridge();
      console.warn('noah-personas: widget panel not ready after 40 retries; voice bridge installed, widget UI skipped');
      return;
    }
    setTimeout(patch, 500);
  }

  /* ---------- Voice bridge (surface-agnostic) ----------
     The fetch persona/tutor injection and the server-TTS speak override
     are not widget-DOM features. Full-page Noah surfaces (/noah/) mount
     the workspace instead of #noah-panel and patch() returns early for
     them — which also skipped these patches, leaving /noah/ replies on
     the widget's browser-synthesis speak() with no server TTS at all
     (EA-15 V-01 rendered proof, 2026-10-20). The bridge installs both
     patches on every surface, and retries until noah-voice.js has landed
     (the noah-full chain loads it sequentially; on slow networks that
     can trail patch()'s first run by tens of seconds). Idempotent. */
  var bridgeTries = 0;
  function patchVoiceBridge() {
    if (!g.IL || !g.IL.noahVoice || typeof g.IL.noahVoice.speak !== 'function') {
      bridgeTries++;
      if (bridgeTries <= 120) { setTimeout(patchVoiceBridge, 500); return; }
      if (typeof console !== 'undefined' && console.warn) console.warn('noah-personas: voice module never landed; server-TTS bridge not installed');
      return;
    }
    if (!patchVoiceBridge._fetchDone) {
      patchVoiceBridge._fetchDone = true;
      // --- Patch fetch to include persona + tutor ---
      // noah-voice.js already patches fetch for model+mode; we chain ours.
      var origFetch = g.fetch;
      g.fetch = function (url, opts) {
        if (typeof url === 'string' && url.indexOf('/api/noah') === 0 &&
            !url.startsWith('/api/noah-') && opts && opts.method === 'POST' && opts.body) {
          try {
            var body = JSON.parse(opts.body);
            body.persona = state.persona;
            if (!body.tutor) body.tutor = currentTutor();
            opts = Object.assign({}, opts, { body: JSON.stringify(body) });
          } catch (e) {}
        }
        return origFetch.call(this, url, opts);
      };
    }
    if (!patchVoiceBridge._speakDone) {
      patchVoiceBridge._speakDone = true;
      // --- Override the voice output with adaptive version ---
      // Patch IL.noahVoice.speak to use adaptiveSpeak
      var origSpeak = g.IL.noahVoice.speak;
      g.IL.noahVoice.speak = function (text) {
        // Check if voice output is enabled via noah-voice.js state
        // We use adaptiveSpeak which respects the same toggle via its own check
        var voiceState = g.IL.noahVoice.state;
        if (voiceState && voiceState.voiceOut) {
          adaptiveSpeak(text);
        }
      };
      /* Completion-aware streaming speak (EA-15 V-09): resolves when
         the spoken reply actually ends or is cancelled. Hands-free
         chaining in noah-voice.js prefers this over the browser-only
         utterance path, so hands-free replies are spoken in the
         persona's real server voice too. */
      g.IL.noahVoice.speakAsync = function (text) {
        var voiceState = g.IL.noahVoice.state;
        if (voiceState && voiceState.voiceOut) return speakPromise(text);
        return Promise.resolve();
      };
      g.IL.noahVoice.stopStream = stopServerAudio;
      /* Playback state for the acoustic barge-in watcher (noah-voice.js):
         the module-scope player is otherwise invisible outside this
         closure. live = tracked elements not yet ended/stopped. */
      g.IL.noahVoice.streamState = function () {
        var playing = false, ct = 0;
        try {
          if (serverAudio && !serverAudio.paused && !serverAudio.ended) { playing = true; ct = serverAudio.currentTime || 0; }
        } catch (e) {}
        return { playing: playing, currentTime: ct, gen: streamGen, live: liveAudios.length, busy: Object.keys(streamBusyGens).length > 0 };
      };
      g.IL.noahVoice.effectiveVoiceProfile = effectiveVoiceProfile;
      g.IL.noahVoice.adaptiveSpeak = adaptiveSpeak;
      g.IL.noahVoice.setPersona = function (p) {
        setPersona(p, true);
      };
      g.IL.noahVoice.getPersona = function () { return state.persona; };
      g.IL.noahVoice.setVoiceProfile = function (v) {
        state.voiceProfile = v;
        syncVoiceSelect();
      };
    }
  }

  function patch() {
    /* Full-page Noah surfaces mount the workspace instead of the floating
       widget (noah-ai.js buildWidget guard) — #noah-panel will never exist
       here, so the widget-DOM build is skipped; the surface-agnostic voice
       bridge (fetch persona/tutor + server-TTS speak override) still runs. */
    try { if (document.querySelector('[data-il-muse], [data-noah-workspace]')) { patchVoiceBridge(); return; } } catch (e) {}
    var panel = document.getElementById('noah-panel');
    if (!panel) { retryPatch(); return; }
    /* RQ-08: per-instance-root idempotency (see noah-voice.js) — create
       this root's voice/avatar/outfit rows exactly once. */
    if (panel.querySelector('.noah-voice-row, .noah-avatar-row')) return;

    // Wait for noah-voice.js to have patched (model row exists)
    var modelRow = panel.querySelector('.noah-model-row');
    if (!modelRow) { retryPatch(); return; }

    var style = document.createElement('style');
    style.textContent = PERSONA_CSS;
    document.head.appendChild(style);

    var msgs = panel.querySelector('#noah-msgs');
    if (!msgs) { retryPatch(); return; }

    /* --- Voice row (speech voice character) ---
       2026-10-11 audit: the Persona selector was removed — its `persona`
       param is honored by no backend path, so it never changed live answers.
       The Voice selector stays: it drives the real TTS voice (browser
       speechSynthesis voice + server TTS voice profile). Twin-agnostic:
       profiles are descriptive (Scholar/Narrator/Guide/Sage/Spark), nothing
       hardcodes either twin. */
    var drawer = (g.IL && g.IL.noahWidgetDrawer) ? g.IL.noahWidgetDrawer() : null;
    function drawerLabel(text) {
      var l = document.createElement('div');
      l.className = 'noah-drawer-label';
      l.textContent = text;
      return l;
    }
    function drawerAppend(node) {
      if (drawer) drawer.appendChild(node);
      else panel.insertBefore(node, msgs);
    }

    var voiceRow = document.createElement('div');
    voiceRow.className = 'noah-voice-row';

    var voiceLabel = document.createElement('span');
    voiceLabel.className = 'noah-persona-label';
    voiceLabel.textContent = 'Voice';

    var voiceSelect = document.createElement('select');
    voiceSelect.className = 'noah-voice-select';
    voiceSelect.setAttribute('aria-label', 'Voice style');
    voiceSelect.title = 'Choose voice character';
    VOICE_PROFILES.forEach(function (vp) {
      var o = document.createElement('option');
      o.value = vp.id;
      o.textContent = vp.label;
      o.title = vp.desc;
      voiceSelect.appendChild(o);
    });
    voiceSelect.value = state.voiceProfile;
    voiceSelect.addEventListener('change', function () {
      state.voiceProfile = voiceSelect.value;
      // Update browser voice to match
      var voices = getBrowserVoices();
      state.browserVoice = pickBestVoice(voices, state.voiceProfile);
      try { localStorage.setItem('noah-voice-profile', state.voiceProfile); } catch (e) {}
    });

    // Restore saved voice profile
    try {
      var savedVoice = localStorage.getItem('noah-voice-profile');
      if (savedVoice && VOICE_PROFILES.some(function (v) { return v.id === savedVoice; })) {
        state.voiceProfile = savedVoice;
        voiceSelect.value = savedVoice;
      }
    } catch (e) {}
    /* No explicit user choice: bind the current twin's default voice
       (Noah → narrator, Genesis → guide) so the selector shows the
       voice that will actually speak. */
    applyTwinVoiceDefault();

    voiceRow.appendChild(voiceLabel);
    voiceRow.appendChild(voiceSelect);
    drawerAppend(drawerLabel('Voice'));
    drawerAppend(voiceRow);

    /* --- Voice options row (owner order 2026-11-06): language ×
       character × gender. Character drives the same setTwin() the
       Tutor row below uses; language + gender persist as one choice
       (il-twin-voice-options) and ride every TTS request via
       fetchChunkUrl. Switching character resets gender to the new
       twin's gender — the predictable pairing — and the user can
       flip gender independently afterwards. The selects reuse the
       voice row's classes/styles. --- */
    var voInit = voiceOptions();
    var voRow = document.createElement('div');
    voRow.className = 'noah-voice-row noah-voice-options-row';

    var langSelect = document.createElement('select');
    langSelect.className = 'noah-voice-select noah-vo-lang';
    langSelect.setAttribute('aria-label', 'Voice language');
    langSelect.title = 'Voice language';
    TWIN_VOICE_OPTIONS.languages.forEach(function (L) {
      var o = document.createElement('option');
      o.value = L.id;
      o.textContent = L.label;
      langSelect.appendChild(o);
    });
    langSelect.value = voInit.lang;
    langSelect.addEventListener('change', function () {
      var o = voiceOptions();
      o.lang = langSelect.value;
      saveVoiceOptions(o);
    });

    var charSelect = document.createElement('select');
    charSelect.className = 'noah-voice-select noah-vo-character';
    charSelect.setAttribute('aria-label', 'Character');
    charSelect.title = 'Character — Noah or Genesis';
    [['noah', 'Noah'], ['genesis', 'Genesis']].forEach(function (t) {
      var o = document.createElement('option');
      o.value = t[0];
      o.textContent = t[1];
      charSelect.appendChild(o);
    });
    charSelect.value = currentTutor();
    charSelect.addEventListener('change', function () {
      setTwin(charSelect.value);
      syncAvatarPicker();
      applyTwinVoiceDefault();
      var o = voiceOptions();
      o.gender = charSelect.value === 'genesis' ? 'female' : 'male';
      genderSelect.value = o.gender;
      saveVoiceOptions(o);
    });

    var genderSelect = document.createElement('select');
    genderSelect.className = 'noah-voice-select noah-vo-gender';
    genderSelect.setAttribute('aria-label', 'Voice gender');
    genderSelect.title = 'Voice gender';
    [['male', 'Male voice'], ['female', 'Female voice']].forEach(function (gd) {
      var o = document.createElement('option');
      o.value = gd[0];
      o.textContent = gd[1];
      genderSelect.appendChild(o);
    });
    genderSelect.value = voInit.gender;
    genderSelect.addEventListener('change', function () {
      var o = voiceOptions();
      o.gender = genderSelect.value;
      saveVoiceOptions(o);
    });

    voRow.appendChild(langSelect);
    voRow.appendChild(charSelect);
    voRow.appendChild(genderSelect);
    drawerAppend(drawerLabel('Voice options'));
    drawerAppend(voRow);

    /* --- Tutor row: twin switcher + accent ---
       2026-10-11 audit: the old procedural-avatar picker wrote legacy avatar
       ids (monas/orrery/…) into il-noah-profile, clobbering the Genesis twin
       selection — a twin-parity break. The row now switches the twin itself
       (Noah / Genesis faces): header face, launcher face, AI identity, and
       every twin-aware label follow. Accent swatches tint the avatar glow. */
    var avatarRow = document.createElement('div');
    avatarRow.className = 'noah-avatar-row';

    var twinLabel = document.createElement('span');
    twinLabel.className = 'noah-persona-label';
    twinLabel.textContent = 'Tutor';
    avatarRow.appendChild(twinLabel);

    state.avatar = currentTutor();
    [['noah', 'Noah'], ['genesis', 'Genesis']].forEach(function (t) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'noah-avatar-opt noah-twin-opt' + (t[0] === state.avatar ? ' active' : '');
      btn.dataset.avatar = t[0];
      btn.setAttribute('aria-pressed', String(t[0] === state.avatar));
      var timg = document.createElement('img');
      timg.src = '/assets/noah/' + t[0] + '-avatar-3d.webp';
      timg.alt = t[1];
      btn.appendChild(timg);
      btn.title = t[1];
      btn.setAttribute('aria-label', 'Tutor: ' + t[1]);
      btn.addEventListener('click', function () {
        setTwin(t[0]);
        syncAvatarPicker();
      });
      avatarRow.appendChild(btn);
    });

    var accentLabel = document.createElement('span');
    accentLabel.className = 'noah-persona-label';
    accentLabel.textContent = 'Color';
    accentLabel.style.marginLeft = '8px';
    avatarRow.appendChild(accentLabel);

    Object.keys(ACCENTS).forEach(function (id) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'noah-accent-opt' + (id === state.accent ? ' active' : '');
      btn.dataset.accent = id;
      btn.setAttribute('aria-pressed', String(id === state.accent));
      btn.style.background = ACCENTS[id].css;
      btn.title = ACCENTS[id].label;
      btn.setAttribute('aria-label', 'Accent: ' + ACCENTS[id].label);
      btn.addEventListener('click', function () {
        applyAvatar(state.avatar, id);
        syncAvatarPicker();
        try { localStorage.setItem('noah-avatar-custom', '1'); } catch (e) {}
      });
      avatarRow.appendChild(btn);
    });

    drawerAppend(drawerLabel('Tutor'));
    drawerAppend(avatarRow);

    /* --- Outfit row: twin-aware portrait variants -----------------------
       2026-10-11 FIX: the widget drawer had no outfit control (companion
       only). Default / Formal / Casual / Headphones apply to the CURRENT
       twin (twin parity — both twins have the same four). Writes
       profile.outfit[twin] via merge and dispatches il-noah-profile, so
       every widget face refreshes immediately with no reload. */
    var OUTFIT_IDS = ['default', 'formal', 'casual', 'headphones'];
    var OUTFIT_LABELS = { default: 'Default', formal: 'Formal', casual: 'Casual', headphones: '\uD83C\uDFA7 Headphones' };
    function cleanOutfit(v) {
      return (v === 'formal' || v === 'casual' || v === 'headphones') ? v : 'default';
    }
    function curTwinId() {
      try {
        var pr = JSON.parse((g.localStorage && g.localStorage.getItem('il-noah-profile')) || '{}');
        if (pr && pr.avatar === 'genesis') return 'genesis';
      } catch (e) {}
      return 'noah';
    }
    function curOutfit() {
      try {
        var pr2 = JSON.parse((g.localStorage && g.localStorage.getItem('il-noah-profile')) || '{}');
        var o = pr2 && pr2.outfit;
        return cleanOutfit(o && o[curTwinId()]);
      } catch (e2) { return 'default'; }
    }
    function dispatchProfileEvent() {
      try {
        if (window.dispatchEvent && typeof window.CustomEvent !== 'undefined') {
          window.dispatchEvent(new window.CustomEvent('il-noah-profile', { detail: { source: 'widget-outfit' } }));
        }
      } catch (e3) {}
    }
    var outfitBtns = {};
    var outfitRow = document.createElement('div');
    outfitRow.className = 'noah-outfit-row';
    outfitRow.style.cssText = 'display:flex;align-items:center;gap:6px;padding:6px 14px;flex-wrap:wrap;';
    var outfitLabel = document.createElement('span');
    outfitLabel.className = 'noah-persona-label';
    outfitLabel.className += ' noah-outfit-label';
    outfitLabel.textContent = '\uD83D\uDC54 Outfit';
    outfitRow.appendChild(outfitLabel);
    OUTFIT_IDS.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'noah-outfit-opt';
      b.dataset.outfit = o;
      b.textContent = OUTFIT_LABELS[o];
      b.setAttribute('aria-pressed', 'false');
      b.title = OUTFIT_LABELS[o] + ' — ' + (curTwinId() === 'genesis' ? 'Genesis' : 'Noah');
      b.addEventListener('click', function () { setOutfit(o); });
      outfitRow.appendChild(b);
      outfitBtns[o] = b;
    });
    function syncOutfitPicker() {
      var cur = curOutfit(), tw = curTwinId() === 'genesis' ? 'Genesis' : 'Noah';
      OUTFIT_IDS.forEach(function (o) {
        var on = o === cur;
        if (outfitBtns[o]) {
          outfitBtns[o].classList.toggle('active', on);
          outfitBtns[o].setAttribute('aria-pressed', String(on));
          outfitBtns[o].title = OUTFIT_LABELS[o] + ' — ' + tw;
        }
      });
    }
    function setOutfit(o) {
      o = cleanOutfit(o);
      try {
        var raw = (g.localStorage && g.localStorage.getItem('il-noah-profile')) || '{}';
        var p = JSON.parse(raw) || {};
        var of = (p.outfit && typeof p.outfit === 'object') ? p.outfit : {};
        var merged = { noah: cleanOutfit(of.noah), genesis: cleanOutfit(of.genesis) };
        merged[curTwinId()] = o;
        p.outfit = merged;
        g.localStorage.setItem('il-noah-profile', JSON.stringify(p));
      } catch (e4) {}
      syncOutfitPicker();
      dispatchProfileEvent(); /* widget faces refresh immediately via widgetFaceSync */
    }
    /* Keep the row in sync when the twin switches or the companion changes it. */
    try {
      window.addEventListener('il-noah-profile', function () { syncOutfitPicker(); });
    } catch (e5) {}

    drawerAppend(drawerLabel('Outfit'));
    drawerAppend(outfitRow);
    syncOutfitPicker();

    // --- Adaptive note (drawer info line) ---
    var note = document.createElement('div');
    note.id = 'noah-adaptive-note';
    note.textContent = '🎯 Adaptive voice: rate & tone adjust to content';
    drawerAppend(note);

    // --- Voice quality indicator ---
    var voiceNote = document.createElement('div');
    voiceNote.id = 'noah-voice-quality';
    voiceNote.style.cssText = 'font-size:10px;color:#5a6b7d;padding:2px 14px;text-align:center;';
    function updateVoiceNote() {
      var v = state.browserVoice;
      if (v) {
        voiceNote.textContent = '🔊 Voice: ' + v.name + ' (' + v.lang + ')';
        voiceNote.title = 'Active speech voice. Change in your browser/OS voice settings for different options.';
      } else {
        voiceNote.textContent = '🔇 No speech voice available';
      }
    }
    drawerAppend(voiceNote);

    // --- Restore saved accent (the twin comes from il-noah-profile) ---
    try {
      var savedAccent = localStorage.getItem('noah-persona-accent');
      if (savedAccent && ACCENTS[savedAccent]) state.accent = savedAccent;
      applyAccentVars(state.accent); /* keep the tint across reloads */
      syncAvatarPicker();
    } catch (e) {}

    // --- Initialize browser voices ---
    function initVoices() {
      var voices = getBrowserVoices();
      if (voices.length) {
        state.browserVoice = pickBestVoice(voices, state.voiceProfile);
        updateVoiceNote();
      }
    }
    if ('speechSynthesis' in g) {
      initVoices();
      // Voices may load async
      g.speechSynthesis.onvoiceschanged = initVoices;
    }

    patchVoiceBridge();
  }

  // Start patching
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(patch, 2000); });
  } else {
    setTimeout(patch, 2000);
  }

  // Public API
  g.IL = g.IL || {};
  g.IL.noahPersonas = {
    setPersona: function (p) {
      setPersona(p, true);
    },
    getPersona: function () { return state.persona; },
    getPersonas: function () { return Object.keys(PERSONAS); },
    getTutor: function () { return currentTutor(); },
    setVoiceProfile: function (v) { state.voiceProfile = v; syncVoiceSelect(); },
    voiceOptions: voiceOptions,
    adaptiveSpeak: adaptiveSpeak,
    splitSpeechChunks: splitSpeechChunks,
    analyzeComplexity: analyzeComplexity,
    detectEmotion: detectEmotion,
  };
})(window);

/* 2026-10-09: server TTS via /api/noah/tts (5 distinct voices) */

/* tts debug */

/* tts shape2 */
