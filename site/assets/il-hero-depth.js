/**
 * Interstitium Labs — hero ultra-deep-3D driver.
 * Owner order 2026-12-07 21:39 EST: "ultra deep 3D graphics + sound on
 * the graphic on this page and all pages" (phone screenshot of
 * /university/).
 *
 * What this does, per hero ([data-il-hero-audio] sections, plus any
 * [data-il-depth] opt-in):
 *   - classes the hero's existing layers for il-hero-depth.css:
 *     the film / starfield / canvas (.il-depth-bg), the scrim
 *     (.il-depth-veil), floating tiles (.il-depth-mid), and the copy
 *     blocks (.il-depth-content), which then sit at stratified
 *     translateZ depths inside the hero's perspective;
 *   - drives --il-dmx / --il-dmy from the pointer (fine pointers only)
 *     and --il-dpy / --il-dsc from scroll, lerped in one rAF loop that
 *     runs only while a hero is on screen and settles to a stop;
 *   - on an opt-in hero with no graphic layer of its own (the landing
 *     pages), injects two aria-hidden estate-palette glow fields so
 *     the depth system has strata to move.
 *
 * Sound is the sibling layer, not this file: il-spatial.js (wired into
 * the same pages by the same order) routes the hero film bed, the
 * ElevenLabs voiceover and the ambient synth through the estate's
 * HRTF 3D-spatial stage when the visitor turns the hero sound on.
 *
 * Fail-open throughout: reduced motion, no heroes, or any error leaves
 * the page exactly as it was. Nothing here autoplays or moves layout —
 * transforms only, and only on layers the page already had.
 */
