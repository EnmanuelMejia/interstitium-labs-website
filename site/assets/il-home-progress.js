/* 2026-10-08: Continue where you left off — unified course progress banner.
   localStorage "il-progress-v1"; local device only, tracks regardless of
   paywall gating. 2026-10-08 (scope fix): shows ONLY when progress exists.
   No course context on the homepage, so a fresh device shows nothing —
   never a universal IL-01 push.
   2026-10-15 (SJ-02): before painting, attempt one absorb from
   /api/progress — union-merge progress.ilprogress_v1 into the local
   "il-progress-v1" doc (completions union per course/module, existing
   local entry wins; lastPosition is whichever has the later timestamp)
   and write the merged doc back. Any failure (signed out, 401/503,
   network, bad JSON) paints immediately with local state; the banner
   is never blocked on the network for more than that fetch itself. */
(function () {
  try {
    var slot = document.getElementById('ilprog-continue-slot');
    if (!slot || !window.ILProgress) return;
    var painted = false;
    function paint() {
      if (painted) return;
      painted = true;
      try { ILProgress.paintResume(slot, {}); } catch (e) {}
    }
    function absorbIlProgress(serverDoc) {
      try {
        if (!serverDoc || typeof serverDoc !== 'object') return;
        var local = null;
        try {
          var raw = localStorage.getItem('il-progress-v1');
          if (raw) local = JSON.parse(raw);
        } catch (e) { local = null; }
        if (!local || typeof local !== 'object') {
          local = { version: 1, courses: {}, lastPosition: null };
        }
        if (!local.courses || typeof local.courses !== 'object') local.courses = {};
        var sc = (serverDoc.courses && typeof serverDoc.courses === 'object') ? serverDoc.courses : {};
        var cid, mid;
        for (cid in sc) {
          if (!Object.prototype.hasOwnProperty.call(sc, cid)) continue;
          if (!sc[cid] || typeof sc[cid] !== 'object') continue;
          if (!local.courses[cid] || typeof local.courses[cid] !== 'object') local.courses[cid] = {};
          for (mid in sc[cid]) {
            if (!Object.prototype.hasOwnProperty.call(sc[cid], mid)) continue;
            if (!Object.prototype.hasOwnProperty.call(local.courses[cid], mid)) {
              local.courses[cid][mid] = sc[cid][mid];
            }
          }
        }
        var slp = serverDoc.lastPosition;
        var llp = local.lastPosition;
        if (slp && slp.courseId && slp.moduleId) {
          if (!llp || !llp.timestamp || (slp.timestamp && slp.timestamp > llp.timestamp)) {
            local.lastPosition = slp;
          }
        }
        if (!local.version) local.version = serverDoc.version || 1;
        try { localStorage.setItem('il-progress-v1', JSON.stringify(local)); } catch (e2) {}
      } catch (e) {}
    }
    try {
      if (typeof fetch !== 'function') { paint(); return; }
      fetch('/api/progress', { credentials: 'same-origin' })
        .then(function (r) {
          if (!r || !r.ok) { paint(); return null; }
          return r.json();
        })
        .then(function (data) {
          if (!data) return;
          try {
            if (data.ok && data.progress && data.progress.ilprogress_v1) {
              absorbIlProgress(data.progress.ilprogress_v1);
            }
          } catch (e) {}
          paint();
        })
        .catch(function () { paint(); });
    } catch (e) { paint(); }
  } catch (e) {}
})();
