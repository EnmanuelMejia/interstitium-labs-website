/* learn.interstitiumlabs.dev — Phase 1 learning home (2026-12-07).
 *
 * Data honesty rules (workstream 4):
 *  - Progress comes ONLY from the record the course shell already writes:
 *    localStorage "il-progress-v1" (university/js/il-progress.js schema)
 *    merged with the server doc from GET /api/progress
 *    (progress.ilprogress_v1), using the same union-merge the apex home
 *    banner uses (assets/il-home-progress.js, SJ-02). No parallel store
 *    is invented and nothing is painted from stub data: a rail with no
 *    real progress behind it says so.
 *  - The streak is derived from the completedAt days inside that same
 *    doc, with the same algorithm as assets/progress-app.js streaks().
 *  - Enrollments come from GET /api/pay/entitlements (the endpoint
 *    assets/il-entitlements.js already trusts): { ok, all_access,
 *    courses: [slug] }.
 *  - Account state comes from GET /api/me (assets/il-account.js's API).
 *  - The catalog is the catalog of record: /university/data/catalog/
 *    index.json + shards (PUBLIC-SHELL per _content-gate.js), the same
 *    shards university/js/app.js renders.
 *  - Course titles / module counts come from
 *    /university/data/curriculum-sequence.json when the content gate
 *    passes it (entitled sessions); otherwise titles fall back to the
 *    catalog academies by IL code. Player links point at the apex
 *    player for Phase 1 (player consolidation is Phase 2).
 */
