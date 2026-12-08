/* Interstitium Labs — cinematic card video previews.
 *
 * Finds every .cine-card, derives the target slug from the card's link
 * (/bootcamps/<slug>/ or /university/course?course=<slug>) and injects a
 * muted looping <video> backed by /assets/previews/<slug>.mp4 into the
 * card's .cine-card__poster area. Previews are generated procedurally by
 * ~/workspace/maintenance/cine-preview-gen/generate_previews.py.
 *
 * Playback discipline:
 *   - hover-capable pointers: play on hover, pause on leave;
 *   - touch devices: IntersectionObserver — play only while the card is on
 *     screen, at most 2 playing at once, pause when off-screen;
 *   - prefers-reduced-motion: never inject (the poster stays);
 *   - a missing preview file removes the video silently — the poster card
 *     is never left looking broken.
 * Video sources are assigned lazily (only when a card is hovered or nears
 * the viewport), so pages with many cards pay no upfront video cost.
 */
(function () {
  'use strict';

  if (window.__ilCardPreviews) return;
  window.__ilCardPreviews = true;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  var hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var MAX_TOUCH_PLAYING = 2;

  /* ---------- self-injected styles (precedent: il-search.js) ---------- */
  var css = [
    '.cine-card__poster{position:relative;overflow:hidden}',
    '.cine-card__poster>*{position:relative;z-index:1}',
    '.cine-card__poster>video.il-card-video{position:absolute;inset:0;z-index:0;',
    'width:100%;height:100%;object-fit:cover;opacity:0;pointer-events:none;',
    'transition:opacity .45s ease}',
    '.cine-card__poster>video.il-card-video.on{opacity:1}'
  ].join('');
  var style = document.createElement('style');
  style.setAttribute('data-il-card-previews', '');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- helpers ---------- */
  function slugFromCard(card) {
    var a = card.querySelector('a[href]');
    if (!a) return null;
    var href = a.getAttribute('href') || '';
    var m = href.match(/[?&]course=([a-z0-9-]+)/i);
    if (m) return m[1];
    m = href.match(/\/bootcamps\/([a-z0-9-]+)\/?(?:[?#]|$)/i);
    if (m) return m[1];
    return null;
  }

  var playing = []; // videos currently playing (touch mode bookkeeping)

  function loadSrc(video) {
    if (!video.getAttribute('src')) {
      video.src = video.getAttribute('data-src');
    }
  }

  function play(video) {
    loadSrc(video);
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* muted autoplay refused: stay on poster */ });
  }

  function pause(video) {
    if (!video.paused) video.pause();
    var i = playing.indexOf(video);
    if (i >= 0) playing.splice(i, 1);
  }

  function requestTouchPlay(video) {
    if (playing.indexOf(video) >= 0) { play(video); return; }
    while (playing.length >= MAX_TOUCH_PLAYING) {
      var oldest = playing.shift();
      if (oldest && oldest !== video) oldest.pause();
    }
    playing.push(video);
    play(video);
  }

  /* ---------- per-card wiring ---------- */
  var io = null;
  if (!hoverable && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target.__ilVideo;
        if (!video) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          requestTouchPlay(video);
        } else {
          pause(video);
        }
      });
    }, { threshold: [0, 0.5, 0.75] });
  }

  function enhance(card) {
    if (card.__ilEnhanced) return;
    card.__ilEnhanced = true;
    var slug = slugFromCard(card);
    if (!slug) return;
    var poster = card.querySelector('.cine-card__poster');
    if (!poster) return;

    var video = document.createElement('video');
    video.className = 'il-card-video';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('preload', 'none');
    video.setAttribute('aria-hidden', 'true');
    video.setAttribute('tabindex', '-1');
    video.setAttribute('data-src', '/assets/previews/' + slug + '.mp4');
    video.addEventListener('playing', function () {
      video.classList.add('on');
    });
    video.addEventListener('error', function () {
      // No preview for this slug (yet): remove silently, poster remains.
      pause(video);
      if (video.parentNode) video.parentNode.removeChild(video);
    }, true);
    poster.insertBefore(video, poster.firstChild);
    card.__ilVideo = video;

    if (hoverable) {
      card.addEventListener('pointerenter', function () { play(video); });
      card.addEventListener('pointerleave', function () { pause(video); });
    } else if (io) {
      io.observe(card);
    }
  }

  function scan(root) {
    var cards = (root || document).querySelectorAll('.cine-card');
    for (var i = 0; i < cards.length; i++) enhance(cards[i]);
  }

  /* ---------- boot: existing cards + late-rendered cards ---------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { scan(document); });
  } else {
    scan(document);
  }
  var pending = null;
  var mo = new MutationObserver(function () {
    if (pending) return;
    pending = window.setTimeout(function () {
      pending = null;
      scan(document);
    }, 250);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