(function (global) {
  "use strict";
  if (global.__ilHeroDepth) return;
  global.__ilHeroDepth = true;

  var doc = global.document;
  var mq = global.matchMedia;
  if (mq && mq("(prefers-reduced-motion: reduce)").matches) return;

  var finePointer = !!(mq && mq("(pointer: fine)").matches);
  var BG_SEL = ".il-hero__bg, .il-hero2-media, .il-hero-field, .sm-hero__bg, .ildb-hero-canvas";
  var VEIL_SEL = ".il-hero__scrim, .il-hero2-veil";
  var MID_SEL = ".il-hero__tiles";
  var SKIP_TAGS = { AUDIO: 1, SCRIPT: 1, STYLE: 1, LINK: 1, NOSCRIPT: 1, TEMPLATE: 1 };

  function mark(hero, sel, cls) {
    var nodes = hero.querySelectorAll(sel), n = 0, i;
    for (i = 0; i < nodes.length; i++) {
      if (!nodes[i].classList.contains(cls)) { nodes[i].classList.add(cls); n++; }
    }
    return n;
  }

  function enhance(hero) {
    if (hero.getAttribute("data-il-depth-ready")) return null;
    var layers = 0;
    layers += mark(hero, BG_SEL, "il-depth-bg");
    layers += mark(hero, VEIL_SEL, "il-depth-veil");
    layers += mark(hero, MID_SEL, "il-depth-mid");

    /* Opt-in hero with no graphic layer of its own: give the depth
     * system two glow strata (estate palette) behind the copy. */
    if (hero.hasAttribute("data-il-depth") && !hero.querySelector(".il-depth-bg")) {
      var ga = doc.createElement("div");
      ga.className = "il-depth-glow il-depth-glow--a il-depth-bg";
      ga.setAttribute("aria-hidden", "true");
      var gb = doc.createElement("div");
      gb.className = "il-depth-glow il-depth-glow--b il-depth-veil";
      gb.setAttribute("aria-hidden", "true");
      hero.insertBefore(gb, hero.firstChild);
      hero.insertBefore(ga, hero.firstChild);
      hero.classList.add("il-depth-hasglow");
      layers += 2;
    }

    /* Copy blocks: direct children that are not a layer, not decor
     * with its own motion system (sigil, scroll cue), not reveal-
     * animated, and not media/script plumbing. A <main> hero (the
     * bootcamp catalog) is a document, not a graphic — skip it. */
    if (hero.tagName !== "MAIN") {
      var kids = hero.children, i, k;
      for (i = 0; i < kids.length; i++) {
        k = kids[i];
        if (SKIP_TAGS[k.tagName]) continue;
        if (k.classList.contains("il-depth-bg") || k.classList.contains("il-depth-veil") ||
            k.classList.contains("il-depth-mid")) continue;
        if (k.classList.contains("il-hero-sigil") || k.classList.contains("scroll-cue")) continue;
        if (k.classList.contains("il-reveal") || k.hasAttribute("data-il-reveal")) continue;
        if (k.getAttribute("aria-hidden") === "true") continue;
        k.classList.add("il-depth-content");
        layers++;
      }
    }

    if (!layers) return null;
    hero.setAttribute("data-il-depth-ready", "1");
    hero.classList.add("il-depth3d");
    return { el: hero, mx: 0, my: 0, tx: 0, ty: 0, py: 0, tpy: 0, dsc: 0, tdsc: 0, visible: false };
  }

  var states = [];
  var running = false;
  var lastScrollY = -1;

  function computeScroll(s) {
    var r = s.el.getBoundingClientRect();
    var vh = global.innerHeight || 800;
    var prog = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
    if (prog > 1) prog = 1; else if (prog < -1) prog = -1;
    s.tpy = prog * 56;
    s.tdsc = Math.abs(prog) * 0.035;
  }

  function frame() {
    var anyVisible = false, settled = true, i, s, d;
    var sy = (global.scrollY != null) ? global.scrollY : 0;
    var scrolled = (sy !== lastScrollY);
    lastScrollY = sy;
    for (i = 0; i < states.length; i++) {
      s = states[i];
      if (!s.visible) continue;
      anyVisible = true;
      computeScroll(s);
      s.mx += (s.tx - s.mx) * 0.075;
      s.my += (s.ty - s.my) * 0.075;
      s.py += (s.tpy - s.py) * 0.12;
      s.dsc += (s.tdsc - s.dsc) * 0.12;
      d = Math.max(Math.abs(s.tx - s.mx), Math.abs(s.ty - s.my),
                   Math.abs(s.tpy - s.py), Math.abs(s.tdsc - s.dsc));
      if (d > 0.0006 || scrolled) settled = false;
      s.el.style.setProperty("--il-dmx", s.mx.toFixed(4));
      s.el.style.setProperty("--il-dmy", s.my.toFixed(4));
      s.el.style.setProperty("--il-dpy", s.py.toFixed(2));
      s.el.style.setProperty("--il-dsc", s.dsc.toFixed(4));
    }
    if (anyVisible && !settled) {
      global.requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }

  function wake() {
    if (!running) {
      running = true;
      global.requestAnimationFrame(frame);
    }
  }

  function init() {
    var heroes = doc.querySelectorAll("[data-il-hero-audio], [data-il-depth]");
    var i, hero, st;
    for (i = 0; i < heroes.length; i++) {
      hero = heroes[i];
      try { st = enhance(hero); } catch (e) { st = null; }
      if (!st) continue;
      states.push(st);
      (function (st) {
        if (finePointer) {
          st.el.addEventListener("pointermove", function (e) {
            var r = st.el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            st.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
            st.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
            wake();
          });
          st.el.addEventListener("pointerleave", function () {
            st.tx = 0; st.ty = 0; wake();
          });
        }
      })(st);
    }
    if (!states.length) return;
    if ("IntersectionObserver" in global) {
      var io = new global.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          for (var j = 0; j < states.length; j++) {
            if (states[j].el === entries[i].target) {
              states[j].visible = entries[i].isIntersecting;
            }
          }
        }
        wake();
      }, { rootMargin: "80px" });
      for (i = 0; i < states.length; i++) io.observe(states[i].el);
    } else {
      for (i = 0; i < states.length; i++) states[i].visible = true;
    }
    global.addEventListener("scroll", wake, { passive: true });
    global.addEventListener("resize", wake);
    global.ILHeroDepth = { version: "1.0.0", heroes: states.length };
    wake();
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : this);
