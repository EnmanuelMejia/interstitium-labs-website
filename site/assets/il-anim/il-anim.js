/* IL Animated Resources player — Treatment A (Tracer Tour) + Treatment B (Process Build).
   Standard: /assets/ANIMATED-RESOURCES-STANDARD.md
   Mounts: elements with [data-ila] and data-spec="<url to spec json>".
   Programmatic: ILAnim.mount(el, specObject). Silent, lazy, reduced-motion safe. */
(function () {
  "use strict";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- utilities ---------------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function md(s) { // escape first, then **bold** and `code`
    var out = esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    return out;
  }
  function paras(text) {
    return String(text || "").split(/\n{2,}/).map(function (p) {
      return "<p>" + md(p).replace(/\n/g, "<br>") + "</p>";
    }).join("");
  }
  function h(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------------- shared blocks ---------------- */
  function blockHTML(b) {
    if (!b) return "";
    if (b.t === "para") return paras(b.text);
    if (b.t === "points") {
      return '<ul class="ila-points">' + (b.items || []).map(function (i) { return "<li>" + md(i) + "</li>"; }).join("") + "</ul>";
    }
    if (b.t === "equation") return '<div class="ila-eq">' + esc(b.text) + "</div>";
    if (b.t === "code") return '<pre class="ila-code">' + esc(b.text) + "</pre>";
    if (b.t === "table") {
      var head = (b.head || []).map(function (c) { return "<th>" + md(c) + "</th>"; }).join("");
      var rows = (b.rows || []).map(function (r) {
        return "<tr>" + r.map(function (c) { return "<td>" + md(c) + "</td>"; }).join("") + "</tr>";
      }).join("");
      return '<table class="ila-table"><thead><tr>' + head + "</tr></thead><tbody>" + rows + "</tbody></table>";
    }
    return "";
  }
  function buildCheck(check, onAnswer) {
    var wrap = h('<div class="ila-check"></div>');
    var q = h('<p class="ila-check-q"></p>'); q.innerHTML = md(check.q); wrap.appendChild(q);
    var why = h('<div class="ila-why"><span class="ila-seclabel">Why</span><div></div></div>');
    why.lastElementChild.innerHTML = md(check.why || "");
    (check.options || []).forEach(function (opt, i) {
      var btn = h('<button type="button" class="ila-opt"></button>');
      btn.textContent = opt;
      btn.addEventListener("click", function () {
        wrap.querySelectorAll(".ila-opt").forEach(function (b) { b.disabled = true; });
        if (i === check.answer) btn.classList.add("right");
        else {
          btn.classList.add("wrong");
          var right = wrap.querySelectorAll(".ila-opt")[check.answer];
          if (right) right.classList.add("right");
        }
        why.classList.add("shown");
        if (onAnswer) onAnswer();
      });
      wrap.appendChild(btn);
    });
    wrap.appendChild(why);
    return wrap;
  }
  function mastheadHTML(spec) {
    var stats = (spec.stats || []).map(function (s) {
      return '<div class="ila-stat"><span class="ila-statvalue">' + esc(s.value) + '</span><span class="ila-statlabel">' + esc(s.label) + "</span></div>";
    }).join("");
    return '<header class="ila-mast"><span class="ila-kicker">' + esc(spec.kicker || "Animated explainer") + "</span>" +
      '<h3 class="ila-title">' + esc(spec.title || "") + "</h3>" +
      (spec.subtitle ? '<p class="ila-subtitle">' + md(spec.subtitle) + "</p>" : "") +
      (stats ? '<div class="ila-stats">' + stats + "</div>" : "") +
      (spec.sourceNote ? '<div class="ila-srcnote">' + esc(spec.sourceNote) + "</div>" : "") +
      "</header>";
  }
  function controlsHTML(counterLabel) {
    return '<div class="ila-bar">' +
      '<button type="button" class="ila-btn" data-act="play">Pause</button>' +
      '<button type="button" class="ila-btn" data-act="prev">← Prev</button>' +
      '<button type="button" class="ila-btn" data-act="next">Next →</button>' +
      '<span class="ila-count" data-count>' + counterLabel + "</span>" +
      '<div class="ila-progress"><i></i></div></div>';
  }

  /* A tiny tour clock: accumulates ms while playing & visible.
     Driven by performance.now() so both rAF and interval drivers agree —
     and so headless/virtual-time verification advances it like a real screen. */
  function Clock() { this.t = 0; this.playing = !REDUCED; this.lastP = null; }
  Clock.prototype.tick = function () {
    var n = performance.now();
    if (this.lastP == null) this.lastP = n;
    if (this.playing) this.t += n - this.lastP;
    this.lastP = n;
    return this.t;
  };

  /* ================= Treatment A — Tracer Tour ================= */
  function renderTracer(root, spec) {
    root.classList.add("ila-enhanced");
    var fb = root.querySelector(".ila-fallback"); if (fb) fb.remove();
    var wrap = h('<div class="ila-sheet"></div>');
    wrap.innerHTML = mastheadHTML(spec);
    var grid = h('<div class="ila-grid"></div>');
    var secEls = {};
    (spec.sections || []).forEach(function (sec) {
      var s = h('<section class="ila-sec' + (sec.kind === "example" || sec.kind === "check" ? " wide" : "") + '"></section>');
      s.setAttribute("data-region", sec.id);
      var head = h('<div class="ila-sechead"><span class="ila-num">' + esc(sec.numeral || "") + '</span><span class="ila-seclabel">' + esc(sec.label || sec.kind || "") + "</span></div>");
      s.appendChild(head);
      var title = h("<h4></h4>"); title.textContent = sec.heading || ""; s.appendChild(title);
      (sec.blocks || []).forEach(function (b) {
        if (b.t === "check") s.appendChild(buildCheck(b, function () { tourUserPause(); }));
        else { var bh = blockHTML(b); if (bh) s.insertAdjacentHTML("beforeend", bh); }
      });
      grid.appendChild(s); secEls[sec.id] = s;
    });
    wrap.appendChild(grid);
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ila-tracer"); svg.setAttribute("aria-hidden", "true");
    wrap.appendChild(svg);
    root.appendChild(wrap);
    root.insertAdjacentHTML("beforeend", controlsHTML("TRACE 0 / " + (spec.trace || []).length));

    var clock = new Clock();
    var userPaused = false;
    function tourUserPause() { userPaused = true; clock.playing = false; syncPlayBtn(); }
    var playBtn = root.querySelector('[data-act="play"]');
    function syncPlayBtn() { playBtn.textContent = clock.playing ? "Pause" : "Play"; }
    syncPlayBtn();
    playBtn.addEventListener("click", function () { userPaused = false; clock.playing = !clock.playing; syncPlayBtn(); });
    root.querySelector('[data-act="prev"]').addEventListener("click", function () { jump(-1); });
    root.querySelector('[data-act="next"]').addEventListener("click", function () { jump(1); });

    var targets = [], total = 0, loopTotal = 0, built = false;
    function rel(el) {
      var r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      return { l: r.left - w.left, t: r.top - w.top, r: r.right - w.left, b: r.bottom - w.top, w: r.width, h: r.height, cx: r.left - w.left + r.width / 2, cy: r.top - w.top + r.height / 2 };
    }
    function pathForRect(rc, pad, rad) {
      var x = rc.l - pad, y = rc.t - pad, wdt = rc.w + pad * 2, hgt = rc.h + pad * 2, r = Math.min(rad, wdt / 2, hgt / 2);
      return "M " + (x + r) + " " + y + " H " + (x + wdt - r) + " Q " + (x + wdt) + " " + y + " " + (x + wdt) + " " + (y + r) +
        " V " + (y + hgt - r) + " Q " + (x + wdt) + " " + (y + hgt) + " " + (x + wdt - r) + " " + (y + hgt) +
        " H " + (x + r) + " Q " + x + " " + (y + hgt) + " " + x + " " + (y + hgt - r) +
        " V " + (y + r) + " Q " + x + " " + y + " " + (x + r) + " " + y + " Z";
    }
    function build() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      targets = []; total = 0;
      var mastTitle = wrap.querySelector(".ila-title");
      (spec.trace || []).forEach(function (tr) {
        var el = null, node = null, dur = 800;
        if (tr.stroke === "wash") {
          var sec = secEls[tr.region]; if (!sec) return;
          var rc = rel(sec);
          node = document.createElementNS("http://www.w3.org/2000/svg", "rect");
          node.setAttribute("x", rc.l); node.setAttribute("y", rc.t);
          node.setAttribute("width", rc.w); node.setAttribute("height", rc.h);
          node.setAttribute("class", "tr-wash"); dur = 700;
        } else if (tr.stroke === "path") {
          var a = secEls[tr.from], b = secEls[tr.to]; if (!a || !b) return;
          var ra = rel(a), rb = rel(b);
          var x0 = ra.cx, y0 = ra.b, x1 = rb.cx, y1 = rb.t;
          if (Math.abs(rb.cy - ra.cy) < 30) { x0 = ra.r; y0 = ra.cy; x1 = rb.l; y1 = rb.cy; }
          var mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 42;
          node = document.createElementNS("http://www.w3.org/2000/svg", "path");
          node.setAttribute("d", "M " + x0 + " " + y0 + " Q " + mx + " " + my + " " + x1 + " " + y1);
          node.setAttribute("class", "tr-stroke");
        } else {
          var host = tr.region === "masthead" ? mastTitle : secEls[tr.region];
          if (!host) return;
          var anchor = host;
          if (tr.region !== "masthead") {
            if (tr.anchor === "heading") anchor = host.querySelector("h4") || host;
            else if (tr.anchor === "first-block") anchor = host.querySelector(".ila-eq,.ila-table,.ila-code,.ila-points,.ila-check,p") || host;
          }
          var rr = rel(anchor);
          node = document.createElementNS("http://www.w3.org/2000/svg", "path");
          if (tr.stroke === "underline") {
            var wdt = tr.region === "masthead" ? Math.min(rr.w, 430) : rr.w;
            node.setAttribute("d", "M " + (rr.l + 1) + " " + (rr.b + 4) + " H " + (rr.l + wdt - 1));
          } else if (tr.stroke === "box") {
            node.setAttribute("d", pathForRect(rel(host), 5, 10));
          } else if (tr.stroke === "circle") {
            var ex = rr.l - 7, ey = rr.t - 7, ew = rr.w + 14, eh = rr.h + 14, rx = ew / 2, ry = eh / 2;
            node.setAttribute("d", "M " + (ex + rx) + " " + ey + " A " + rx + " " + ry + " 0 1 1 " + (ex + rx - 0.01) + " " + ey);
          }
          node.setAttribute("class", "tr-stroke");
        }
        svg.appendChild(node);
        var len = 0;
        try { len = node.getTotalLength ? node.getTotalLength() : 0; } catch (e) { len = 0; }
        if (tr.stroke !== "wash" && len) {
          node.style.strokeDasharray = String(len);
          node.style.strokeDashoffset = String(len);
          dur = clamp(450 + len * 0.85, 500, 1250);
        }
        targets.push({ tr: tr, node: node, len: len, start: total, dur: dur, dwell: tr.dwell || 700 });
        total += dur + (tr.dwell || 700);
      });
      loopTotal = total + 1500 + 600;
      built = true;
    }
    function apply(t) {
      var tt = loopTotal ? (t % loopTotal) : 0;
      if (REDUCED) tt = total; // static fallback: entire tour shown, faintly
      var cur = 0;
      targets.forEach(function (tg, i) {
        var f = tt <= tg.start ? 0 : tt >= tg.start + tg.dur ? 1 : (tt - tg.start) / tg.dur;
        if (tg.tr.stroke === "wash") tg.node.style.opacity = String(0.1 * f);
        else if (tg.len) tg.node.style.strokeDashoffset = String(tg.len * (1 - f));
        if (tt >= tg.start) cur = i + 1;
      });
      var fade = tt > total + 1500 ? 1 - (tt - total - 1500) / 600 : 1;
      svg.style.opacity = String(REDUCED ? 0.4 : Math.max(0.12, fade));
      var cnt = root.querySelector("[data-count]");
      if (cnt) cnt.textContent = "TRACE " + cur + " / " + targets.length;
      var bar = root.querySelector(".ila-progress i");
      if (bar) bar.style.transform = "scaleX(" + clamp(tt / Math.max(total, 1), 0, 1) + ")";
    }
    function jump(dir) {
      if (!built) return;
      var t = loopTotal ? (clock.t % loopTotal) : 0, idx = 0;
      targets.forEach(function (tg, i) { if (t >= tg.start) idx = i; });
      var n = clamp(idx + dir, 0, targets.length - 1);
      clock.t = clock.t - t + (targets[n] ? targets[n].start : 0) + 1;
    }
    var resizeT = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeT); resizeT = setTimeout(function () { build(); }, 220);
    });
    function update() {
      if (!built) build();
      apply(clock.tick());
    }
    function frame() {
      if (!root.isConnected) return;
      update();
      if (!REDUCED) requestAnimationFrame(frame);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { built = false; });
    if (!REDUCED) { requestAnimationFrame(frame); setInterval(update, 120); }
    else update();
    return { setSuspended: function (s) { clock.playing = !s && !userPaused; syncPlayBtn(); } };
  }

  /* ================= Treatment B — Process Build ================= */
  function renderProcess(root, spec) {
    root.classList.add("ila-enhanced");
    var fb = root.querySelector(".ila-fallback"); if (fb) fb.remove();
    root.insertAdjacentHTML("beforeend", mastheadHTML(spec));
    var stage = h('<div class="ila-stage"></div>');
    var wires = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    wires.setAttribute("class", "ila-wires"); wires.setAttribute("aria-hidden", "true");
    stage.appendChild(wires);
    var grid = h('<div class="ila-nodes"></div>');
    var maxCol = 1;
    (spec.diagram.nodes || []).forEach(function (n) { maxCol = Math.max(maxCol, n.col || 1); });
    grid.style.gridTemplateColumns = "repeat(" + maxCol + ", 1fr)";
    var nodeEls = {};
    (spec.diagram.nodes || []).forEach(function (n) {
      var el = h('<div class="ila-node ' + esc(n.kind || "box") + '" data-state="hidden"></div>');
      el.style.gridColumn = String(n.col || 1); el.style.gridRow = String(n.row || 1);
      el.innerHTML = '<span class="ila-nlabel">' + esc(n.label) + "</span>" + (n.sub ? '<span class="ila-nsub">' + esc(n.sub) + "</span>" : "");
      if (n.store) {
        var st = h('<div class="ila-cells" data-store="' + esc(n.store) + '"></div>'); el.appendChild(st);
      }
      grid.appendChild(el); nodeEls[n.id] = el;
    });
    stage.appendChild(grid);
    root.appendChild(stage);
    var caption = h('<div class="ila-caption"></div>'); root.appendChild(caption);
    var ledger = h('<div class="ila-ledger" hidden></div>'); root.appendChild(ledger);
    if (spec.strip || spec.check) {
      var strip = h('<div class="ila-strip"></div>');
      if (spec.strip) {
        var sec = h('<section class="ila-sec"></section>');
        sec.innerHTML = '<div class="ila-sechead"><span class="ila-num">§</span><span class="ila-seclabel">The mechanism</span></div>' +
          paras(spec.strip.define || "") + (spec.strip.invariant ? '<p class="ila-invariant">' + esc(spec.strip.invariant) + "</p>" : "");
        strip.appendChild(sec);
      }
      if (spec.check) strip.appendChild(buildCheck(spec.check, function () { clock.playing = false; syncPlayBtn(); }));
      root.appendChild(strip);
    }
    root.insertAdjacentHTML("beforeend", controlsHTML("STEP 0 / " + (spec.steps || []).length));

    var clock = new Clock();
    var playBtn = root.querySelector('[data-act="play"]');
    function syncPlayBtn() { playBtn.textContent = clock.playing ? "Pause" : "Play"; }
    syncPlayBtn();
    playBtn.addEventListener("click", function () { clock.playing = !clock.playing; syncPlayBtn(); });
    root.querySelector('[data-act="prev"]').addEventListener("click", function () { jumpTo(curIdx - 1); });
    root.querySelector('[data-act="next"]').addEventListener("click", function () { jumpTo(curIdx + 1); });

    var steps = spec.steps || [];
    var starts = [], total = 0;
    steps.forEach(function (s) { starts.push(total); total += (s.dwell || 1500); });
    var loopTotal = total + 1200;
    var curIdx = -1, iteration = 1, appliedUpTo = -1, tweens = {};
    var ledgerVals = {};

    function relTo(el, host) {
      var r = el.getBoundingClientRect(), w = host.getBoundingClientRect();
      return { cx: r.left - w.left + r.width / 2, cy: r.top - w.top + r.height / 2, b: r.bottom - w.top, t: r.top - w.top, l: r.left - w.left, r: r.right - w.left };
    }
    function drawWire(a, b, pulse) {
      var na = nodeEls[a], nb = nodeEls[b]; if (!na || !nb) return;
      var id = "w-" + a + "-" + b;
      var p = wires.querySelector("#" + CSS.escape(id));
      if (!p) {
        var ra = relTo(na, stage), rb = relTo(nb, stage);
        p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("id", id);
        p.setAttribute("d", "M " + ra.cx + " " + ra.b + " C " + ra.cx + " " + (ra.b + 30) + ", " + rb.cx + " " + (rb.t - 30) + ", " + rb.cx + " " + rb.t);
        wires.appendChild(p);
      }
      if (pulse) { p.classList.add("pulse"); setTimeout(function () { p.classList.remove("pulse"); }, 1100); }
    }
    function setReadout(ro, instant) {
      ledger.hidden = false;
      var valEl = ledger.querySelector('.ila-lval[data-k="' + CSS.escape(ro.label) + '"]');
      if (!valEl) {
        var row = h('<div class="ila-lrow"><span>' + esc(ro.label) + '</span><span class="ila-lval" data-k="' + esc(ro.label) + '">—</span></div>');
        ledger.appendChild(row);
        valEl = row.querySelector(".ila-lval");
      }
      var target = ro.value;
      var from = typeof ledgerVals[ro.label] === "number" ? ledgerVals[ro.label] : 0;
      ledgerVals[ro.label] = target;
      if (instant || REDUCED || typeof target !== "number") {
        valEl.textContent = formatVal(ro, target); return;
      }
      tweens[ro.label] = { el: valEl, ro: ro, from: from, to: target, start: performance.now(), dur: 600 };
    }
    function formatVal(ro, v) {
      if (typeof v !== "number") return String(v);
      var dec = ro.decimals != null ? ro.decimals : (Math.abs(v) % 1 ? 2 : 0);
      return v.toFixed(dec) + (ro.unit || "");
    }
    function resetStage() {
      Object.keys(nodeEls).forEach(function (id) {
        nodeEls[id].setAttribute("data-state", "hidden");
        var cells = nodeEls[id].querySelector(".ila-cells"); if (cells) cells.innerHTML = "";
      });
      while (wires.firstChild) wires.removeChild(wires.firstChild);
      ledger.innerHTML = ""; ledger.hidden = true; ledgerVals = {}; tweens = {};
      appliedUpTo = -1;
    }
    function applyStep(i, instant) {
      var s = steps[i]; if (!s) return;
      (s.add || []).forEach(function (id) { if (nodeEls[id]) nodeEls[id].setAttribute("data-state", "dormant"); });
      Object.keys(nodeEls).forEach(function (id) {
        var el = nodeEls[id];
        if (el.getAttribute("data-state") === "hidden") return;
        el.setAttribute("data-state", (s.activate || []).indexOf(id) >= 0 ? "active" : "dormant");
      });
      (s.add || []).forEach(function (id) { if ((s.activate || []).indexOf(id) < 0 && nodeEls[id]) nodeEls[id].setAttribute("data-state", "active"); });
      if (s.append) {
        var host = null;
        Object.keys(nodeEls).forEach(function (id) {
          var c = nodeEls[id].querySelector('[data-store="' + CSS.escape(s.append.store) + '"]');
          if (c) host = c;
        });
        if (host) {
          var cell = h('<div class="ila-cell' + (instant ? "" : " flash") + '"><span class="ila-cell-label">' + esc(s.append.cell.label) + "</span><b>" + esc(s.append.cell.value) + "</b></div>");
          host.appendChild(cell);
        }
      }
      (s.flow || []).forEach(function (pair) { drawWire(pair[0], pair[1], !instant); });
      (s.readouts || []).forEach(function (ro) { setReadout(ro, instant); });
      caption.textContent = s.caption || "";
      var cnt = root.querySelector("[data-count]");
      if (cnt) cnt.textContent = "STEP " + (i + 1) + " / " + steps.length + " · ITERATION " + iteration;
      var bar = root.querySelector(".ila-progress i");
      if (bar) bar.style.transform = "scaleX(" + ((i + 1) / steps.length) + ")";
      curIdx = i; appliedUpTo = i;
    }
    function jumpTo(i) {
      i = clamp(i, 0, steps.length - 1);
      resetStage();
      for (var k = 0; k <= i; k++) applyStep(k, true);
    }
    function update() {
      var t = clock.tick();
      var now = performance.now();
      var tt = loopTotal ? (t % loopTotal) : 0;
      var iter = Math.floor(t / loopTotal) + 1;
      if (iter !== iteration) { iteration = iter; resetStage(); }
      var idx = -1;
      for (var i = 0; i < steps.length; i++) if (tt >= starts[i]) idx = i;
      if (idx > appliedUpTo) {
        for (var k = appliedUpTo + 1; k <= idx; k++) applyStep(k, k < idx);
      }
      else if (idx >= 0 && idx !== curIdx && idx < appliedUpTo) jumpTo(idx);
      Object.keys(tweens).forEach(function (k) {
        var tw = tweens[k], f = clamp((now - tw.start) / tw.dur, 0, 1);
        tw.el.textContent = formatVal(tw.ro, tw.from + (tw.to - tw.from) * f);
        if (f >= 1) delete tweens[k];
      });
    }
    function frame() {
      if (!root.isConnected) return;
      update();
      requestAnimationFrame(frame);
    }
    if (REDUCED) { iteration = 1; for (var k = 0; k < steps.length; k++) applyStep(k, true); }
    else { requestAnimationFrame(frame); setInterval(update, 120); }
    return { setSuspended: function (s) { if (!REDUCED) { clock.playing = !s; syncPlayBtn(); } } };
  }

  /* ================= mounting ================= */
  function mount(el, spec) {
    if (!spec || el._ilaDone) return;
    el._ilaDone = true;
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", (spec.title || "Animated explainer"));
    var ctrl = spec.treatment === "process" ? renderProcess(el, spec) : renderTracer(el, spec);
    el._ilaCtrl = ctrl;
    if ("IntersectionObserver" in window && ctrl) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { ctrl.setSuspended(!e.isIntersecting); });
      }, { threshold: 0.08 }).observe(el);
    }
  }
  function loadEl(el) {
    var url = el.getAttribute("data-spec");
    if (!url || el._ilaLoading) return;
    el._ilaLoading = true;
    fetch(url, { credentials: "omit" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (spec) { if (spec) mount(el, spec); }).catch(function () { /* fallback stays */ });
  }
  function watchMounts(els) {
    els = els.filter(function (el) { return !el._ilaWatched; });
    els.forEach(function (el) { el._ilaWatched = true; });
    if (!("IntersectionObserver" in window)) { els.forEach(loadEl); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { loadEl(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "420px" });
    els.forEach(function (el) { io.observe(el); });
  }
  function boot() {
    watchMounts(Array.prototype.slice.call(document.querySelectorAll("[data-ila][data-spec]")));
  }
  /* Public: scan a subtree for unmounted mounts (dynamic shells call this). */
  function scan(rootEl) {
    var scope = rootEl || document;
    watchMounts(Array.prototype.slice.call(scope.querySelectorAll("[data-ila][data-spec]")));
  }
  document.addEventListener("visibilitychange", function () {
    document.querySelectorAll("[data-ila]").forEach(function (el) {
      if (el._ilaCtrl) el._ilaCtrl.setSuspended(document.hidden);
    });
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.ILAnim = { mount: mount, scan: scan };
})();
