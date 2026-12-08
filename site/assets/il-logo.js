/**
 * One standard mark for every lockup: THE main Interstitium Labs logo —
 * the animated headphones mark, canonized by owner orders 2026-10-26
 * 22:14/22:20/22:24 EDT (the animated logo serving as the Facebook
 * Company Page profile picture is THE main logo; animated-first across
 * all business assets; ~/workspace/branding-fill/BRANDING-STANDARD.md).
 * This script mounts the animated mark wherever a lockup goes; the
 * static 3D badge (a still of the same mark family) is the fallback
 * where motion is unsupported or the visitor requests reduced motion.
 * No innerHTML. No remote script. The mark is never redrawn, recolored,
 * or substituted per page.
 *
 * Mount contract (unchanged from the canvas era, so every page that
 * already loads this script through il-compat.js / il-topic-bundle.js
 * keeps working without markup changes):
 *   - The FIRST <picture class="il-lockup"> inside a <header> is replaced
 *     by a lockup row: badge image + "Interstitium" word span + "LABS"
 *     span (classes il-lockup-row / il-word / il-labs, styled by the
 *     chrome CSS exactly as before). Any further il-lockup pictures on
 *     the page are removed, matching the old one-mark-per-page rule.
 *   - Every .il-hero-sigil node is emptied and receives the badge image
 *     as its hero mark (role="img", aria-label set).
 *   - If the picture's parent link has no aria-label, one is supplied
 *     ("Interstitium Labs") so the header mark stays accessible.
 * The badge itself is the estate-wide standard asset at
 * /assets/chrome/icon-512.png, a derivative of the approved 3D master -
 * never regenerate a local variant of this mark in page code.
 */
(function (w, d) {
  "use strict";
  if (w.__IL_LOGO__) return;
  w.__IL_LOGO__ = true;

  /* Canon 2026-10-28: still slots (poster + reduced-motion) use the
     frame0 still derived from the standardized animated master —
     the former chrome/icon-512.png derivative is retired. */
  var BADGE_URL = "https://interstitiumlabs.dev/assets/il-logo-animated-frame0.png";
  var ANIM_URL = "https://interstitiumlabs.dev/assets/il-logo-animated.mp4";
  var BADGE_ALT = "Interstitium Labs";

  function reducedMotion() {
    return !!(w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function badgeImg(extraClass) {
    var cls = "il-spin-mark il-badge-mark" + (extraClass ? " " + extraClass : "");
    if (!reducedMotion()) {
      var vid = d.createElement("video");
      vid.src = ANIM_URL;
      vid.poster = BADGE_URL;
      vid.className = cls;
      vid.width = 160;
      vid.height = 160;
      vid.autoplay = true;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.setAttribute("muted", "");
      vid.setAttribute("playsinline", "");
      vid.setAttribute("aria-label", BADGE_ALT);
      return vid;
    }
    var img = d.createElement("img");
    img.src = BADGE_URL;
    img.alt = BADGE_ALT;
    img.className = cls;
    img.width = 160;
    img.height = 160;
    img.setAttribute("loading", "lazy");
    img.setAttribute("decoding", "async");
    return img;
  }

  function mount(picture) {
    if (picture.getAttribute("data-il-mark") === "1") return;
    picture.setAttribute("data-il-mark", "1");
    var link = picture.closest ? picture.closest("a") : null;
    if (link && !link.getAttribute("aria-label")) link.setAttribute("aria-label", "Interstitium Labs");
    var word = d.createElement("span");
    word.className = "il-word";
    word.textContent = "Interstitium";
    var labs = d.createElement("span");
    labs.className = "il-labs";
    labs.textContent = "LABS";
    var row = d.createElement("span");
    row.className = "il-lockup-row";
    row.appendChild(badgeImg(""));
    row.appendChild(word);
    row.appendChild(labs);
    picture.replaceWith(row);
  }

  function mountHero(node) {
    if (node.getAttribute("data-il-mark") === "1") return;
    node.setAttribute("data-il-mark", "1");
    while (node.firstChild) node.removeChild(node.firstChild);
    var img = badgeImg("il-spin-mark--hero");
    img.setAttribute("role", "img");
    img.setAttribute("aria-label", "Interstitium Labs");
    node.appendChild(img);
  }

  function scan() {
    var pictures = d.querySelectorAll("picture.il-lockup");
    var headerMark = null;
    for (var i = 0; i < pictures.length; i++) {
      var picture = pictures[i];
      if (!headerMark && picture.closest && picture.closest("header")) headerMark = picture;
      else picture.remove();
    }
    if (headerMark) mount(headerMark);
    var heroes = d.querySelectorAll(".il-hero-sigil");
    for (var h = 0; h < heroes.length; h++) mountHero(heroes[h]);
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", scan);
  else scan();
})(window, document);