(function () {
  'use strict';
  var APEX = 'https://interstitiumlabs.dev';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fetchJSON(url) {
    return fetch(url, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' -> ' + r.status);
      return r.json();
    });
  }
  function playerURL(courseId, moduleId) {
    var u = APEX + '/university/course.html?course=' + encodeURIComponent(courseId);
    if (moduleId) u += '&module=' + encodeURIComponent(moduleId);
    return u;
  }
  function codeOf(courseId) {
    var m = /^il-(\d+)-/.exec(courseId || '');
    return m ? 'IL-' + m[1] : null;
  }

  /* ---------------- progress: the shell's own store, merged --------- */
  function localDoc() {
    try {
      var raw = localStorage.getItem('il-progress-v1');
      if (raw) { var d = JSON.parse(raw); if (d && typeof d === 'object') return d; }
    } catch (e) {}
    return { version: 1, courses: {}, lastPosition: null };
  }
  /* Union-merge, identical semantics to il-home-progress.js absorb. */
  function absorb(local, serverDoc) {
    if (!serverDoc || typeof serverDoc !== 'object') return local;
    if (!local.courses || typeof local.courses !== 'object') local.courses = {};
    var sc = (serverDoc.courses && typeof serverDoc.courses === 'object') ? serverDoc.courses : {};
    Object.keys(sc).forEach(function (cid) {
      if (!sc[cid] || typeof sc[cid] !== 'object') return;
      if (!local.courses[cid] || typeof local.courses[cid] !== 'object') local.courses[cid] = {};
      Object.keys(sc[cid]).forEach(function (mid) {
        if (!Object.prototype.hasOwnProperty.call(local.courses[cid], mid)) {
          local.courses[cid][mid] = sc[cid][mid];
        }
      });
    });
    var slp = serverDoc.lastPosition, llp = local.lastPosition;
    if (slp && slp.courseId && slp.moduleId &&
        (!llp || !llp.timestamp || (slp.timestamp && slp.timestamp > llp.timestamp))) {
      local.lastPosition = slp;
    }
    try { localStorage.setItem('il-progress-v1', JSON.stringify(local)); } catch (e) {}
    return local;
  }

  /* Streak from activity days — same algorithm as progress-app.js. */
  function dayKey(d) { return d.toISOString().slice(0, 10); }
  function streaks(days) {
    var keys = Object.keys(days).sort();
    var longest = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      if (prev) {
        var diff = Math.round((new Date(k + 'T12:00:00') - new Date(prev + 'T12:00:00')) / 86400000);
        run = diff === 1 ? run + 1 : 1;
      } else run = 1;
      if (run > longest) longest = run;
      prev = k;
    });
    var today = dayKey(new Date());
    var y = new Date(); y.setDate(y.getDate() - 1);
    var cursor = days[today] ? today : (days[dayKey(y)] ? dayKey(y) : null);
    var current = 0;
    if (cursor) {
      var d = new Date(cursor + 'T12:00:00');
      while (days[dayKey(d)]) { current++; d.setDate(d.getDate() - 1); }
    }
    return { current: current, longest: longest, totalDays: keys.length };
  }

  var state = { me: null, doc: localDoc(), seq: null, catalog: null, deepCourse: null };
  try {
    state.deepCourse = new URLSearchParams(location.search).get('course') || null;
  } catch (e) {}

  function courseTitle(cid) {
    if (state.seq) {
      for (var i = 0; i < state.seq.length; i++) {
        if (state.seq[i].courseId === cid) return state.seq[i].title;
      }
    }
    var code = codeOf(cid);
    if (code && state.academyByCode && state.academyByCode[code]) return state.academyByCode[code].name;
    return cid;
  }
  function courseTotal(cid) {
    if (state.seq) {
      for (var i = 0; i < state.seq.length; i++) {
        if (state.seq[i].courseId === cid) return (state.seq[i].moduleIds || []).length;
      }
    }
    return 0;
  }
  function doneCount(cid) {
    var c = state.doc.courses[cid] || {}, n = 0;
    Object.keys(c).forEach(function (m) { if (c[m] && c[m].completed === true) n++; });
    return n;
  }

  function paintStreak() {
    var days = {}, totalDone = 0;
    Object.keys(state.doc.courses || {}).forEach(function (cid) {
      var c = state.doc.courses[cid] || {};
      Object.keys(c).forEach(function (mid) {
        var e = c[mid];
        if (e && e.completed === true) {
          totalDone++;
          if (e.completedAt) days[String(e.completedAt).slice(0, 10)] = 1;
        }
      });
    });
    var s = streaks(days);
    $('streak-current').textContent = String(s.current);
    $('streak-longest').textContent = String(s.longest);
    $('streak-days').textContent = String(s.totalDays);
    $('streak-done').textContent = String(totalDone);
    if (!totalDone) {
      $('streak-note').textContent = 'No completed modules yet in your learning record — your streak starts with your first completed module.';
    }
  }

  function paintContinue() {
    var rail = $('continue-rail');
    var lp = state.doc.lastPosition;
    var ids = Object.keys(state.doc.courses || {}).filter(function (cid) { return doneCount(cid) > 0; });
    if (state.deepCourse && ids.indexOf(state.deepCourse) === -1 && state.deepCourse !== (lp && lp.courseId)) {
      ids.unshift(state.deepCourse); // deep-linked from a signed-in catalog click: offer the start card
    }
    if (!lp && !ids.length) {
      rail.innerHTML = '<div class="empty">Nothing in progress yet on this account or device. ' +
        'Start with any academy in the catalog below — your place is saved automatically as you study.</div>';
      return;
    }
    var html = '<div class="grid">';
    if (lp && lp.courseId) {
      var total = courseTotal(lp.courseId), done = doneCount(lp.courseId);
      var pct = total ? Math.min(100, Math.round(done / total * 100)) : 0;
      html += '<div class="card' + (state.deepCourse === lp.courseId ? ' hl' : '') + '"><h3>' + esc(courseTitle(lp.courseId)) + '</h3>' +
        '<p>Pick up where you left off' + (lp.moduleId ? ' — module ' + esc(lp.moduleId) : '') + '.</p>' +
        (total ? '<div class="pbar"><i style="width:' + pct + '%"></i></div><p class="meta">' + done + ' of ' + total + ' modules · ' + pct + '%</p>' : '') +
        '<p><a class="btn primary" href="' + esc(playerURL(lp.courseId, lp.moduleId)) + '">Resume in the player</a></p></div>';
    }
    ids.forEach(function (cid) {
      if (lp && cid === lp.courseId) return;
      var total = courseTotal(cid), done = doneCount(cid);
      var pct = total ? Math.min(100, Math.round(done / total * 100)) : 0;
      html += '<div class="card' + (state.deepCourse === cid ? ' hl' : '') + '"><h3>' + esc(courseTitle(cid)) + '</h3>' +
        (total ? '<div class="pbar"><i style="width:' + pct + '%"></i></div><p class="meta">' + done + ' of ' + total + ' modules · ' + pct + '%</p>'
               : '<p class="meta">' + done + ' module' + (done === 1 ? '' : 's') + ' completed</p>') +
        '<p><a class="btn" href="' + esc(playerURL(cid)) + '">Continue in the player</a></p></div>';
    });
    if (state.deepCourse && (!lp || state.deepCourse !== lp.courseId) && ids.indexOf(state.deepCourse) === -1) {
      html += '<div class="card hl"><h3>' + esc(courseTitle(state.deepCourse)) + '</h3>' +
        '<p>You followed this course from the catalog. You have no progress in it yet — start it in the player.</p>' +
        '<p><a class="btn primary" href="' + esc(playerURL(state.deepCourse)) + '">Start in the player</a></p></div>';
    }
    html += '</div>';
    rail.innerHTML = html;
  }

  function paintAll() { paintStreak(); paintContinue(); }

  /* ---------------- account + enrollments --------------------------- */
  fetchJSON('/api/me').then(function (me) {
    state.me = me;
    var el = $('acct-state');
    if (me && me.email) {
      el.textContent = 'Signed in as ' + me.email;
      $('acct-doors').innerHTML = '<a class="btn ghost" href="https://interstitiumlabs.dev/account/">Account</a>';
    } else {
      el.textContent = 'You are browsing as a guest.';
    }
  }).catch(function () {
    $('acct-state').textContent = 'You are browsing as a guest.';
  });

  fetchJSON('/api/progress').then(function (data) {
    if (data && data.ok && data.progress && data.progress.ilprogress_v1) {
      state.doc = absorb(localDoc(), data.progress.ilprogress_v1);
    }
    paintAll();
  }).catch(function () { paintAll(); });

  fetchJSON('/api/pay/entitlements').then(function (res) {
    var box = $('my-courses');
    if (!res || res.ok !== true) throw new Error('entitlements unavailable');
    var slugs = Array.isArray(res.courses) ? res.courses : [];
    if (res.all_access) {
      box.innerHTML = '<div class="card"><h3>All-Access is active on your account</h3>' +
        '<p>Every academy and program in the catalog below is open to you. Your in-progress courses are in the continue rail above.</p></div>';
      return;
    }
    if (slugs.length) {
      box.innerHTML = '<div class="grid">' + slugs.map(function (cid) {
        return '<div class="card"><h3>' + esc(courseTitle(cid)) + '</h3>' +
          '<p class="meta">Enrollment active</p>' +
          '<p><a class="btn" href="' + esc(playerURL(cid)) + '">Open in the player</a></p></div>';
      }).join('') + '</div>';
      return;
    }
    box.innerHTML = '<div class="empty">No course entitlement is active for this session yet. ' +
      'If you enrolled on the storefront, sign in here with the same email so your account record can be read; ' +
      'otherwise <a href="https://interstitiumlabs.dev/enroll/">enrollment</a> opens the full catalog to you.</div>';
  }).catch(function () {
    $('my-courses').innerHTML = '<div class="empty">Enrollment state could not be read right now. ' +
      'Your courses are safe — this panel reads /api/pay/entitlements and it did not answer. ' +
      'Sign in above, or open <a href="https://interstitiumlabs.dev/progress/">your dashboard on the storefront</a>.</div>';
  });

  /* Sequence (titles + module counts) — passes the gate for entitled
     sessions; failure just means catalog-code titles are used. */
  fetchJSON('/university/data/curriculum-sequence.json').then(function (seq) {
    state.seq = (seq && seq.courses) || null;
    paintAll();
  }).catch(function () {});

  /* ---------------- catalog of record -------------------------------- */
  fetchJSON('/university/data/catalog/index.json').then(function (idx) {
    var shards = (idx && idx.shards) || [];
    return Promise.all(shards.map(function (s) {
      return fetchJSON('/university/data/catalog/' + s).catch(function () { return null; });
    }));
  }).then(function (parts) {
    var academies = [], paths = [];
    parts.forEach(function (p) {
      if (!p) return;
      (p.academies || []).forEach(function (a) { academies.push(a); });
      (p.paths || []).forEach(function (a) { paths.push(a); });
    });
    state.catalog = { academies: academies, paths: paths };
    state.academyByCode = {};
    academies.forEach(function (a) { state.academyByCode[a.code] = a; });
    paintCatalog('');
    paintAll();
  }).catch(function () {
    $('catalog').innerHTML = '<div class="empty">The catalog could not be loaded from the catalog of record. ' +
      'Browse it on the storefront instead: <a href="https://interstitiumlabs.dev/university/">interstitiumlabs.dev/university</a>.</div>';
  });

  /* Academy code -> flagship course slug, from the courses-meta files of
     record (university/data/courses-meta/*.json). */
  var ACADEMY_SLUG = {
    'IL-01': 'il-01-esoteric-foundations', 'IL-02': 'il-02-mathematical-maturity-engine',
    'IL-03': 'il-03-programming-language-forge', 'IL-04': 'il-04-systems-linux-windows-networks',
    'IL-05': 'il-05-cloud-devsecops-platform-sre', 'IL-06': 'il-06-cybersecurity-secure-engineering',
    'IL-07': 'il-07-data-engineering-analytics-ai', 'IL-08': 'il-08-algorithms-compilers-distributed-formal',
    'IL-09': 'il-09-adaptive-certification-command', 'IL-10': 'il-10-portfolio-career-professional-practice',
    'IL-11': 'il-11-zero-trust-endpoint-defense', 'IL-12': 'il-12-ai-engineering',
    'IL-13': 'il-13-software-engineering-interview-prep', 'IL-14': 'il-14-sre-devops-cloud-security-interview-prep',
    'IL-15': 'il-15-data-engineering-analytics-interview-prep', 'IL-16': 'il-16-machine-learning-ai-engineering',
    'IL-17': 'il-17-agentic-ai-engineering', 'IL-18': 'il-18-technical-leadership-interview-prep',
    'IL-19': 'il-19-multicloud-devops-ai-bootcamp', 'IL-20': 'il-20-mathematics',
    'IL-21': 'il-21-humanities', 'IL-22': 'il-22-esoteric-secret-knowledge',
    'IL-23': 'il-23-frontier-knowledge', 'IL-24': 'il-24-zero-trust-assessment-prep-cbt',
    'IL-25': 'il-25-cybersecurity-professional-certificate', 'IL-26': 'il-26-data-analyst-certification-senior-mastery',
    'IL-27': 'il-27-it-infrastructure-specialist-zero-trust-mastery', 'IL-28': 'il-28-devsecops-cloud-infrastructure-mastery',
    'IL-29': 'il-29-zero-trust-ai-cybersecurity-mastery', 'IL-30': 'il-30-post-quantum-cryptography-quantum-safe',
    'IL-31': 'il-31-ai-red-teaming-safety-evals', 'IL-32': 'il-32-ai-workflows-responsible-adoption',
    'IL-48': 'il-48-memetic-warfare-hyperstition', 'IL-49': 'il-49-digital-sorcery-culture-engineering',
    'IL-50': 'il-50-schizos-journey-digital-initiation', 'IL-51': 'il-51-sacred-secretion-sexual-transmutation',
    'IL-52': 'il-52-chaos-magick-language-virus'
  };

  function paintCatalog(q) {
    var box = $('catalog');
    if (!state.catalog) return;
    q = (q || '').toLowerCase();
    var ac = state.catalog.academies.filter(function (a) {
      return !q || (a.name + ' ' + a.code + ' ' + (a.tagline || '')).toLowerCase().indexOf(q) !== -1;
    });
    var pa = state.catalog.paths.filter(function (p) {
      return !q || (p.title + ' ' + (p.academy || '') + ' ' + (p.subtitle || '')).toLowerCase().indexOf(q) !== -1;
    });
    var html = '<p class="meta">' + ac.length + ' academies · ' + pa.length + ' programs shown' +
      (q ? ' for “' + esc(q) + '”' : '') + '</p><div class="grid">';
    ac.forEach(function (a) {
      var slug = ACADEMY_SLUG[a.code];
      html += '<div class="card"><h3>' + esc(a.code) + ' · ' + esc(a.name) + '</h3>' +
        '<p>' + esc(a.tagline || '') + '</p>' +
        (a.hours ? '<p class="meta">' + esc(a.hours) + ' hours</p>' : '') +
        (slug ? '<p><a class="btn" href="' + esc(playerURL(slug)) + '">Open academy</a></p>'
              : '<p><a class="btn" href="https://interstitiumlabs.dev/university/courses.html">View in catalog</a></p>') +
        '</div>';
    });
    pa.slice(0, 60).forEach(function (p) {
      html += '<div class="card"><h3>' + esc(p.title) + '</h3>' +
        '<p>' + esc(p.subtitle || '') + '</p>' +
        '<p class="meta">' + esc(p.academy || '') + ' program</p>' +
        '<p><a class="btn ghost" href="https://interstitiumlabs.dev/university/courses.html">View in catalog</a></p></div>';
    });
    html += '</div>';
    if (pa.length > 60) html += '<p class="meta">Showing the first 60 matching programs — refine the search, or browse the full catalog on the storefront.</p>';
    if (!ac.length && !pa.length) html = '<div class="empty">No catalog entries match that search.</div>';
    box.innerHTML = html;
  }
  var qEl = $('catalog-q');
  if (qEl) qEl.addEventListener('input', function () { paintCatalog(qEl.value); });
})();
