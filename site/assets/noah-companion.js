/* =====================================================================
 * Interstitium Labs — Noah/Genesis twin companion (2026-10-11)
 *
 * A floating twin companion overlay. The twins run IDENTICAL code —
 * identity comes only from localStorage 'il-noah-profile'
 * (.avatar = 'noah' | 'genesis', .outfit per twin).
 *
 * Boot conditions (self-disables otherwise):
 *   - document ready
 *   - window.ILCompanion not already set
 *   - location.pathname is NOT '/noah' and does NOT start with '/noah/'
 *     (the full page has its own avatar system — avoid duplication)
 *
 * Poses reflect REAL widget states only:
 *   - laptop/"Working…" when the chat widget is genuinely busy
 *   - mini-browser/"Hands-free active" when hands-free voice mode is on
 * Never claims browser control or autonomous actions.
 *
 * ES5, zero dependencies, no modules.
 * ===================================================================== */
(function () {
  'use strict';

  if (window.ILCompanion) return; /* already booted */
  window.ILCompanion = { version: '2026-10-11.2' };

  var PKEY = 'il-noah-profile';
  var OUTFITS = { 'default': 1, formal: 1, casual: 1, headphones: 1 };

  /* ---------------- profile ---------------- */

  function readRaw() {
    try { return JSON.parse(localStorage.getItem(PKEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function cleanOutfit(v) {
    v = (v && typeof v === 'object') ? v : {};
    return {
      noah: OUTFITS[v.noah] ? v.noah : 'default',
      genesis: OUTFITS[v.genesis] ? v.genesis : 'default'
    };
  }
  function cleanCompanion(v) {
    v = (v && typeof v === 'object') ? v : {};
    return { move: v.move !== false, enabled: v.enabled !== false };
  }
  /* Normalized view; never clobbers other profile keys. */
  function getProf() {
    var base = {};
    try {
      if (window.ILNoahAvatar && window.ILNoahAvatar.getProfile) base = window.ILNoahAvatar.getProfile();
      else base = readRaw();
    } catch (e) { base = readRaw(); }
    return {
      twin: (base && base.avatar === 'genesis') ? 'genesis' : 'noah',
      outfit: cleanOutfit(base && base.outfit),
      companion: cleanCompanion(base && base.companion)
    };
  }
  /* Merge-only write: outfit/companion keys are merged into the stored
     object; every other key passes through untouched. */
  function writeMerge(patch) {
    var cur = readRaw();
    if (patch.outfit) {
      cur.outfit = (cur.outfit && typeof cur.outfit === 'object') ? cur.outfit : {};
      var o = cleanOutfit(patch.outfit);
      cur.outfit.noah = o.noah;
      cur.outfit.genesis = o.genesis;
    }
    if (patch.companion) {
      cur.companion = (cur.companion && typeof cur.companion === 'object') ? cur.companion : {};
      var c = cleanCompanion(patch.companion);
      cur.companion.move = c.move;
      cur.companion.enabled = c.enabled;
    }
    try {
      if (window.ILNoahAvatar && window.ILNoahAvatar.saveProfile) window.ILNoahAvatar.saveProfile(cur);
      else localStorage.setItem(PKEY, JSON.stringify(cur));
    } catch (e) {
      try { localStorage.setItem(PKEY, JSON.stringify(cur)); } catch (e2) {}
    }
  }

  function outfitFaceSrc(twin, outfit) {
    var o = (outfit === 'formal' || outfit === 'casual' || outfit === 'headphones') ? outfit : 'default';
    return '/assets/noah/' + twin + '-avatar-' + (o === 'default' ? '3d' : o) + '.webp';
  }
  function twinName(twin) { return twin === 'genesis' ? 'Genesis' : 'Noah'; }

  /* ---------------- boot ---------------- */

  function boot() {
    try {
      var _pn = String(location.pathname || '');
      if (_pn === '/noah' || _pn.indexOf('/noah/') === 0) return;
    } catch (e) { return; }
    var prof = getProf();
    if (!prof.companion.enabled) return; /* user disabled the companion */

    injectCSS();

    var el = document.createElement('div');
    el.id = 'il-companion';
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'img');

    var face = document.createElement('span');
    face.className = 'ilc-face';
    face.setAttribute('aria-hidden', 'true');
    var img = document.createElement('img');
    img.setAttribute('alt', '');
    img.setAttribute('draggable', 'false');
    img.setAttribute('decoding', 'async');
    face.appendChild(img);
    el.appendChild(face);

    /* Laptop prop (busy pose) */
    var laptop = document.createElement('span');
    laptop.className = 'ilc-prop ilc-prop-laptop';
    laptop.setAttribute('aria-hidden', 'true');
    laptop.innerHTML = '<span class="ilc-screen"><span class="ilc-dots"><i></i><i></i><i></i></span></span>' +
      '<span class="ilc-base"></span>';
    el.appendChild(laptop);

    /* Mini browser-window prop (hands-free pose) */
    var browser = document.createElement('span');
    browser.className = 'ilc-prop ilc-prop-browser';
    browser.setAttribute('aria-hidden', 'true');
    browser.innerHTML = '<span class="ilc-win"><span class="ilc-traffic"><i></i><i></i><i></i></span>' +
      '<span class="ilc-url"></span><span class="ilc-bar"></span></span>';
    el.appendChild(browser);

    /* Honesty chips describe the real UI state */
    var chipBusy = document.createElement('span');
    chipBusy.className = 'ilc-chip ilc-chip-busy';
    chipBusy.setAttribute('aria-hidden', 'true');
    chipBusy.textContent = 'Working\u2026';
    el.appendChild(chipBusy);
    var chipHf = document.createElement('span');
    chipHf.className = 'ilc-chip ilc-chip-hf';
    chipHf.setAttribute('aria-hidden', 'true');
    chipHf.textContent = 'Hands-free active';
    el.appendChild(chipHf);

    document.body.appendChild(el);
    /* FIX WAVE 2026-10-26 (IL-4): dim the orb while the page is scrolling so
       it never sits at full opacity over moving body text. */
    var ilcFixScrollT = null;
    window.addEventListener('scroll', function () {
      document.body.classList.add('il-scrolling');
      if (ilcFixScrollT) clearTimeout(ilcFixScrollT);
      ilcFixScrollT = setTimeout(function () { document.body.classList.remove('il-scrolling'); }, 450);
    }, { passive: true });

    var dismissed = false;
    var busy = false, hf = false;
    var driftTimer = null;

    function reduced() {
      try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }

    /* ---------------- identity ---------------- */

    function refreshIdentity() {
      if (dismissed) return;
      var p = getProf();
      el.classList.toggle('ilc-genesis', p.twin === 'genesis');
      el.setAttribute('aria-label', twinName(p.twin) + ' AI companion');
      resolveFace();
      refreshPopover();
    }
    /* Effective outfit: the headphones auto-show while hands-free mode is
       on, unless already selected manually. Src-only swap — no movement,
       no layout shift. */
    function resolveFace() {
      if (dismissed || !img) return;
      var p = getProf();
      var sel = p.outfit[p.twin];
      var eff = (sel === 'headphones') ? 'headphones' : (hf ? 'headphones' : sel);
      var src = outfitFaceSrc(p.twin, eff);
      if (img.getAttribute('src') !== src) {
        img.removeAttribute('data-ilc-fb');
        img.setAttribute('src', src);
      }
    }
    img.addEventListener('error', function () {
      if (img.getAttribute('data-ilc-fb')) return;
      img.setAttribute('data-ilc-fb', '1');
      var p = getProf();
      img.setAttribute('src', '/assets/noah/' + p.twin + '-avatar-3d.webp');
    });

    /* ---------------- poses ---------------- */

    function statusText() {
      var p = getProf();
      var n = twinName(p.twin);
      if (busy) return n + ' \u00b7 Working\u2026';
      if (hf) return n + ' \u00b7 Hands-free active';
      return n + ' \u00b7 Here if you need me';
    }
    function refreshPose() {
      if (dismissed) return;
      el.classList.toggle('ilc-busy', busy);
      el.classList.toggle('ilc-hf', hf && !busy); /* busy wins */
      if (popOpen) refreshPopover();
    }
    function setBusy(v) { v = !!v; if (v !== busy) { busy = v; refreshPose(); } }
    function setHf(v) { v = !!v; if (v !== hf) { hf = v; refreshPose(); resolveFace(); } }

    function onCompanionBusy(e) { setBusy(e && e.detail && e.detail.busy); }
    function onActivity(e) {
      var s = e && e.detail && e.detail.state;
      if (s === 'researching') setBusy(true);
      else if (s === 'idle' || s === 'teaching' || s === 'error') setBusy(false);
      /* 2026-10-11: 'noah:activity' only ever carries idle/researching/
         teaching/error (noah-session.js allowlists those four) — no
         listener/speaking states are emitted by any dispatcher, so the old
         listening/speaking branch was dead and is removed. Voice activity
         reaches the companion through the il:handsfree flag path (setHf). */
    }
    function onHandsfree(e) { setHf(e && e.detail && e.detail.on); }
    function onProfileEvt() { refreshIdentity(); }

    document.addEventListener('il:companion-busy', onCompanionBusy);
    document.addEventListener('il:handsfree', onHandsfree);
    document.addEventListener('noah:activity', onActivity);
    window.addEventListener('noah:activity', onActivity);
    window.addEventListener('il-noah-profile', onProfileEvt);
    window.addEventListener('storage', function (e) { if (!e.key || e.key === PKEY) refreshIdentity(); });

    /* Fallback observers (in case the event dispatchers are absent) */
    function hookMsgs() {
      var m = document.getElementById('noah-msgs');
      if (!m || m.__ilcHooked) return !!m;
      m.__ilcHooked = true;
      try {
        new MutationObserver(function () {
          setBusy(m.getAttribute('aria-busy') === 'true');
        }).observe(m, { attributes: true, attributeFilter: ['aria-busy'] });
      } catch (e) {}
      return true;
    }
    function hookHfBtn() {
      var b = document.querySelector('#noah-panel .noah-hf-btn');
      if (!b || b.__ilcHooked) return !!b;
      b.__ilcHooked = true;
      try {
        new MutationObserver(function () {
          setHf(b.classList.contains('on'));
        }).observe(b, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
      return true;
    }
    var hookTries = 0;
    var hookTimer = setInterval(function () {
      hookTries++;
      var a = hookMsgs(), b = hookHfBtn();
      if ((a && b) || hookTries > 40) clearInterval(hookTimer);
    }, 2500);
    hookMsgs(); hookHfBtn();

    /* ---------------- bounded drift ---------------- */

    function drift() {
      if (dismissed || document.hidden || reduced()) return;
      if (!getProf().companion.move) return;
      /* SJ-16 (2026-10-15): no drift on small screens — the orb stays in its
         right-column dock (see injectCSS) and off card titles. */
      if (window.innerWidth <= 640) return;
      var vw = window.innerWidth, vh = window.innerHeight;
      var w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      el.style.transform = 'none';
      void el.offsetWidth; /* reflow so the rect below is the home rect */
      var r = el.getBoundingClientRect();
      var tx = r.left + (Math.random() * 180 - 90);   /* ±90px */
      var ty = r.top + (Math.random() * 112 - 56);   /* ±56px */
      /* Keep the whole element (props included) ≥12px inside the viewport */
      var padT = 12 + 64, padB = 12 + 56, padX = 12;
      tx = Math.max(padX, Math.min(tx, vw - padX - w));
      ty = Math.max(padT, Math.min(ty, vh - padB - h));
      /* ASF-09g fix wave 3 (2026-11-27): never drift into the Learning OS
         HUD's rect — clamp the orb's bottom edge to 12px above the HUD top
         whenever a HUD is present on the page. */
      var hud = document.querySelector('#il-game-hud, .il-hud');
      if (hud) {
        var hr = hud.getBoundingClientRect();
        if (hr.width && hr.height) ty = Math.min(ty, hr.top - h - 12);
      }
      el.style.transform = 'translate(' + Math.round(tx - r.left) + 'px,' + Math.round(ty - r.top) + 'px)';
    }
    driftTimer = setInterval(drift, 9000);
    window.addEventListener('resize', function () { if (!dismissed) { el.style.transform = 'none'; } });

    /* ---------------- popover menu ---------------- */

    var pop = null, popOpen = false;
    var popName, popStatus, popMove, segBtns = {};

    function buildPopover() {
      pop = document.createElement('div');
      pop.id = 'ilc-pop';
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Companion menu');

      popName = document.createElement('div');
      popName.className = 'ilc-pop-name';
      pop.appendChild(popName);
      popStatus = document.createElement('div');
      popStatus.className = 'ilc-pop-status';
      pop.appendChild(popStatus);

      var chat = document.createElement('button');
      chat.type = 'button';
      chat.className = 'ilc-btn';
      chat.textContent = '\uD83D\uDCAC Open chat';
      chat.addEventListener('click', function () {
        var launcher = document.getElementById('noah-launcher');
        closePop();
        if (launcher) launcher.click();
        else window.location.href = '/noah/';
      });
      pop.appendChild(chat);

      var row = document.createElement('div');
      row.className = 'ilc-row';
      var lab = document.createElement('div');
      lab.className = 'ilc-label';
      lab.id = 'ilc-outfit-label';
      lab.textContent = '\uD83D\uDC54 Outfit';
      row.appendChild(lab);
      var seg = document.createElement('div');
      seg.className = 'ilc-seg';
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-labelledby', 'ilc-outfit-label');
      [['default', 'Default'], ['formal', 'Formal'], ['casual', 'Casual'],
       ['headphones', '\uD83C\uDFA7 Headphones']].forEach(function (pair) {
        var o = pair[0];
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.textContent = pair[1];
        b.addEventListener('click', function () { setOutfit(o); });
        seg.appendChild(b);
        segBtns[o] = b;
      });
      row.appendChild(seg);
      var note = document.createElement('div');
      note.className = 'ilc-note';
      note.textContent = 'Applies to the current twin. Both twins have the same four outfits.';
      row.appendChild(note);
      pop.appendChild(row);

      popMove = document.createElement('button');
      popMove.type = 'button';
      popMove.className = 'ilc-btn';
      popMove.addEventListener('click', function () {
        var p = getProf();
        writeMerge({ companion: { move: !p.companion.move, enabled: true } });
        dispatchProfile();
        refreshPopover();
      });
      pop.appendChild(popMove);

      var dis = document.createElement('button');
      dis.type = 'button';
      dis.className = 'ilc-btn';
      dis.textContent = '\u2715 Dismiss';
      dis.addEventListener('click', function () { dismissCompanion(); });
      pop.appendChild(dis);
    }

    function refreshPopover() {
      if (!pop) return;
      var p = getProf();
      popName.textContent = twinName(p.twin) + ' AI';
      popStatus.textContent = statusText();
      var cur = p.outfit[p.twin];
      Object.keys(segBtns).forEach(function (o) {
        segBtns[o].setAttribute('aria-pressed', o === cur ? 'true' : 'false');
      });
      popMove.textContent = '\uD83D\uDEB6 Movement: ' + (p.companion.move ? 'On' : 'Off');
    }

    function openPop() {
      if (popOpen || dismissed) return;
      if (!pop) buildPopover();
      refreshPopover();
      document.body.appendChild(pop);
      popOpen = true;
      var b = pop.querySelector('button');
      if (b) b.focus();
    }
    function closePop() {
      if (!popOpen) return;
      popOpen = false;
      if (pop.parentNode) pop.parentNode.removeChild(pop);
      try { el.focus(); } catch (e) {}
    }

    function dispatchProfile() {
      try {
        if (window.dispatchEvent && typeof CustomEvent !== 'undefined') {
          window.dispatchEvent(new CustomEvent('il-noah-profile', { detail: { source: 'companion' } }));
        }
      } catch (e) {}
    }
    function setOutfit(o) {
      if (!OUTFITS[o]) o = 'default';
      var p = getProf();
      var patch = { noah: p.outfit.noah, genesis: p.outfit.genesis };
      patch[p.twin] = o;
      writeMerge({ outfit: patch });
      resolveFace(); /* honors the voice headset auto-show override */
      dispatchProfile(); /* other components refresh (widget orb, /noah/ page) */
      refreshPopover();
    }

    function dismissCompanion() {
      if (dismissed) return;
      dismissed = true;
      closePop();
      if (driftTimer) clearInterval(driftTimer);
      if (hookTimer) clearInterval(hookTimer);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('il:companion-busy', onCompanionBusy);
      document.removeEventListener('il:handsfree', onHandsfree);
      document.removeEventListener('noah:activity', onActivity);
      window.removeEventListener('noah:activity', onActivity);
      window.removeEventListener('il-noah-profile', onProfileEvt);
      if (el.parentNode) el.parentNode.removeChild(el);
    }

    function onKey(e) {
      var esc = (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27);
      if (!esc || dismissed) return;
      if (popOpen) {
        closePop();
        e.stopPropagation();
        return;
      }
      /* Esc again dismisses — only when focus is on the companion itself */
      var a = document.activeElement;
      if (a && (a === el || el.contains(a))) dismissCompanion();
    }
    document.addEventListener('keydown', onKey, true);

    el.addEventListener('click', function () { if (popOpen) closePop(); else openPop(); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (popOpen) closePop(); else openPop(); }
    });

    refreshIdentity();
  }

  /* ---------------- CSS ---------------- */

  function injectCSS() {
    if (document.getElementById('il-companion-style')) return;
    var css = [
      '#il-companion{position:fixed;left:max(16px, env(safe-area-inset-left));',
      /* ASF-09g fix wave 3 (2026-11-27): home dock raised from 96px to 148px —
         the Learning OS HUD (#il-game-hud) docks at bottom:96px with ~40px
         height, so the old 96px orb dock sat inside the HUD's band and the
         orb occluded it. 148px = HUD top (~136px) + 12px clearance. */
      'bottom:max(148px, env(safe-area-inset-bottom));z-index:1000;width:76px;height:76px;transition:opacity .25s ease;',
      'border-radius:50%;cursor:pointer;background:#0a0f16;border:2px solid #c9a227;',
      'box-shadow:0 0 0 1px rgba(201,162,39,.35),0 8px 28px rgba(0,0,0,.55);padding:0;',
      'transition:transform 1.2s ease;}',
      '#il-companion.ilc-genesis{border-color:#e6c95c;',
      'box-shadow:0 0 0 1px rgba(230,201,92,.35),0 8px 28px rgba(0,0,0,.55);}',
      '#il-companion:focus-visible{outline:3px solid #a5e8fc;outline-offset:3px;}',
      '@media (max-width:480px){#il-companion{width:64px;height:64px;}}',
      '.ilc-face{display:block;width:100%;height:100%;border-radius:50%;overflow:hidden;',
      'animation:ilc-float 5s ease-in-out infinite;}',
      '.ilc-face img{width:100%;height:100%;object-fit:cover;display:block;}',
      '@keyframes ilc-float{0%,100%{transform:translateY(0);}50%{transform:translateY(-6px);}}',
      /* pose props */
      '.ilc-prop{display:none;position:absolute;left:50%;transform:translateX(-50%);}',
      '#il-companion.ilc-busy .ilc-prop-laptop{display:block;}',
      '#il-companion.ilc-hf .ilc-prop-browser{display:block;}',
      '#il-companion.ilc-busy .ilc-prop-browser{display:none;}', /* busy wins */
      '.ilc-prop-laptop{top:100%;margin-top:6px;width:56px;}',
      '.ilc-screen{display:flex;align-items:center;justify-content:center;width:56px;height:34px;',
      'background:#0d141d;border:1px solid rgba(212,175,55,.4);border-radius:4px 4px 0 0;}',
      '.ilc-dots i{display:inline-block;width:5px;height:5px;border-radius:50%;background:#22d3ee;',
      'margin:0 2px;animation:ilc-bounce 1.1s infinite;}',
      '.ilc-dots i:nth-child(2){animation-delay:.15s;}',
      '.ilc-dots i:nth-child(3){animation-delay:.3s;}',
      '@keyframes ilc-bounce{0%,60%,100%{transform:none;opacity:.5;}30%{transform:translateY(-4px);opacity:1;}}',
      '.ilc-base{display:block;width:66px;height:6px;margin-left:-5px;background:#1a2430;',
      'border-radius:0 0 4px 4px;}',
      '.ilc-prop-browser{bottom:100%;margin-bottom:6px;width:64px;}',
      '.ilc-win{display:block;background:#0d141d;border:1px solid rgba(212,175,55,.4);',
      'border-radius:6px;overflow:hidden;padding-bottom:5px;}',
      '.ilc-traffic{display:flex;gap:3px;padding:4px 5px;}',
      '.ilc-traffic i{width:6px;height:6px;border-radius:50%;}',
      '.ilc-traffic i:nth-child(1){background:#f87171;}',
      '.ilc-traffic i:nth-child(2){background:#fbbf24;}',
      '.ilc-traffic i:nth-child(3){background:#34d399;}',
      '.ilc-url{display:block;margin:0 5px 5px;height:8px;background:rgba(255,255,255,.08);border-radius:4px;}',
      '.ilc-bar{display:block;margin:0 5px;height:6px;border-radius:3px;',
      'background:linear-gradient(90deg,#22d3ee,#d4af37,#22d3ee);background-size:200% 100%;',
      'animation:ilc-shimmer 1.4s linear infinite;}',
      '@keyframes ilc-shimmer{to{background-position:-200% 0;}}',
      /* honesty chips */
      '.ilc-chip{display:none;position:absolute;left:calc(100% + 10px);top:50%;',
      'transform:translateY(-50%);white-space:nowrap;background:rgba(10,15,22,.92);',
      'border:1px solid rgba(201,162,39,.35);color:#f2e8c9;font-size:11.5px;line-height:1;',
      'padding:5px 10px;border-radius:999px;font-family:inherit;}',
      '#il-companion.ilc-busy .ilc-chip-busy{display:block;}',
      '#il-companion.ilc-hf .ilc-chip-hf{display:block;}',
      '#il-companion.ilc-busy .ilc-chip-hf{display:none;}',
      /* popover menu */
      '#ilc-pop{position:fixed;left:max(16px, env(safe-area-inset-left));',
      'bottom:calc(max(148px, env(safe-area-inset-bottom)) + 92px);z-index:1001;width:264px;',
      'max-width:calc(100vw - 32px);background:linear-gradient(165deg,#0d141d,#0a0f16);',
      'border:1px solid rgba(201,162,39,.3);border-radius:14px;',
      'box-shadow:0 24px 70px rgba(0,0,0,.65);padding:14px;color:#dbe4ee;font-family:inherit;}',
      '.ilc-pop-name{font-weight:700;color:#f2e8c9;font-size:15px;}',
      '.ilc-pop-status{font-size:12px;color:#7d8ea3;margin:2px 0 10px;}',
      '.ilc-row{margin:4px 0 10px;}',
      '.ilc-label{font-size:12px;color:#7d8ea3;margin-bottom:6px;}',
      '.ilc-seg{display:flex;gap:6px;}',
      '.ilc-seg button{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);',
      'color:#dbe4ee;border-radius:8px;padding:8px 4px;font-size:12.5px;cursor:pointer;font-family:inherit;}',
      '.ilc-seg button[aria-pressed="true"]{background:rgba(201,162,39,.25);',
      'border-color:rgba(201,162,39,.6);color:#f2e8c9;}',
      '.ilc-note{font-size:11px;color:#5b6b7f;margin-top:6px;}',
      '.ilc-btn{width:100%;text-align:left;background:rgba(255,255,255,.04);',
      'border:1px solid rgba(255,255,255,.1);color:#dbe4ee;border-radius:10px;padding:10px 12px;',
      'font-size:13.5px;cursor:pointer;margin-bottom:8px;font-family:inherit;}',
      '.ilc-btn:last-child{margin-bottom:0;}',
      '.ilc-btn:hover{background:rgba(255,255,255,.09);}',
      '.ilc-btn:focus-visible,.ilc-seg button:focus-visible{outline:2px solid #a5e8fc;outline-offset:2px;}',
      '@media (prefers-reduced-motion: reduce){',
      '#il-companion, #il-companion *{animation:none !important;transition:none !important;}}',
      /* SJ-16 (2026-10-15) moved the small-screen dock to the right column;
         FIX WAVE 2026-10-26 (IL-4) supersedes it: on single-column phone
         layouts the right column is where card and pricing text flows, so
         the orb covered body text there. It now stacks in the LEFT column
         above the language pill, drift stays disabled at this width, and
         the orb dims while the page scrolls (body.il-scrolling rule). */
      'body.il-scrolling #il-companion{opacity:.3;}',
      '@media (max-width:640px){',
      '#il-companion{left:max(16px, env(safe-area-inset-left));right:auto;bottom:76px;width:48px;height:48px;}',
      '#ilc-pop{left:max(16px, env(safe-area-inset-left));right:auto;bottom:calc(76px + 56px);}}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'il-companion-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
