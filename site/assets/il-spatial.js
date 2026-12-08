/* Interstitium Labs — 3D Spatial Sound layer (owner order 2026-11-02:
 * "Make 3D spatial sound enable on by default" — all estate websites).
 *
 * DEFAULT ON for every visitor. A visible toggle (bottom-left pill) turns
 * it off; the choice persists in localStorage ('ilSpatialAudio').
 *
 * How it works:
 *  - Same-origin (and blob:/data:) <audio>/<video> elements are routed
 *    through a Web Audio stage: MediaElementSource -> gain -> HRTF
 *    PannerNode (source placed just in front of the listener) -> speakers.
 *  - Web Audio-native site audio (ambient synth, SFX) can render into the
 *    same stage via window.ILSpatial.out(ctx).
 *  - FAIL-OPEN, always: cross-origin media without CORS (it would be
 *    muted by a capture), browsers without Web Audio, and any error leave
 *    the element on its native output path, untouched. An element is
 *    captured only while the AudioContext is actually running, so a
 *    suspended context can never silence anything.
 *  - Autoplay policy bound (honest maximum): browsers forbid audible
 *    AudioContext output before a user gesture, so the context is created
 *    / resumed at the first gesture or first play; from that moment the
 *    stage is live. Nothing here claims sound before interaction.
 */
