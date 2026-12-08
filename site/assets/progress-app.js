/* =====================================================================
 * progress-app.js — Interstitium Labs learner dashboard
 * Dashboard Rebuild (owner order 2026-11-14; SPEC:
 * ~/workspace/dashboard-rebuild-20261114/SPEC.md).
 *
 * Data honesty contract: every number rendered here traces to a real
 * store — localStorage learner keys, the server progress doc
 * (/api/progress via ILAccount), curriculum-sequence.json totals,
 * /api/certificates, /api/pay/entitlements. No fabricated stats, no
 * percentages without a real denominator, no invented dates.
 * Data collectors below are the production-proven ones; the game
 * layer (XP / levels / streaks / achievements, model ildb-game-v1)
 * is a pure function of the collected sets.
 * ===================================================================== */
(function () {
  "use strict";
  var PREFIX = "il.progress.";
  var SKIP_KEYS = { "__updated_at": 1, "local_mirror": 1, "bootcamps": 1, "ilprogress_v1": 1, "profile": 1 };
  var BOOT_BUCKETS = ["console", "dynvar", "labs", "lectures", "missions", "sims", "skill"];
  var BUCKET_XP = { labs: 60, missions: 80, sims: 80, scenarios: 40, skill: 50, console: 30, dynvar: 30, lectures: 20 };
  var XP = { module: 40, lab: 60, topic: 10, evidence: 25, cert: 250 };
  /* Animated course films exist for IL-01..IL-29 (assets census
     2026-11-14); the other 8 academies carry poster treatment and are
     media-task M2 in the rebuild program — never claimed final. */
  var FILM_CODES = {};
  for (var fi = 1; fi <= 29; fi++) FILM_CODES["IL-" + (fi < 10 ? "0" + fi : "" + fi)] = 1;
  var TRACK_ORDER = ["foundations-esoteric", "programming", "security", "cloud-devsecops", "data", "math", "systems-infra", "career", "interview-prep", "cybernetics", "frontier", "philosophy"];
  var TRACK_NAMES = { "foundations-esoteric": "Foundations & Esoterica", "programming": "Programming", "security": "Security", "cloud-devsecops": "Cloud & DevSecOps", "data": "Data", "math": "Mathematics", "systems-infra": "Systems & Infrastructure", "career": "Career", "interview-prep": "Interview Prep", "cybernetics": "Cybernetics", "frontier": "Frontier", "philosophy": "Philosophy" };
  var REDUCED = false;
  try { REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function pretty(slug) { return String(slug).split(/[-_./]+/).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function setStat(k, v) { var el = document.querySelector('[data-il-stat="' + k + '"]'); if (el) el.textContent = v; }
  function parseJSON(raw) { try { var v = JSON.parse(raw); return (v && typeof v === "object") ? v : null; } catch (e) { return null; } }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function safe(name, fn) { return function () { try { return fn.apply(null, arguments); } catch (e) { if (window.console) console.warn("[ildb] " + name + " failed", e); } }; }
  function dayKey(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dayOf(ts) { var d = new Date(ts); return isNaN(d.getTime()) ? null : dayKey(d); }
  function fmtDate(ts) { var d = new Date(ts); return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10); }

  var state = {
    server: null, serverTopics: null, curriculum: null,
    counts: { topicsPaths: 0, topicsDone: 0, coursePaths: 0, courseDone: 0, bootPaths: 0, bootDone: 0 }
  };
  var model = null;       /* unified real-data model, rebuilt by buildModel() */
  var certList = [];
  var entitled = { allAccess: false, courses: [] };

  function updateStats() {
    setStat("paths", String(state.counts.topicsPaths + state.counts.coursePaths + state.counts.bootPaths));
    setStat("done", String(state.counts.topicsDone + state.counts.courseDone + state.counts.bootDone));
  }

  /* ---------------- topics checklists (il.progress.*) ---------------- */

  function collectLocalScopes() {
    var scopes = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf(PREFIX) !== 0) continue;
        var rest = k.slice(PREFIX.length).split(".");
        var scope = rest[0];
        if (!scopes[scope]) scopes[scope] = { done: 0, total: 0 };
        if (localStorage.getItem(k) === "1") scopes[scope].done++;
        scopes[scope].total++;
      }
    } catch (e) {}
    return scopes;
  }

  function resolveScope(scope) {
    var cands = ["/topics/" + scope + "/", "/topics/sequences/" + scope + "/"];
    function tryNext(idx) {
      if (idx >= cands.length) return Promise.resolve(null);
      return fetch(cands[idx], { credentials: "same-origin" }).then(function (res) {
        if (!res.ok) return tryNext(idx + 1);
        return res.text().then(function (html) {
          var doc;
          try { doc = new DOMParser().parseFromString(html, "text/html"); }
          catch (e) { return null; }
          var title = (doc.querySelector("title") || {}).textContent || pretty(scope);
          title = title.replace(/\s*[—|-]\s*Interstitium Labs.*$/i, "").trim() || pretty(scope);
          var total = 0;
          try { total = doc.querySelectorAll('[data-il-progress^="' + scope + ':"]').length; } catch (e) {}
          return { title: title, href: cands[idx], total: total };
        });
      }).catch(function () { return tryNext(idx + 1); });
    }
    return tryNext(0);
  }

  function bar(pct) {
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    return '<div class="il-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>';
  }

  function serverTopics(server) {
    var out = {};
    if (!server || typeof server !== "object") return out;
    Object.keys(server).forEach(function (k) {
      if (SKIP_KEYS[k]) return;
      var v = server[k];
      if (v && typeof v === "object" && (typeof v.done === "number" || typeof v.local_items === "number")) out[k] = v;
    });
    return out;
  }

  /* ---------------- flagship courses (collectors) ---------------- */

  function emptyCourse() { return { modules: {}, labs: {} }; }

  function absorbDocCourses(courses, out) {
    if (!courses || typeof courses !== "object") return;
    Object.keys(courses).forEach(function (cid) {
      var mods = courses[cid];
      if (!mods || typeof mods !== "object") return;
      Object.keys(mods).forEach(function (mid) {
        var e = mods[mid];
        if (e && (e === true || e.completed)) {
          var c = out[cid] || (out[cid] = emptyCourse());
          c.modules[mid] = 1;
        }
      });
    });
  }

  function absorbFlatRecord(cid, rec, out) {
    if (!rec || typeof rec !== "object") return;
    Object.keys(rec).forEach(function (key) {
      var val = rec[key];
      if (!val) return;
      if (key.indexOf("module:") === 0) {
        var c = out[cid] || (out[cid] = emptyCourse());
        c.modules[key.slice(7)] = 1;
      } else if (/^lab:[^:]+$/.test(key)) {
        var c2 = out[cid] || (out[cid] = emptyCourse());
        c2.labs[key.slice(4)] = 1;
      }
    });
  }

  function collectLocalFlagship() {
    var out = { courses: {}, lastPosition: null };
    var doc = parseJSON(lsGet("il-progress-v1") || "null");
    if (doc) {
      absorbDocCourses(doc.courses, out.courses);
      if (doc.lastPosition && doc.lastPosition.courseId) out.lastPosition = doc.lastPosition;
    }
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf("ilc:") !== 0) continue;
        var parts = k.split(":");
        if (parts.length < 3) continue;
        var cid = parts[1];
        if (!cid || cid === "__probe") continue;
        var rest = parts.slice(2).join(":");
        var v = localStorage.getItem(k);
        if (rest.indexOf("module:") === 0 && v === "1") {
          var c = out.courses[cid] || (out.courses[cid] = emptyCourse());
          c.modules[rest.slice(7)] = 1;
        } else if (/^lab:[^:]+$/.test(rest) && v === "done") {
          var c2 = out.courses[cid] || (out.courses[cid] = emptyCourse());
          c2.labs[rest.slice(4)] = 1;
        }
      }
    } catch (e) {}
    return out;
  }

  function collectServerFlagship(server) {
    var out = { courses: {}, lastPosition: null };
    if (!server || typeof server !== "object") return out;
    var doc = (server.ilprogress_v1 && typeof server.ilprogress_v1 === "object") ? server.ilprogress_v1 : null;
    if (doc) {
      absorbDocCourses(doc.courses, out.courses);
      if (doc.lastPosition && doc.lastPosition.courseId) out.lastPosition = doc.lastPosition;
    }
    Object.keys(server).forEach(function (k) {
      if (SKIP_KEYS[k]) return;
      var v = server[k];
      if (!v || typeof v !== "object") return;
      if (typeof v.done === "number" || typeof v.local_items === "number") return;
      absorbFlatRecord(k, v, out.courses);
      if (!out.courses[k] && state.curriculum && state.curriculum.byId[k]) out.courses[k] = emptyCourse();
    });
    return out;
  }

  /* ---------------- bootcamps (collectors) ---------------- */

  function doneIds(map) {
    var ids = {};
    if (!map || typeof map !== "object") return ids;
    Object.keys(map).forEach(function (id) {
      var v = map[id];
      if (v === true || v === 1 || v === "1" || v === "done") { ids[id] = 1; return; }
      if (v && typeof v === "object") {
        if (v.completed === true || v.done === true || v.last === true) { ids[id] = 1; return; }
        if (typeof v.last !== "boolean" && typeof v.c === "number" && v.c > 0) ids[id] = 1;
      }
    });
    return ids;
  }

  function collectLocalBootcamps() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf("ilb-bootcamp-") !== 0) continue;
        var rest = k.slice("ilb-bootcamp-".length);
        if (rest.slice(-3) !== "-v1") continue;
        rest = rest.slice(0, -3);
        var bucket = "scenarios", slug = rest;
        for (var b = 0; b < BOOT_BUCKETS.length; b++) {
          var suf = "-" + BOOT_BUCKETS[b];
          if (rest.length > suf.length && rest.slice(-suf.length) === suf) {
            slug = rest.slice(0, -suf.length);
            bucket = BOOT_BUCKETS[b];
            break;
          }
        }
        if (!slug) continue;
        var entry = out[slug] || (out[slug] = { buckets: {}, count: 0 });
        entry.buckets[bucket] = doneIds(parseJSON(lsGet(k) || "null") || {});
      }
    } catch (e) {}
    Object.keys(out).forEach(function (s) {
      var n = 0;
      Object.keys(out[s].buckets).forEach(function (b) { n += Object.keys(out[s].buckets[b]).length; });
      out[s].count = n;
    });
    return out;
  }

  function readEvidence() {
    var items = [];
    try { items = JSON.parse(localStorage.getItem("il.evidence.feed.v1") || "[]") || []; } catch (e) {}
    return Array.isArray(items) ? items : [];
  }

  function readGoals() {
    var raw = parseJSON(lsGet("il-goals-v1") || "null");
    var out = [];
    function push(v) { if (typeof v === "string" && v.trim() && out.length < 4) out.push(v.trim()); }
    function fromObj(g) { if (!g || typeof g !== "object") return; push(g.title || g.text || g.name || g.goal || g.summary || ""); }
    if (Array.isArray(raw)) raw.forEach(function (g) { if (typeof g === "string") push(g); else fromObj(g); });
    else if (raw && typeof raw === "object") {
      var arr = raw.goals || raw.items || raw.list || null;
      if (Array.isArray(arr)) arr.forEach(function (g) { if (typeof g === "string") push(g); else fromObj(g); });
    }
    return out;
  }

  /* ---------------- unified model ---------------- */

  function buildModel() {
    var local = collectLocalFlagship();
    var srv = collectServerFlagship(state.server);
    var byId = (state.curriculum && state.curriculum.byId) || {};
    var courses = {};
    function ensure(cid) { return courses[cid] || (courses[cid] = { modules: {}, labs: {}, done: 0, labsDone: 0, total: 0, pct: null, meta: byId[cid] || null }); }
    [local.courses, srv.courses].forEach(function (src) {
      Object.keys(src).forEach(function (cid) {
        var c = ensure(cid);
        Object.keys(src[cid].modules).forEach(function (m) { c.modules[m] = 1; });
        Object.keys(src[cid].labs).forEach(function (l) { c.labs[l] = 1; });
      });
    });
    Object.keys(courses).forEach(function (cid) {
      var c = courses[cid];
      c.done = Object.keys(c.modules).length;
      c.labsDone = Object.keys(c.labs).length;
      c.total = c.meta && Array.isArray(c.meta.modules) ? c.meta.modules.length : 0;
      c.pct = c.total > 0 ? Math.round(c.done / c.total * 100) : null;
    });
    var lp = local.lastPosition;
    if (srv.lastPosition && (!lp || String(srv.lastPosition.timestamp || "") >= String(lp.timestamp || ""))) lp = srv.lastPosition;

    var localScopes = collectLocalScopes();
    var topics = {};
    Object.keys(localScopes).forEach(function (s) { topics[s] = { localDone: localScopes[s].done, localTotal: localScopes[s].total, serverDone: 0 }; });
    if (state.serverTopics) Object.keys(state.serverTopics).forEach(function (s) {
      var t = topics[s] || (topics[s] = { localDone: 0, localTotal: 0, serverDone: 0 });
      var v = state.serverTopics[s];
      if (v && typeof v.done === "number") t.serverDone = v.done;
    });
    Object.keys(topics).forEach(function (s) { topics[s].mergedDone = Math.max(topics[s].localDone, topics[s].serverDone); });

    var localBoot = collectLocalBootcamps();
    var srvBoot = (state.server && state.server.bootcamps && typeof state.server.bootcamps === "object") ? state.server.bootcamps : {};
    var boots = {};
    function ensureBoot(slug) { return boots[slug] || (boots[slug] = { buckets: {}, count: 0 }); }
    Object.keys(localBoot).forEach(function (s) {
      var b = ensureBoot(s);
      Object.keys(localBoot[s].buckets).forEach(function (bk) {
        var set = b.buckets[bk] || (b.buckets[bk] = {});
        Object.keys(localBoot[s].buckets[bk]).forEach(function (id) { set[id] = 1; });
      });
    });
    Object.keys(srvBoot).forEach(function (s) {
      if (!srvBoot[s] || typeof srvBoot[s] !== "object") return;
      var b = ensureBoot(s);
      Object.keys(srvBoot[s]).forEach(function (bk) {
        var ids = doneIds(srvBoot[s][bk]);
        var set = b.buckets[bk] || (b.buckets[bk] = {});
        Object.keys(ids).forEach(function (id) { set[id] = 1; });
      });
    });
    var bootItems = 0, bucketTotals = {};
    Object.keys(boots).forEach(function (s) {
      var n = 0;
      Object.keys(boots[s].buckets).forEach(function (bk) {
        var c = Object.keys(boots[s].buckets[bk]).length;
        n += c; bucketTotals[bk] = (bucketTotals[bk] || 0) + c;
      });
      boots[s].count = n; bootItems += n;
    });

    var evidence = readEvidence();
    var days = {};
    function addDay(ts) { var k = dayOf(ts); if (k) days[k] = 1; }
    evidence.forEach(function (it) { if (it && it.t) addDay(it.t); });
    certList.forEach(function (c) { if (c && c.issued_at) addDay(c.issued_at); });
    if (state.server && state.server.__updated_at) addDay(state.server.__updated_at);
    if (state.serverTopics) Object.keys(state.serverTopics).forEach(function (s) { var v = state.serverTopics[s]; if (v && v.updated_at) addDay(v.updated_at); });
    if (lp && lp.timestamp) addDay(lp.timestamp);
    var meta = parseJSON(lsGet("il.sync.meta.v1") || "null");
    (function scan(o, depth) {
      if (!o || typeof o !== "object" || depth > 3) return;
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if (typeof v === "string" && /\d{4}-\d{2}-\d{2}/.test(v)) addDay(v);
        else if (v && typeof v === "object") scan(v, depth + 1);
      });
    })(meta, 0);

    var flagModules = 0, flagLabs = 0;
    Object.keys(courses).forEach(function (cid) { flagModules += courses[cid].done; flagLabs += courses[cid].labsDone; });
    var topicsDoneMerged = 0, topicsDoneLocal = 0;
    Object.keys(topics).forEach(function (s) { topicsDoneMerged += topics[s].mergedDone; topicsDoneLocal += topics[s].localDone; });

    var xp = flagModules * XP.module + flagLabs * XP.lab + topicsDoneMerged * XP.topic +
      evidence.length * XP.evidence + certList.length * XP.cert;
    Object.keys(bucketTotals).forEach(function (bk) { xp += bucketTotals[bk] * (BUCKET_XP[bk] || 30); });

    var coursesStarted = Object.keys(courses).filter(function (cid) { return courses[cid].done + courses[cid].labsDone > 0 || (lp && lp.courseId === cid); });
    model = {
      courses: courses, topics: topics, boots: boots, evidence: evidence, certs: certList,
      goals: readGoals(), lastPosition: lp, days: days,
      flagModules: flagModules, flagLabs: flagLabs, bootItems: bootItems, bucketTotals: bucketTotals,
      topicsDoneMerged: topicsDoneMerged,
      pathsStarted: Object.keys(topics).length + coursesStarted.length + Object.keys(boots).length,
      totalDoneMerged: flagModules + flagLabs + topicsDoneMerged + bootItems,
      xp: xp
    };
    /* legacy stat semantics (this-device counts) preserved */
    state.counts.topicsPaths = Object.keys(topics).length;
    state.counts.topicsDone = topicsDoneLocal;
    state.counts.coursePaths = coursesStarted.length;
    var localDone = 0;
    Object.keys(local.courses).forEach(function (c) { localDone += Object.keys(local.courses[c].modules).length + Object.keys(local.courses[c].labs).length; });
    state.counts.courseDone = localDone;
    state.counts.bootPaths = Object.keys(localBoot).length;
    var lb = 0;
    Object.keys(localBoot).forEach(function (s) { lb += localBoot[s].count; });
    state.counts.bootDone = lb;
    return model;
  }

  /* ---------------- game engine (ildb-game-v1) ---------------- */

  function levelFor(xp) {
    var level = 1, acc = 0, cost = 100;
    while (xp >= acc + cost) { acc += cost; level++; cost += 50; }
    return { level: level, into: xp - acc, need: cost, pct: Math.max(0, Math.min(100, Math.round((xp - acc) / cost * 100))) };
  }
  function rankFor(level) {
    if (level >= 21) return "Luminary of the Interstitium";
    if (level >= 17) return "Grandmaster";
    if (level >= 13) return "Master";
    if (level >= 10) return "Expert";
    if (level >= 7) return "Specialist";
    if (level >= 5) return "Adept";
    if (level >= 3) return "Apprentice";
    return "Initiate";
  }
  function streaks(days) {
    var keys = Object.keys(days).sort();
    var total = keys.length;
    var longest = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      if (prev) {
        var diff = Math.round((new Date(k + "T12:00:00") - new Date(prev + "T12:00:00")) / 86400000);
        run = diff === 1 ? run + 1 : 1;
      } else run = 1;
      if (run > longest) longest = run;
      prev = k;
    });
    var today = dayKey(new Date());
    var y = new Date(); y.setDate(y.getDate() - 1);
    var yesterday = dayKey(y);
    var current = 0, cursor = null;
    if (days[today]) cursor = today; else if (days[yesterday]) cursor = yesterday;
    if (cursor) {
      var d = new Date(cursor + "T12:00:00");
      while (days[dayKey(d)]) { current++; d.setDate(d.getDate() - 1); }
    }
    return { current: current, longest: longest, totalDays: total, todayActive: !!days[today], alive: current > 0 };
  }

  var BADGES = [
    { id: "first-light", icon: "🌅", name: "First Light", desc: "Complete your first item of any kind", test: function (m) { return { n: m.totalDoneMerged, need: 1, unit: "item" }; } },
    { id: "path-finder", icon: "🧭", name: "Path Finder", desc: "Start 3 paths, academies, or bootcamps", test: function (m) { return { n: m.pathsStarted, need: 3, unit: "started" }; } },
    { id: "many-roads", icon: "🛣️", name: "Many Roads", desc: "Start 5 paths, academies, or bootcamps", test: function (m) { return { n: m.pathsStarted, need: 5, unit: "started" }; } },
    { id: "deep-diver", icon: "🤿", name: "Deep Diver", desc: "Finish a flagship academy at 100%", test: function (m) { var any = Object.keys(m.courses).some(function (c) { return m.courses[c].pct === 100; }); return { n: any ? 1 : 0, need: 1, unit: "academy at 100%" }; } },
    { id: "lab-rat", icon: "🧪", name: "Lab Rat", desc: "Complete 10 hands-on labs", test: function (m) { return { n: m.flagLabs + (m.bucketTotals.labs || 0), need: 10, unit: "labs" }; } },
    { id: "mission-runner", icon: "🎯", name: "Mission Runner", desc: "Complete 10 bootcamp missions", test: function (m) { return { n: m.bucketTotals.missions || 0, need: 10, unit: "missions" }; } },
    { id: "sim-ace", icon: "🕹️", name: "Simulation Ace", desc: "Complete 5 simulations", test: function (m) { return { n: m.bucketTotals.sims || 0, need: 5, unit: "simulations" }; } },
    { id: "evidence-builder", icon: "🏗️", name: "Evidence Builder", desc: "Log 10 evidence entries", test: function (m) { return { n: m.evidence.length, need: 10, unit: "entries" }; } },
    { id: "portfolio-pro", icon: "💼", name: "Portfolio Pro", desc: "Log 25 evidence entries", test: function (m) { return { n: m.evidence.length, need: 25, unit: "entries" }; } },
    { id: "certified", icon: "📜", name: "Certified", desc: "Earn your first certificate", test: function (m) { return { n: m.certs.length, need: 1, unit: "certificate", date: m.certs.length ? m.certs[0].issued_at : null }; } },
    { id: "bootcamp-veteran", icon: "🎖️", name: "Bootcamp Veteran", desc: "Complete 50 bootcamp items", test: function (m) { return { n: m.bootItems, need: 50, unit: "items" }; } },
    { id: "scholar", icon: "📚", name: "Scholar", desc: "Earn 500 XP", test: function (m) { return { n: m.xp, need: 500, unit: "XP" }; } },
    { id: "sage", icon: "🦉", name: "Sage", desc: "Earn 1,500 XP", test: function (m) { return { n: m.xp, need: 1500, unit: "XP" }; } },
    { id: "grandmaster", icon: "👑", name: "Grandmaster", desc: "Earn 4,000 XP", test: function (m) { return { n: m.xp, need: 4000, unit: "XP" }; } },
    { id: "flame-keeper", icon: "🔥", name: "Flame Keeper", desc: "Hold a 3-day activity streak", test: function (m, s) { return { n: s.longest, need: 3, unit: "days" }; } },
    { id: "flame-eternal", icon: "☀️", name: "Flame Eternal", desc: "Hold a 7-day activity streak", test: function (m, s) { return { n: s.longest, need: 7, unit: "days" }; } },
    { id: "all-access", icon: "🔑", name: "All-Access", desc: "Hold an active course enrollment", test: function () { return { n: (entitled.allAccess || entitled.courses.length) ? 1 : 0, need: 1, unit: "enrollment" }; } }
  ];
  function evalBadges(m, s) {
    return BADGES.map(function (b) {
      var r = b.test(m, s);
      return { def: b, earned: r.n >= r.need, n: r.n, need: r.need, unit: r.unit, date: r.date || null, gap: Math.max(0, r.need - r.n) };
    });
  }

  /* ---------------- shared render helpers ---------------- */

  function ringSVG(pct, size, sw) {
    size = size || 38; sw = sw || 4;
    var r = (size - sw) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '" aria-hidden="true">' +
      '<circle class="bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + sw + '"/>' +
      '<circle class="fg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + sw + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>';
  }
  function miniRing(pct, label) {
    return '<span class="ildb-miniring">' + ringSVG(pct == null ? 0 : pct, 38, 4) + "<span>" + esc(label) + "</span></span>";
  }
  function filmHTML(code, cls) {
    var poster = "/assets/cinematic/courses/" + code + "-hero.webp";
    if (FILM_CODES[code]) {
      return '<div class="ildb-film ' + (cls || "") + '"><video muted loop playsinline preload="none" poster="' + poster + '" src="/assets/cinematic/courses-anim/' + code + '.mp4" data-ildb-lazyvideo aria-hidden="true"></video></div>';
    }
    return '<div class="ildb-film ' + (cls || "") + '"><span style="position:absolute;inset:auto 0 0 0;padding:.4rem .6rem;font-family:\'Space Grotesk\',sans-serif;font-weight:700;color:rgba(201,162,39,.5);font-size:1.3rem">' + esc(code) + '</span><img class="ildb-kenburns" loading="lazy" src="' + poster + '" alt="" onerror="this.style.display=\'none\'"/></div>';
  }
  function courseHref(c, moduleId) {
    var slug = c.meta ? (c.meta.slug || "") : "";
    var cid = c.id || "";
    var href = "/university/course.html?course=" + encodeURIComponent(slug || cid);
    if (moduleId) href += "&module=" + encodeURIComponent(moduleId);
    return href;
  }
  function countUp(el, target) {
    if (!el) return;
    target = parseInt(target, 10) || 0;
    if (REDUCED || !window.requestAnimationFrame) { el.textContent = String(target); return; }
    var start = null, dur = 750;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var videoObserver = null;
  function watchVideos(root) {
    if (REDUCED || !("IntersectionObserver" in window)) return;
    if (!videoObserver) {
      videoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var v = en.target;
          if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { rootMargin: "80px" });
    }
    $all("video[data-ildb-lazyvideo]").forEach(function (v) { videoObserver.observe(v); });
  }

  /* ---------------- hero / HUD / guides / continue / stats ---------------- */

  var renderHero = safe("hero", function () {
    if (!model) return;
    var lv = levelFor(model.xp);
    var s = streaks(model.days);
    var lvlEl = $("[data-ildb-level]"); if (lvlEl) lvlEl.textContent = String(lv.level);
    var rankEl = $("[data-ildb-rank]"); if (rankEl) rankEl.textContent = "Level " + lv.level + " · " + rankFor(lv.level);
    var fg = $("[data-ildb-ring-fg]");
    if (fg) { var C = 326.7; fg.style.strokeDashoffset = String(C * (1 - lv.pct / 100)); }
    var barEl = $("[data-ildb-xpbar]"); if (barEl) barEl.style.width = lv.pct + "%";
    var wrap = $("[data-ildb-xpbar-wrap]"); if (wrap) wrap.setAttribute("aria-valuenow", String(lv.pct));
    var xn = $("[data-ildb-xp-num]"); if (xn) xn.textContent = model.xp.toLocaleString("en-US");
    var xnext = $("[data-ildb-xp-next]");
    if (xnext) xnext.textContent = (lv.need - lv.into).toLocaleString("en-US") + " XP to Level " + (lv.level + 1);
    var flame = $("[data-ildb-flame]");
    var fnum = $("[data-ildb-flame-num]"), fsub = $("[data-ildb-flame-sub]");
    if (flame && fnum && fsub) {
      if (s.current > 0) {
        flame.classList.remove("dead");
        fnum.textContent = String(s.current);
        fsub.textContent = "day streak · best " + s.longest + " · " + s.totalDays + " active days" + (s.todayActive ? "" : " — at risk, act today");
      } else {
        flame.classList.add("dead");
        fnum.textContent = "0";
        fsub.textContent = s.totalDays > 0 ? "day streak — complete anything to light it · " + s.totalDays + " active days so far" : "day streak — complete anything to light it";
      }
    }
    var hudL = $("[data-ildb-hud-level]"); if (hudL) hudL.textContent = String(lv.level);
    var hudB = $("[data-ildb-hud-xpbar]"); if (hudB) hudB.style.width = lv.pct + "%";
    var hudX = $("[data-ildb-hud-xp]"); if (hudX) hudX.textContent = model.xp.toLocaleString("en-US") + " XP";
    var hudF = $("[data-ildb-hud-flame]"); if (hudF) hudF.textContent = "🔥 " + s.current;
    var xpTile = $("[data-ildb-stat-xp]"); countUp(xpTile, model.xp);
    var xpSub = $("[data-ildb-stat-xpsub]");
    if (xpSub) xpSub.textContent = "Level " + lv.level + " · " + rankFor(lv.level);
  });

  function startedCoursesSorted() {
    if (!model) return [];
    return Object.keys(model.courses).map(function (cid) {
      var c = model.courses[cid]; c.id = cid; return c;
    }).filter(function (c) { return c.done + c.labsDone > 0; })
      .sort(function (a, b) { return (a.pct || 0) - (b.pct || 0); });
  }

  var renderGuides = safe("guides", function () {
    if (!model) return;
    var noah = $("[data-ildb-guide-noah]"), gen = $("[data-ildb-guide-genesis]");
    var lp = model.lastPosition;
    var started = startedCoursesSorted();
    if (noah) {
      if (lp && lp.courseId && model.courses[lp.courseId]) {
        var c0 = model.courses[lp.courseId];
        noah.textContent = "Pick up " + (c0.meta ? c0.meta.title : pretty(lp.courseId)) + " where you left off" + (lp.moduleId ? " — module " + lp.moduleId + " is next, worth 40 XP." : ".");
      } else if (started.length) {
        var c1 = started[0];
        noah.textContent = (c1.meta ? c1.meta.title : pretty(c1.id)) + " sits at " + (c1.pct == null ? c1.done + " items" : c1.pct + "%") + " — one more module moves the ring.";
      } else if (model.totalDoneMerged > 0) {
        noah.textContent = "Strong work — " + model.totalDoneMerged + " items banked. The academy map below shows your next frontier.";
      } else {
        noah.textContent = "Start with the timed diagnostic — I score it, Genesis maps your gaps, and your first quest appears right here.";
      }
    }
    if (gen) {
      var s = streaks(model.days);
      var evals = evalBadges(model, s);
      var locked = evals.filter(function (e) { return !e.earned && e.need > 1; })
        .sort(function (a, b) { return (a.gap / a.need) - (b.gap / b.need); });
      var earnedCount = evals.filter(function (e) { return e.earned; }).length;
      if (locked.length) {
        var b0 = locked[0];
        gen.textContent = b0.def.name + " is within reach — " + b0.gap + " more " + b0.unit + " and the medallion is yours.";
      } else if (model.certs.length) {
        gen.textContent = "Latest honor: Certified — sealed " + fmtDate(model.certs[0].issued_at) + ". The full showcase is below.";
      } else if (earnedCount > 0) {
        gen.textContent = earnedCount + (earnedCount === 1 ? " honor" : " honors") + " earned so far — the wall below tracks them all.";
      } else {
        gen.textContent = "Your first honor, First Light, is a single completed item away.";
      }
    }
  });

  var renderContinue = safe("continue", function () {
    var mount = $("[data-ildb-continue]");
    if (!mount || !model) return;
    var lp = model.lastPosition;
    var target = null;
    if (lp && lp.courseId && model.courses[lp.courseId]) { target = model.courses[lp.courseId]; target.id = lp.courseId; }
    if (!target) {
      var started = startedCoursesSorted().filter(function (c) { return c.pct !== 100; });
      if (started.length) target = started[0];
    }
    if (!target) {
      mount.innerHTML = '<div class="ildb-continue"><div class="ildb-continue-body">' +
        '<p class="il-kicker">Begin</p><h3 class="ildb-continue-title">Your first quest awaits</h3>' +
        '<p class="il-muted">No course in progress yet. Take the timed diagnostic to get a scored gap map, or open the catalog and choose your first academy.</p>' +
        '<p style="display:flex;gap:.7rem;flex-wrap:wrap"><a class="il-btn" href="/start/">Take the diagnostic</a>' +
        '<a class="il-btn il-btn-ghost" href="/bootcamp-catalog/">Open the catalog</a></p></div>' +
        '<div class="ildb-film"><video muted loop playsinline preload="none" poster="/assets/noah/noah-neural-poster.webp" src="/assets/noah/noah-neural-loop.mp4" data-ildb-lazyvideo aria-hidden="true"></video></div></div>';
      watchVideos();
      return;
    }
    var meta = target.meta || {};
    var title = meta.title || pretty(target.id);
    var deep = !!(lp && lp.courseId === target.id && lp.moduleId);
    var pctTxt = target.total > 0 ? target.done + " of " + target.total + " modules (" + target.pct + "%)" : target.done + " modules completed";
    mount.innerHTML = '<div class="ildb-continue">' + filmHTML(meta.code || "", "") +
      '<div class="ildb-continue-body"><p class="il-kicker">' + esc(meta.code || "Quest") + (deep ? " · Resume point saved" : "") + '</p>' +
      '<h3 class="ildb-continue-title">' + esc(title) + '</h3>' +
      '<p>' + miniRing(target.pct, pctTxt + (target.labsDone ? " · " + target.labsDone + " labs done" : "")) + '</p>' +
      '<p><a class="il-btn" href="' + esc(courseHref(target, deep ? lp.moduleId : null)) + '">' + (deep ? "Resume course" : "Continue course") + '</a></p></div></div>';
    watchVideos();
  });

  /* ---------------- academy map ---------------- */

  var renderMap = safe("map", function () {
    var mount = $("[data-ildb-map]");
    if (!mount) return;
    if (!state.curriculum) { mount.innerHTML = '<div class="ildb-empty" style="margin-top:1rem">Charting the academies…</div>'; return; }
    var courses = state.curriculum.courses || [];
    var byTrack = {};
    courses.forEach(function (c) { (byTrack[c.track || "other"] = byTrack[c.track || "other"] || []).push(c); });
    var order = TRACK_ORDER.filter(function (t) { return byTrack[t]; });
    Object.keys(byTrack).forEach(function (t) { if (order.indexOf(t) < 0) order.push(t); });
    mount.innerHTML = order.map(function (track) {
      var list = byTrack[track];
      var tDone = 0, tTotal = 0;
      list.forEach(function (c) { var mc = model.courses[c.courseId]; tDone += mc ? mc.done : 0; tTotal += Array.isArray(c.modules) ? c.modules.length : 0; });
      var tPct = tTotal > 0 ? Math.round(tDone / tTotal * 100) : 0;
      var tiles = list.map(function (c) {
        var mc = model.courses[c.courseId];
        var done = mc ? mc.done : 0, total = Array.isArray(c.modules) ? c.modules.length : 0;
        var pct = total > 0 ? Math.round(done / total * 100) : null;
        var st = pct === 100 ? '<span class="ildb-acad-state done">Complete</span>' : (done > 0 ? '<span class="ildb-acad-state started">In progress</span>' : '<span class="ildb-acad-state">Not started</span>');
        var href = "/university/course.html?course=" + encodeURIComponent(c.slug || c.courseId);
        return '<a class="ildb-acad" href="' + esc(href) + '">' + filmHTML(c.code || "", "") +
          '<span class="ildb-acad-body"><span class="il-kicker">' + esc(c.code || "") + '</span>' +
          '<span class="ildb-acad-title">' + esc(c.title || pretty(c.courseId)) + '</span>' +
          '<span class="ildb-acad-meta">' + miniRing(pct, total > 0 ? done + "/" + total + " modules" : done + " modules") + st + '</span>' +
          '<span class="il-muted" style="font-size:.72rem">' + (c.hours ? esc(c.hours) + " hours" : "") + '</span></span></a>';
      }).join("");
      return '<div class="ildb-track"><div class="ildb-track-head"><h3>' + esc(TRACK_NAMES[track] || pretty(track)) + '</h3>' +
        '<span class="ildb-track-pct">' + list.length + (list.length === 1 ? " academy" : " academies") + " · " + tPct + "% explored</span></div>" +
        '<div class="ildb-map">' + tiles + "</div></div>";
    }).join("");
    watchVideos(mount);
  });

  /* ---------------- quests ---------------- */

  var renderQuests = safe("quests", function () {
    var mount = $("[data-ildb-quests]");
    if (!mount || !model) return;
    var s = streaks(model.days);
    var quests = [];
    var lp = model.lastPosition;
    var started = startedCoursesSorted().filter(function (c) { return c.pct !== 100; });
    var usedCourse = null;
    if (lp && lp.courseId && model.courses[lp.courseId]) {
      var c0 = model.courses[lp.courseId]; c0.id = lp.courseId; usedCourse = lp.courseId;
      quests.push({ icon: "▶", title: "Resume " + (c0.meta ? c0.meta.title : pretty(lp.courseId)), sub: lp.moduleId ? "Module " + lp.moduleId + " is waiting at your saved position" : "Your saved position is waiting", xp: "+40 XP", href: courseHref(c0, lp.moduleId || null), done: false });
    }
    var next = started.filter(function (c) { return c.id !== usedCourse; })[0];
    if (next) {
      quests.push({ icon: "◆", title: "Advance " + (next.meta ? next.meta.title : pretty(next.id)), sub: "Next module completed moves this academy" + (next.pct != null ? " past " + next.pct + "%" : ""), xp: "+40 XP", href: courseHref(next, null), done: false });
    }
    if (s.todayActive) {
      quests.push({ icon: "✓", title: "Flame kept today", sub: "Your " + s.current + "-day streak is alive — anything more today is bonus", xp: "KEPT", href: null, done: true });
    } else if (s.alive) {
      quests.push({ icon: "🔥", title: "Keep the flame alive", sub: "Complete anything today to hold your " + s.current + "-day streak", xp: "STREAK", href: null, done: false });
    }
    model.goals.slice(0, 2).forEach(function (g) {
      quests.push({ icon: "✦", title: g.length > 90 ? g.slice(0, 90) + "…" : g, sub: "From your goals, kept with Noah & Genesis", xp: "GOAL", href: "/noah/", done: false });
    });
    if (!quests.length) {
      quests.push({ icon: "✦", title: "Take the timed diagnostic", sub: "Noah scores it, Genesis maps your gaps — your first quest log starts here", xp: "START", href: "/start/", done: false });
      quests.push({ icon: "◆", title: "Open your first academy", sub: "37 academies on the map above — pick a track and begin", xp: "START", href: "/bootcamp-catalog/", done: false });
    }
    mount.innerHTML = quests.slice(0, 4).map(function (q) {
      var inner = '<span class="ildb-quest-check">' + (q.done ? "✓" : q.icon) + '</span><span><span class="ildb-quest-title">' + esc(q.title) + '</span><br/><span class="ildb-quest-sub">' + esc(q.sub) + '</span></span><span class="ildb-quest-xp">' + esc(q.xp) + "</span>";
      return q.href ? '<a class="ildb-quest' + (q.done ? " done" : "") + '" href="' + esc(q.href) + '">' + inner + "</a>"
                    : '<div class="ildb-quest' + (q.done ? " done" : "") + '">' + inner + "</div>";
    }).join("");
  });

  /* ---------------- achievements ---------------- */

  var renderBadges = safe("badges", function () {
    var mount = $("[data-ildb-badges]");
    if (!mount || !model) return;
    var s = streaks(model.days);
    var evals = evalBadges(model, s);
    var earned = evals.filter(function (e) { return e.earned; });
    var countEl = $("[data-ildb-badge-count]");
    if (countEl) countEl.textContent = earned.length + " of " + evals.length + " earned";
    var seenRaw = lsGet("ildb.badges.seen.v1");
    var seen = null;
    try { seen = seenRaw ? JSON.parse(seenRaw) : null; } catch (e) { seen = null; }
    var earnedIds = earned.map(function (e) { return e.def.id; });
    var newIds = [];
    if (seen === null) { lsSet("ildb.badges.seen.v1", JSON.stringify(earnedIds)); }
    else {
      newIds = earnedIds.filter(function (id) { return seen.indexOf(id) < 0; });
      if (newIds.length) {
        lsSet("ildb.badges.seen.v1", JSON.stringify(earnedIds));
        try { window.dispatchEvent(new CustomEvent("ildb:achievement", { detail: { ids: newIds } })); } catch (e) {}
      }
    }
    var lv = levelFor(model.xp);
    var seenLv = parseInt(lsGet("ildb.level.seen.v1") || "0", 10);
    if (seenLv && lv.level > seenLv) { try { window.dispatchEvent(new CustomEvent("ildb:levelup", { detail: { level: lv.level } })); } catch (e) {} }
    if (lv.level !== seenLv) lsSet("ildb.level.seen.v1", String(lv.level));
    mount.innerHTML = evals.map(function (e) {
      var isNew = newIds.indexOf(e.def.id) >= 0;
      var foot = e.earned
        ? (e.date ? '<p class="ildb-badge-date">Sealed ' + esc(fmtDate(e.date)) + "</p>" : '<p class="ildb-badge-date">Earned</p>')
        : '<p class="ildb-badge-gap">' + e.gap + " more " + esc(e.unit) + " · " + e.n + "/" + e.need + "</p>";
      return '<div class="ildb-badge' + (e.earned ? "" : " locked") + (isNew ? " new" : "") + '">' +
        '<div class="ildb-medal" aria-hidden="true">' + e.def.icon + '</div>' +
        '<p class="ildb-badge-name">' + esc(e.def.name) + '</p>' +
        '<p class="ildb-badge-desc">' + esc(e.def.desc) + "</p>" + foot + "</div>";
    }).join("");
  });

  /* ---------------- courses deck / bootcamps / paths ---------------- */

  var renderFlagship = safe("flagship", function () {
    var grid = $("[data-il-course-grid]");
    if (!grid || !model) return;
    var lp = model.lastPosition;
    var list = Object.keys(model.courses).map(function (cid) { var c = model.courses[cid]; c.id = cid; return c; })
      .filter(function (c) { return c.done + c.labsDone > 0 || (lp && lp.courseId === c.id); })
      .sort(function (a, b) {
        if (lp) { if (a.id === lp.courseId) return -1; if (b.id === lp.courseId) return 1; }
        return (b.pct || 0) - (a.pct || 0);
      });
    if (!list.length) {
      grid.innerHTML = '<div class="ildb-empty"><b>No flagship course progress yet.</b><br/>Browse the <a href="/university/" style="color:#7dd3fc">course catalog</a> and your courses will appear here.</div>';
      return;
    }
    grid.innerHTML = list.map(function (c) {
      var meta = c.meta || {};
      var title = meta.title || pretty(c.id);
      var deep = !!(lp && lp.courseId === c.id && lp.moduleId);
      var body = c.total > 0
        ? bar(c.pct) + '<p class="il-muted mt-1">' + c.done + " of " + c.total + " modules completed (" + c.pct + "%)</p>"
        : '<p class="il-muted">' + c.done + " module" + (c.done === 1 ? "" : "s") + " completed</p>";
      return '<div class="ildb-course">' + filmHTML(meta.code || "", "") +
        '<div class="ildb-course-body">' + (meta.code ? '<p class="il-kicker">' + esc(meta.code) + "</p>" : "") +
        '<h3 class="font-semibold">' + esc(title) + '</h3><div>' + body + '</div>' +
        (c.labsDone ? '<div class="ildb-chips"><span class="ildb-chip"><b>' + c.labsDone + "</b> labs done</span></div>" : "") +
        '<p style="margin-top:auto"><a class="il-link" href="' + esc(courseHref(c, deep ? lp.moduleId : null)) + '">' + (deep || c.done > 0 ? "Resume course" : "Open course") + "</a></p></div></div>";
    }).join("");
    watchVideos(grid);
  });

  var renderBootcamps = safe("bootcamps", function () {
    var grid = $("[data-il-bootcamp-grid]");
    if (!grid || !model) return;
    var list = Object.keys(model.boots).sort();
    if (!list.length) {
      grid.innerHTML = '<div class="ildb-empty"><b>No bootcamp progress yet.</b><br/>Pick a <a href="/bootcamp-catalog/" style="color:#7dd3fc">certification bootcamp</a> and your completed work will appear here.</div>';
      return;
    }
    grid.innerHTML = list.map(function (slug) {
      var b = model.boots[slug];
      var chips = Object.keys(b.buckets).sort().map(function (bk) {
        return '<span class="ildb-chip">' + esc(bk) + " <b>" + Object.keys(b.buckets[bk]).length + "</b></span>";
      }).join("");
      return '<div class="ildb-bootrow"><div style="flex:1"><h3 class="font-semibold">' + esc(pretty(slug)) + '</h3>' +
        '<p class="il-muted mt-1">' + b.count + " item" + (b.count === 1 ? "" : "s") + ' completed</p>' +
        '<div class="ildb-chips" style="margin-top:.5rem">' + chips + '</div></div>' +
        '<a class="il-btn il-btn-ghost" href="/bootcamps/' + encodeURIComponent(slug) + '/">Open</a></div>';
    }).join("");
  });

  var renderTopics = safe("topics", function (localScopes, serverProgress) {
    var grid = $("[data-il-path-grid]");
    if (!grid) return;
    var keys = {};
    Object.keys(localScopes).forEach(function (s) { keys[s] = 1; });
    if (serverProgress) Object.keys(serverProgress).forEach(function (k) {
      if (k === "__updated_at" || k === "local_mirror") return;
      if (serverProgress[k] && typeof serverProgress[k] === "object") keys[k] = 1;
    });
    var slugs = Object.keys(keys).sort();
    if (!slugs.length) {
      grid.innerHTML = '<div class="ildb-empty"><b>Nothing yet.</b><br/>Work through any <a href="/topics/" style="color:#7dd3fc">learning path</a> and your progress will appear here.</div>';
      return;
    }
    grid.innerHTML = slugs.map(function (s) {
      return '<div class="ildb-pathrow" data-il-path-card="' + esc(s) + '">' +
        '<h3 class="font-semibold" data-il-path-title>' + esc(pretty(s)) + "</h3>" +
        '<p class="il-muted" data-il-path-link></p>' +
        '<div class="mt-3"><p class="il-muted">This device</p>' + bar(0) + '<p class="il-muted mt-1" data-il-path-local></p></div>' +
        '<div class="mt-3"><p class="il-muted">Account</p><div data-il-path-server><p class="il-muted">—</p></div></div></div>';
    }).join("");
    slugs.forEach(function (s) {
      var card = grid.querySelector('[data-il-path-card="' + s + '"]');
      var local = localScopes[s];
      var done = local ? local.done : 0;
      var server = serverProgress && serverProgress[s];
      function paint(total, href, title) {
        if (!card) return;
        if (title) card.querySelector("[data-il-path-title]").textContent = title;
        if (href) card.querySelector("[data-il-path-link]").innerHTML = '<a class="il-link" href="' + esc(href) + '">Open path</a>';
        var label = card.querySelector("[data-il-path-local]");
        if (total > 0) {
          card.querySelectorAll(".il-bar")[0].innerHTML = '<i style="width:' + Math.min(100, Math.round(done / total * 100)) + '%"></i>';
          label.textContent = done + " of " + total + " items completed";
        } else {
          label.textContent = done + " items completed";
        }
        var srvBox = card.querySelector("[data-il-path-server]");
        if (server && typeof server === "object" && typeof server.done === "number" && typeof server.total === "number" && server.total > 0) {
          srvBox.innerHTML = bar(server.done / server.total * 100) + '<p class="il-muted mt-1">' + server.done + " of " + server.total + " items (synced)</p>";
        } else if (server && typeof server === "object") {
          srvBox.innerHTML = '<p class="il-muted">' + (typeof server.done === "number" ? server.done + " items synced" : "Synced record present") + "</p>";
        } else {
          srvBox.innerHTML = '<p class="il-muted">Not synced yet</p>';
        }
      }
      if (local) resolveScope(s).then(function (r) { paint(r ? r.total : 0, r ? r.href : null, r ? r.title : null); });
      else paint(server && typeof server.total === "number" ? server.total : 0, null, null);
    });
  });

  /* ---------------- evidence + certificates ---------------- */

  var renderEvidence = safe("evidence", function () {
    var grid = $("[data-il-ev-grid]");
    var items = model ? model.evidence : readEvidence();
    setStat("evidence", String(items.length));
    if (!grid) return;
    if (!items.length) {
      grid.innerHTML = '<div class="ildb-empty"><b>No evidence yet.</b><br/>Complete challenges, demos, or labs — verified work lands here as your portfolio.</div>';
      return;
    }
    grid.innerHTML = items.slice(0, 24).map(function (it) {
      return '<div class="ildb-ev"><span class="il-ev-kind">' + esc(it.kind || "work") + '</span>' +
        '<div><span class="il-ev-date">' + esc(fmtDate(it.t)) + '</span>' +
        '<p style="font-size:.9rem">' + esc(it.text || "") + "</p></div></div>";
    }).join("");
  });

  var renderCerts = safe("certs", function () {
    var grid = $("[data-il-cert-grid]");
    setStat("certs", String(certList.length));
    if (!grid) return;
    if (!certList.length) {
      grid.innerHTML = '<div class="ildb-empty"><b>No certificates yet.</b><br/>Finish a path, then issue one — completion certificates are verifiable and free.</div>';
      return;
    }
    grid.innerHTML = certList.map(function (c) {
      return '<div class="ildb-cert"><p class="il-kicker">Certificate</p>' +
        '<h3 class="font-semibold">' + esc(pretty(c.path)) + "</h3>" +
        '<p class="il-ev-date">' + esc(c.id) + " · issued " + esc(fmtDate(c.issued_at)) + "</p>" +
        '<p class="mt-2"><a class="il-link" href="/certificates/?id=' + encodeURIComponent(c.id) + '">View / verify</a></p></div>';
    }).join("");
  });

  /* ---------------- owned-deck enhancer (presentation only) ----------------
     il-entitlements.js owns entitlement truth + the owned grid paint.
     This enhancer only dresses the cards it painted: course film +
     the learner's real per-course progress ring. */

  var enhanceOwned = safe("owned-enhance", function () {
    var grid = $("[data-il-owned-grid]");
    if (!grid || !model) return;
    $all("[data-il-owned-grid] .il-card").forEach(function (card) {
      if (card.getAttribute("data-ildb-enhanced")) return;
      var link = card.querySelector('a[href*="course="]');
      if (!link) return;
      var m = /[?&]course=([^&]+)/.exec(link.getAttribute("href") || "");
      if (!m) return;
      var cid = decodeURIComponent(m[1]);
      var meta = state.curriculum && state.curriculum.byId[cid];
      var c = model.courses[cid];
      card.setAttribute("data-ildb-enhanced", "1");
      if (meta && meta.code) {
        var media = document.createElement("div");
        media.className = "ildb-owned-media";
        media.innerHTML = filmHTML(meta.code, "");
        card.insertBefore(media, card.firstChild);
      }
      var line = document.createElement("p");
      line.style.marginTop = ".6rem";
      if (c && (c.done + c.labsDone) > 0) {
        line.innerHTML = miniRing(c.pct, c.total > 0 ? c.done + " of " + c.total + " modules completed" : c.done + " modules completed");
      } else {
        line.innerHTML = '<span class="il-muted">Not started yet — yours when you are.</span>';
      }
      card.appendChild(line);
    });
    watchVideos(grid);
  });

  /* ---------------- composition ---------------- */

  function renderGame() { renderHero(); renderGuides(); renderContinue(); renderQuests(); renderBadges(); }
  function renderAll() {
    buildModel();
    renderGame();
    renderMap();
    renderFlagship();
    renderBootcamps();
    renderTopics(collectLocalScopes(), state.serverTopics);
    renderEvidence();
    renderCerts();
    updateStats();
    $all("[data-il-stat]").forEach(function (el) {
      var k = el.getAttribute("data-il-stat");
      if (k === "paths" || k === "done" || k === "evidence" || k === "certs") countUp(el, parseInt(el.textContent, 10) || 0);
    });
    enhanceOwned();
    watchVideos();
  }

  function loadCurriculum() {
    try {
      fetch("/university/data/curriculum-sequence.json", { credentials: "same-origin" }).then(function (r) {
        return r.ok ? r.json() : null;
      }).then(function (data) {
        if (!data || !Array.isArray(data.courses)) return;
        var byId = {};
        data.courses.forEach(function (c) { if (c && c.courseId) byId[c.courseId] = c; });
        state.curriculum = { byId: byId, courses: data.courses };
        renderAll();
      }).catch(function () {});
    } catch (e) {}
  }

  function fetchEntitlements() {
    function apply(allAccess, courses) {
      entitled = { allAccess: !!allAccess, courses: Array.isArray(courses) ? courses : [] };
      renderBadges(); renderGuides();
    }
    try {
      fetch("/api/pay/entitlements", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (res) {
          if (res && res.ok === true) { apply(res.all_access, res.courses); return; }
          throw new Error("entitlements unavailable");
        })
        .catch(function () {
          fetch("/api/pay/cbt-check", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; })
            .then(function (res) { apply(!!(res && res.ok && res.entitled), []); })
            .catch(function () {});
        });
    } catch (e) {}
  }

  /* ---------------- server refresh + greeting ---------------- */

  function applyGreeting(p) {
    var el = document.querySelector("[data-il-greeting]");
    if (!el) return;
    var name = (p && p.profile && typeof p.profile === "object") ? p.profile.display_name : null;
    if (name) el.textContent = "Welcome back, " + name;
  }

  function refreshServer() {
    if (!window.ILAccount) return;
    ILAccount.me().then(function (email) {
      if (!email) {
        setStat("sync", "Local only");
        var sub = document.querySelector('[data-il-stat="syncsub"]');
        if (sub) sub.textContent = "Sign in keeps devices in sync";
        return;
      }
      setStat("sync", "Signed in");
      ILAccount.getProgress().then(function (p) {
        state.server = p;
        state.serverTopics = serverTopics(p);
        applyGreeting(p);
        var sub = document.querySelector('[data-il-stat="syncsub"]');
        if (sub) sub.textContent = "Updated " + (p.__updated_at ? String(p.__updated_at).slice(0, 10) : "—");
        renderAll();
        var st = $('[data-il-sync-status]');
        if (st) st.textContent = "";
      }).catch(function () {
        var sub = document.querySelector('[data-il-stat="syncsub"]');
        if (sub) sub.textContent = "Account reachable, record empty";
        renderAll();
      });
      fetch("/api/certificates", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (r) {
        certList = (r && r.ok && Array.isArray(r.certificates)) ? r.certificates : [];
        renderAll();
      }).catch(function () { certList = []; renderCerts(); });
    });
  }

  /* ---------------- sync + export/import (behavior unchanged) ---------------- */

  function wireSync() {
    var btn = document.querySelector("[data-il-sync-now]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var status = document.querySelector("[data-il-sync-status]");
      status.textContent = "Syncing…";
      btn.disabled = true;
      var scopes = collectLocalScopes();
      var payload = {};
      Object.keys(scopes).forEach(function (s) {
        payload[s] = { done: scopes[s].done, local_items: scopes[s].total, updated_at: new Date().toISOString() };
      });
      ILAccount.putProgress(payload).then(function () {
        status.textContent = "Synced " + Object.keys(payload).length + " path(s).";
        btn.disabled = false;
        refreshServer();
      }).catch(function (e) {
        status.textContent = "Sync failed: " + (e && e.message ? e.message : "error");
        btn.disabled = false;
      });
    });
  }

  function isLearnerKey(k) {
    return !!k && (k.indexOf("il.") === 0 || k.indexOf("il-") === 0 || k.indexOf("ilc:") === 0 || k.indexOf("ilb-") === 0);
  }

  function wireExportImport() {
    var expBtn = document.querySelector("[data-il-export]");
    var impFile = document.querySelector("[data-il-import-file]");
    var errEl = document.querySelector("[data-il-io-error]");
    var okEl = document.querySelector("[data-il-io-ok]");
    function showErr(m) { errEl.textContent = m; errEl.hidden = false; okEl.hidden = true; }
    function showOk(m) { okEl.textContent = m; okEl.hidden = false; errEl.hidden = true; }
    if (expBtn) expBtn.addEventListener("click", function () {
      var mirror = {};
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (isLearnerKey(k)) mirror[k] = localStorage.getItem(k);
        }
      } catch (e) {}
      ILAccount.me().then(function (email) {
        return ILAccount.getProgress().catch(function () { return null; }).then(function (server) {
          return { format: "il-learner-state.v2", exported_at: new Date().toISOString(), email: email, device: mirror, account: server };
        });
      }).then(function (snap) {
        var blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "interstitium-labs-learner-state.json";
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        showOk("Exported " + Object.keys(mirror).length + " local item(s).");
      }).catch(function () { showErr("Export failed."); });
    });
    if (impFile) impFile.addEventListener("change", function () {
      var f = impFile.files && impFile.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var snap;
        try { snap = JSON.parse(reader.result); }
        catch (e) { showErr("That file is not valid JSON."); impFile.value = ""; return; }
        if (!snap || typeof snap !== "object" || !snap.device || typeof snap.device !== "object") {
          showErr("That file is not an Interstitium Labs learner-state export."); impFile.value = ""; return;
        }
        if (snap.format && !/^il-learner-state\.v[12]$/.test(String(snap.format))) {
          showErr("That export format is not supported here."); impFile.value = ""; return;
        }
        var count = 0;
        try {
          Object.keys(snap.device).forEach(function (k) {
            if (!isLearnerKey(k)) return;
            localStorage.setItem(k, String(snap.device[k]));
            count++;
          });
        } catch (e) { showErr("Import failed writing to this device."); impFile.value = ""; return; }
        var push = snap.account && typeof snap.account === "object"
          ? ILAccount.putProgress(snap.account).catch(function () {})
          : Promise.resolve();
        push.then(function () {
          showOk("Imported " + count + " item(s) to this device" + (snap.account ? " and merged the account record." : "."));
          impFile.value = "";
          setTimeout(function () { location.reload(); }, 1200);
        });
      };
      reader.readAsText(f);
    });
  }

  /* ---------------- hero canvas + HUD + observers ---------------- */

  function initCanvas() {
    var cv = $("[data-ildb-canvas]");
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    var W = 0, H = 0, pts = [], running = true, raf = 0;
    function resize() {
      var r = cv.parentElement.getBoundingClientRect();
      var dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(18, Math.min(64, Math.round(W * H / 26000)));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: Math.random() * 1.6 + .5 });
    }
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      var i, j, p;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = "rgba(232,199,102,.75)"; ctx.fill();
      }
      for (i = 0; i < pts.length; i++) for (j = i + 1; j < pts.length; j++) {
        var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d2 = dx * dx + dy * dy;
        if (d2 < 8100) {
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = "rgba(201,162,39," + (0.14 * (1 - d2 / 8100)).toFixed(3) + ")"; ctx.stroke();
        }
      }
      raf = requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener("resize", resize);
    if (REDUCED) { running = true; frame(); cancelAnimationFrame(raf); running = false; return; }
    frame();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting && !document.hidden;
        if (vis && !running) { running = true; frame(); }
        if (!vis && running) { running = false; cancelAnimationFrame(raf); }
      }).observe(cv);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && running) { running = false; cancelAnimationFrame(raf); }
      else if (!document.hidden && !running && !REDUCED) { running = true; frame(); }
    });
  }

  function initHud() {
    var hero = $(".ildb-hero"), hud = $("[data-ildb-hud]");
    if (!hero || !hud || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (en) {
      var on = !en[0].isIntersecting;
      hud.classList.toggle("on", on);
      hud.setAttribute("aria-hidden", on ? "false" : "true");
    }, { threshold: 0 }).observe(hero);
  }

  function initOwnedObserver() {
    var grid = $("[data-il-owned-grid]");
    if (!grid || !("MutationObserver" in window)) return;
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; enhanceOwned(); }, 60);
    }).observe(grid, { childList: true, subtree: true });
  }

  /* ---------------- boot ---------------- */

  document.addEventListener("il:signedin", function () { refreshServer(); });
  renderAll();
  loadCurriculum();
  fetchEntitlements();
  wireSync();
  wireExportImport();
  initCanvas();
  initHud();
  initOwnedObserver();
  if (window.ILAccount) refreshServer();
})();
