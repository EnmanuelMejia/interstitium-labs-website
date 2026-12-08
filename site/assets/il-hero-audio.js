/**
 * Interstitium Labs — hero audio (2026-11-15, owner hero-replacement order).
 *
 * The deep-3D heroes ship as muted autoplay loops (the only autoplay the
 * platform allows). This component gives each hero its full sound design
 * behind one explicit toggle, started by a user gesture:
 *   - the hero film's own audio bed (deep-3D SFX mix, when the film
 *     carries one) — the <video data-il-hero-media> is unmuted;
 *   - the ElevenLabs voiceover (Noah / Brian) — the
 *     <audio data-il-hero-voice> element beside the film;
 *   - the estate's spatial ambient synth (ILAmbient, il-ambient-synth.js)
 *     when the page carries it — the deep-3D sound field under both.
 *
 * Markup contract (per hero):
 *   <video data-il-hero-media ...>
 *   <audio data-il-hero-voice src="..." preload="none"></audio>
 *   <button data-il-hero-sound aria-pressed="false">…</button>
 * All three live inside the same hero <section>. Failure of any layer
 * never breaks the others, and never breaks the page.
 */
(function (global) {
  "use strict";

  function wire(section) {
    var btn = section.querySelector("[data-il-hero-sound]");
    if (!btn) return;
    var video = section.querySelector("video[data-il-hero-media]");
    var voice = section.querySelector("audio[data-il-hero-voice]");
    var on = false;

    function render() {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("il-hero-sound--on", on);
      var label = btn.querySelector("[data-il-hero-sound-label]");
      if (label) label.textContent = on ? "Sound on — tap to mute" : "Sound off — hear Noah narrate";
    }

    function startAmbient() {
      try {
        var A = global.ILAmbient;
        if (A && A.supported && !A.isPlaying()) A.play();
      } catch (e) {}
    }
    function stopAmbient() {
      try {
        var A = global.ILAmbient;
        if (A && A.supported && A.isPlaying()) A.stop();
      } catch (e) {}
    }

    btn.addEventListener("click", function () {
      on = !on;
      if (on) {
        if (video) {
          try { video.muted = false; video.volume = 0.55; } catch (e) {}
          if (video.paused) { try { video.play().catch(function () {}); } catch (e) {} }
        }
        if (voice) {
          try { voice.currentTime = 0; voice.volume = 1; voice.play().catch(function () {}); } catch (e) {}
        }
        startAmbient();
      } else {
        if (video) { try { video.muted = true; } catch (e) {} }
        if (voice) { try { voice.pause(); } catch (e) {} }
        stopAmbient();
      }
      render();
    });

    if (voice) {
      voice.addEventListener("ended", function () {
        /* Narration finished: the film bed + ambient field stay as the
           hero's sound design until the visitor toggles off. */
      });
    }
    render();
  }

  function init() {
    var sections = document.querySelectorAll("[data-il-hero-audio]");
    for (var i = 0; i < sections.length; i++) wire(sections[i]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : this);