(function () {
  'use strict';
  if (window.__ilSpatial) return;
  window.__ilSpatial = true;

  var KEY = 'ilSpatialAudio';
  var enabled = true;
  try { enabled = localStorage.getItem(KEY) !== 'off'; } catch (e) {}

  var AC = window.AudioContext || window.webkitAudioContext;
  var stages = [];        // every stage built, across contexts
  var ownCtx = null;      // context for media-element capture

  function makeStage(c) {
    var gain = c.createGain();
    var panner = c.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = 1;
    panner.maxDistance = 10000;
    panner.rolloffFactor = 0.1;
    try {
      if (panner.positionX) {
        panner.positionX.value = 0; panner.positionY.value = 0; panner.positionZ.value = -1.6;
        if (panner.orientationX) { panner.orientationX.value = 0; panner.orientationY.value = 0; panner.orientationZ.value = 1; }
      } else if (panner.setPosition) {
        panner.setPosition(0, 0, -1.6);
        if (panner.setOrientation) panner.setOrientation(0, 0, 1);
      }
    } catch (e) {}
    var st = { ctx: c, gain: gain, panner: panner };
    stages.push(st);
    wire(st);
    return st;
  }

  function wire(st) {
    try { st.gain.disconnect(); } catch (e) {}
    try { st.panner.disconnect(); } catch (e) {}
    try {
      if (enabled) { st.gain.connect(st.panner); st.panner.connect(st.ctx.destination); }
      else { st.gain.connect(st.ctx.destination); }
    } catch (e) {}
  }

  function stageFor(c) {
    for (var i = 0; i < stages.length; i++) if (stages[i].ctx === c) return stages[i];
    return makeStage(c);
  }

  function ensureCtx() {
    if (!AC) return null;
    if (!ownCtx) {
      try { ownCtx = new AC(); stageFor(ownCtx); } catch (e) { return null; }
    }
    if (ownCtx.state === 'suspended') {
      var p = ownCtx.resume();
      if (p && p.catch) p.catch(function () {});
    }
    return ownCtx;
  }

  function routable(el) {
    if (!el || el.__ilSpatialRouted) return false;
    try { if (el.getAttribute && el.getAttribute('data-spatial') === 'off') return false; } catch (e) {}
    if (el.crossOrigin) return true; // CORS-enabled media stays readable
    var src = '';
    try { src = el.currentSrc || el.src || ''; } catch (e) {}
    if (!src) return true; // source not chosen yet; play-time re-check decides
    if (/^(blob|data):/i.test(src)) return true;
    try { return new URL(src, window.location.href).origin === window.location.origin; }
    catch (e) { return false; }
  }

  function route(el) {
    if (!enabled || !routable(el)) return;
    var c = ensureCtx();
    if (!c || c.state !== 'running') return; // never capture into a silent context
    try {
      var node = c.createMediaElementSource(el);
      node.connect(stageFor(c).gain);
      el.__ilSpatialRouted = true;
    } catch (e) { /* already captured or tainted elsewhere: native path stands */ }
  }

  function routePlaying() {
    var els = document.querySelectorAll('audio,video');
    for (var i = 0; i < els.length; i++) if (!els[i].paused) route(els[i]);
  }

  /* Catch every play path: programmatic .play() (incl. detached elements
   * such as twin-TTS Audio objects), native-control plays on in-tree
   * elements (capture-phase 'play'), and the ctx-not-running race
   * ('playing' retry once the context is live). */
  try {
    var origPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      try { route(this); } catch (e) {}
      return origPlay.apply(this, arguments);
    };
  } catch (e) {}
  document.addEventListener('play', function (e) { route(e.target); }, true);
  document.addEventListener('playing', function (e) { route(e.target); }, true);

  function onGesture() { if (enabled) { ensureCtx(); routePlaying(); } }
  document.addEventListener('pointerdown', onGesture, true);
  document.addEventListener('keydown', onGesture, true);

  /* ---------------- toggle ---------------- */
  var es = false;
  try { es = (document.documentElement.getAttribute('lang') || navigator.language || '').toLowerCase().indexOf('es') === 0; } catch (e) {}
  var L = es
    ? { name: 'Sonido 3D', on: 'activado', off: 'desactivado' }
    : { name: '3D Sound', on: 'on', off: 'off' };

  var btn = null;
  /* Placement fix 2026-11-17 (owner screenshot, /courses/ mobile): the
     pill is fixed bottom-left, the corner the estate's hero clearances
     keep free of CTAs at load; while the page is scrolling it now also
     fades and drops pointer events (mirroring the Noah companion's
     scroll-dim convention) so it can never sit on top of a button a
     tap is travelling to. Full opacity and clicks restore ~200ms
     after scrolling stops. */
  var scrolling = false;
  var scrollTimer = null;
  function applyVisual() {
    if (!btn) return;
    btn.style.opacity = scrolling ? '.25' : (enabled ? '1' : '.55');
    btn.style.pointerEvents = scrolling ? 'none' : '';
  }
  function paint() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.textContent = '🔊 ' + L.name + ': ' + (enabled ? L.on : L.off);
    applyVisual();
  }

  function setEnabled(v) {
    enabled = !!v;
    try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch (e) {}
    for (var i = 0; i < stages.length; i++) wire(stages[i]);
    paint();
    if (enabled) { ensureCtx(); routePlaying(); }
  }

  function buildToggle() {
    if (!document.body || document.getElementById('il-spatial-toggle')) return;
    btn = document.createElement('button');
    btn.id = 'il-spatial-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', L.name);
    btn.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483000;' +
      'padding:8px 13px;border-radius:999px;border:1px solid rgba(201,162,39,.6);' +
      'background:rgba(10,15,29,.85);color:#f2e8c9;font:600 12px/1.2 system-ui,sans-serif;' +
      'cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);' +
      'box-shadow:0 4px 18px rgba(0,0,0,.35);min-height:44px';
    btn.addEventListener('click', function () { setEnabled(!enabled); });
    document.body.appendChild(btn);
    window.addEventListener('scroll', function () {
      if (!scrolling) { scrolling = true; applyVisual(); }
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () { scrolling = false; applyVisual(); }, 200);
    }, { passive: true });
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildToggle);
  else buildToggle();

  /* Hero gate 2026-11-17 (owner screenshots, /courses/ mobile): on
     bottom-anchored hero pages (.il-hero2 / .pantheon) the CTA block
     occupies the bottom band of the first viewport at phone widths, so
     the fixed bottom widgets (Noah companion, this pill, the audio
     player) start hidden and are revealed once the hero has scrolled
     clear — no fixed element can then ever cover CTA text at load.
     The lock rules live in university/css/il.css (body.il-hero-lock);
     on surfaces without those rules this only toggles a class. */
  function heroGate() {
    if (!document.body) return;
    var hero = document.querySelector('.il-hero2, .pantheon');
    if (!hero) return;
    if (window.innerWidth > 640) return;
    var heroBottom = hero.getBoundingClientRect().top + window.scrollY + hero.offsetHeight;
    var limit = heroBottom - window.innerHeight + 24;
    if (limit <= 0) return;
    document.body.classList.add('il-hero-lock');
    var onScroll = function () {
      if (window.scrollY >= limit) {
        document.body.classList.remove('il-hero-lock');
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', heroGate);
  else heroGate();

  window.ILSpatial = {
    version: '1.0.0',
    isEnabled: function () { return enabled; },
    setEnabled: setEnabled,
    toggle: function () { setEnabled(!enabled); },
    out: function (c) { return stageFor(c).gain; },
    routeElement: route
  };
})();
