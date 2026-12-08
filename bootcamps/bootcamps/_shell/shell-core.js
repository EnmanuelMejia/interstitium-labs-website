/* ============================================================
   Interstitium Labs — Certification Bootcamps: shared bootcamp engine
   Vanilla JS, zero dependencies.

   RUNTIME CONTRACT (set by the generator shell before this loads):
     window.BOOTCAMP_PAGE = {
       slug:    "python",          // bootcamp slug; namespaces localStorage
       hubUrl:  "https://interstitiumlabs.dev/bootcamp-catalog/",// hub landing URL
       title:   "Python Programming"
     }
   Then this engine fetches "./content.json" (schema: docs/content-schema.md)
   and renders: hero stats, mastery dashboard, scenario browser, adaptive
   drill workbench, timed simulation, behavioral prep, chat-companion link.

   Progress is stored per bootcamp:
     localStorage["ilb-bootcamp-<slug>-v1"] = { scenarioId: {a, c, last} }
   a = attempts, c = correct answers, last = outcome of the most recent
   attempt. A scenario is "cleared" only while its most recent scored
   attempt is correct: a wrong answer renders ATTEMPTED, never CLEARED
   (RQ-49, 2026-10-14 — the previous ever-correct rule let a correct
   answer to one dynamic variant mask a later wrong answer to a
   different variant bound to the same scenario id). Records written
   before `last` existed fall back to the legacy c > 0 rule until the
   scenario is next attempted.
   ============================================================ */
(function(){
'use strict';

/* ---------------- page contract ---------------- */
var PAGE = window.BOOTCAMP_PAGE || {};
var SLUG = PAGE.slug || 'bootcamp';
var LS_KEY = 'ilb-bootcamp-' + SLUG + '-v1';

/* ---------------- utils ---------------- */
function el(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? '' : s)
  .replace(/&/g,'&amp;').replace(/</g,'&lt;')
  .replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function pad(n){ return (n < 10 ? '0' : '') + n; }
function fmtClock(sec){ sec = Math.max(0, Math.floor(sec));
  var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h > 0 ? h + ':' + pad(m) : m) + ':' + pad(s); }
function shuffle(a){ var r = a.slice();
  for (var i = r.length - 1; i > 0; i--){
    var j = Math.floor(Math.random() * (i + 1)), t = r[i]; r[i] = r[j]; r[j] = t; }
  return r; }
function truncate(s, n){ s = String(s || '');
  return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }

var toastTimer = null;
function toast(msg){
  var t = el('toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 2600);
}

/* ---------------- progress store ---------------- */
function loadProg(){ try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }
  catch(e){ return {}; } }
var prog = loadProg();
function saveProg(){ try { localStorage.setItem(LS_KEY, JSON.stringify(prog)); } catch(e){} }
function recordResult(id, correct){
  var r = prog[id] || {a:0, c:0}; r.a++; if (correct) r.c++;
  r.last = !!correct;
  prog[id] = r; saveProg();
  /* AI dynamic engine: feed the attempt into the skill profile. */
  try {
    if (window.AIDynamic) {
      var item = BY_ID[id];
      var dom = item ? item.domain : 'general';
      window.AIDynamic.recordAttempt(dom, !!correct, {});
    }
  } catch (e) {}
}
function cleared(id){
  var r = prog[id];
  if (!r) return false;
  /* RQ-49: the latest scored attempt decides; legacy records without a
     `last` field keep the previous ever-correct reading. */
  return (typeof r.last === 'boolean') ? r.last : r.c > 0;
}
function attempted(id){ return !!prog[id]; }

/* ---------------- content model ---------------- */
var CONTENT = null;      // raw content.json
var SCEN = [];           // flattened scenarios, each with .domain / .domainId
var BY_ID = {};
var DOMAINS = [];        // domain names in content order
var DOMAIN_IDS = {};     // name -> id
var TOTAL = 0;
var SIM = { items: 12, minutes: 180, evidence_cost_mins: 0 };

function ingest(content){
  CONTENT = content;
  /* 2026-10-09 themed-content rollout: activate the bootcamp's topic theme
     (il-topic-themes.css) on the page. */
  try {
    if (content && content.topicTheme && document.body)
      document.body.setAttribute('data-topic-theme', content.topicTheme);
  } catch (e) {}
  SCEN = []; BY_ID = {}; DOMAINS = []; DOMAIN_IDS = {};
  (content.domains || []).forEach(function(d){
    DOMAINS.push(d.name); DOMAIN_IDS[d.name] = d.id;
    (d.scenarios || []).forEach(function(s){
      var item = {
        id: d.id + ':' + s.id,
        domain: d.name, domainId: d.id,
        title: s.title, situation: s.situation, prompt: s.prompt,
        evidence: s.evidence || [], choices: s.choices || [],
        answer: s.answer, why: s.why, hint: s.hint,
        /* Builder schema (2026-10 wave) emits objectives as a single
           semicolon-separated string; older hand-built courses use an
           array. Normalize to an array or renderBench throws on .map. */
        objectives: Array.isArray(s.objectives) ? s.objectives :
          (s.objectives ? String(s.objectives).split(/\s*;\s*/).filter(function(x){ return !!x; }) : []),
        mins: s.mins || 6,
        desc: s.desc || truncate(s.situation, 140)
      };
      SCEN.push(item); BY_ID[item.id] = item;
    });
  });
  TOTAL = SCEN.length;
  if (content.simulation){
    if (content.simulation.items) SIM.items = content.simulation.items;
    if (content.simulation.minutes) SIM.minutes = content.simulation.minutes;
    if (content.simulation.evidence_cost_mins)
      SIM.evidence_cost_mins = content.simulation.evidence_cost_mins;
  }
}

/* ---------------- mastery & adaptive queue ---------------- */
function domainItems(d){ return SCEN.filter(function(s){ return s.domain === d; }); }
function domainCleared(d){
  return domainItems(d).filter(function(s){ return cleared(s.id); }).length; }
function mastery(d){ var items = domainItems(d);
  return items.length ? domainCleared(d) / items.length : 0; }
function answeredCount(d){
  return domainItems(d).filter(function(s){ return attempted(s.id); }).length; }
function weakestFirst(){
  return DOMAINS.slice().sort(function(a, b){
    var dm = mastery(a) - mastery(b);
    if (dm !== 0) return dm;
    var da = answeredCount(a) - answeredCount(b);
    if (da !== 0) return da;
    return a < b ? -1 : 1;
  });
}
function overallPct(){
  return TOTAL ? Math.round(100 * SCEN.filter(function(s){ return cleared(s.id); }).length / TOTAL) : 0; }
function clearedCount(){ return SCEN.filter(function(s){ return cleared(s.id); }).length; }

/* ---------------- enterprise CBT: progress intelligence ----------------
   window.ILBProgress exposes cross-engine recommendations. It reads the
   labs / simulations / missions localStorage keys directly (tolerating
   missing engines — absent keys simply read as empty) and recommends the
   next incomplete lab, simulation, or mission inside the weakest domains. */
function domNameById(id){
  var ds = (CONTENT && CONTENT.domains) || [], i;
  for (i = 0; i < ds.length; i++){
    if (ds[i].id === id) return ds[i].name || id;
  }
  return id;
}
function readLSMap(key){
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch (e) { return {}; }
}
/* Normalize the sims progress map: engines store {id:{completed:true,...}};
   tolerate the legacy/plain {id:true} shape too. */
function simDoneSet(){
  var m = readLSMap('ilb-bootcamp-' + SLUG + '-sims-v1'), out = {}, k, v;
  for (k in m){
    if (m.hasOwnProperty(k)){
      v = m[k];
      out[k] = !!(v && (v === true || v.completed === true));
    }
  }
  return out;
}
function domainMastery(){
  var out = {}, i, items, cl;
  var ds = (CONTENT && CONTENT.domains) || [];
  for (i = 0; i < ds.length; i++){
    items = domainItems(ds[i].name);
    cl = domainCleared(ds[i].name);
    out[ds[i].id] = { name: ds[i].name,
      pct: items.length ? Math.round(100 * cl / items.length) : 0,
      cleared: cl, total: items.length };
  }
  return out;
}
var KIND_VIEW = { lab: 'labs', simulation: 'exercises', mission: 'missions' };
var KIND_LABEL = { lab: 'lab', simulation: 'simulation', mission: 'mission' };
function nextRecommendations(limit){
  limit = limit || 3;
  var labsDone = readLSMap('ilb-bootcamp-' + SLUG + '-labs-v1');
  var simsDone = simDoneSet();
  var misDone = readLSMap('ilb-bootcamp-' + SLUG + '-missions-v1');
  var labs = (CONTENT && CONTENT.labs) || [];
  var sims = (CONTENT && CONTENT.simulations) || [];
  var missions = (CONTENT && CONTENT.terminalMissions) || [];
  var masteryMap = domainMastery();
  var recs = [], di, i, item;
  var order = weakestFirst(); /* domain names, weakest first */
  function firstIncomplete(list, doneSet){
    for (var k = 0; k < list.length; k++){
      if (!doneSet[list[k].id]) return list[k];
    }
    return null;
  }
  function byDomain(list, domainId){
    var out = [], k;
    for (k = 0; k < list.length; k++){
      if (list[k] && list[k].domain_id === domainId) out.push(list[k]);
    }
    return out;
  }
  for (di = 0; di < order.length && recs.length < limit; di++){
    var dName = order[di], dId = DOMAIN_IDS[dName];
    var m = masteryMap[dId] || { name: dName, pct: 0 };
    var cands = [
      { kind: 'lab', item: firstIncomplete(byDomain(labs, dId), labsDone) },
      { kind: 'simulation', item: firstIncomplete(byDomain(sims, dId), simsDone) },
      { kind: 'mission', item: firstIncomplete(byDomain(missions, dId), misDone) }
    ];
    for (i = 0; i < cands.length && recs.length < limit; i++){
      item = cands[i].item;
      if (!item) continue;
      recs.push({ kind: cands[i].kind, id: item.id, title: item.title,
        domain_id: dId, domain: dName,
        reason: 'Weakest domain \u00B7 ' + dName + ' at ' + m.pct + '% drill mastery' });
    }
  }
  return recs;
}
window.ILBProgress = {
  domainMastery: domainMastery,
  nextRecommendations: nextRecommendations,
  kindView: function (kind){ return KIND_VIEW[kind] || null; }
};

/* Queue: domains weakest-first; within each domain, uncleared (shuffled)
   before cleared (shuffled) so reps target gaps while keeping wins warm. */
function buildQueue(onlyDomain){
  var order = weakestFirst().filter(function(d){ return !onlyDomain || d === onlyDomain; });
  var q = [];
  order.forEach(function(d){
    var items = domainItems(d);
    var unm = shuffle(items.filter(function(s){ return !cleared(s.id); }));
    var mst = shuffle(items.filter(function(s){ return cleared(s.id); }));
    unm.concat(mst).forEach(function(s){ q.push(s.id); });
  });
  return q;
}

/* Simulation lineup: round-robin over weakest-first domains until SIM.items
   is reached; prefer uncleared scenarios so the sim hunts real gaps. */
function pickSimItems(){
  var order = weakestFirst();
  if (!order.length) return [];
  var picks = [], round = 0;
  while (picks.length < SIM.items && round < 40){
    var progressed = false;
    for (var i = 0; i < order.length && picks.length < SIM.items; i++){
      var items = domainItems(order[i]);
      var unm = items.filter(function(s){ return !cleared(s.id) && picks.indexOf(s.id) < 0; });
      var pool = unm.length ? unm : items.filter(function(s){ return picks.indexOf(s.id) < 0; });
      if (pool.length){
        picks.push(pool[Math.floor(Math.random() * pool.length)].id);
        progressed = true;
      }
    }
    if (!progressed) break;
    round++;
  }
  return picks;
}

/* ---------------- views ---------------- */
var VIEWS = ['dashboard', 'learn', 'workbench', 'terminal', 'labs',
  'exercises', 'console', 'missions', 'resources', 'simulation', 'behavioral'];
function showView(v){
  VIEWS.forEach(function(x){
    var sec = el('view-' + x);
    if (sec) sec.classList.toggle('active', x === v);
  });
  var btns = document.querySelectorAll('.nav button[data-view]');
  for (var i = 0; i < btns.length; i++)
    btns[i].classList.toggle('active', btns[i].getAttribute('data-view') === v);
  if (v === 'dashboard') renderDashboard();
  if (v === 'workbench' && bench.timerId){
    /* resume paused drill clock */
    bench.t0 = Date.now() - bench.elapsed * 1000; startBenchClock();
  }
  /* Notify decoupled view modules (learn/terminal/labs engines). */
  if (typeof document !== 'undefined' && document.dispatchEvent){
    try { document.dispatchEvent(new CustomEvent('ilb:view', {detail: v})); } catch(e){}
  }
  window.scrollTo(0, 0);
}
function bindNav(){
  var btns = document.querySelectorAll('.nav button[data-view]');
  for (var i = 0; i < btns.length; i++){
    (function(b){ b.addEventListener('click', function(){
      if (b.getAttribute('data-view') === 'workbench' && !bench.queue.length){
        startDrill(null, null); return; }
      showView(b.getAttribute('data-view'));
    }); })(btns[i]);
  }
}

/* ---------------- dashboard ---------------- */
var activeFilter = null;
function statusFor(id){ return cleared(id) ? 'done' : (attempted(id) ? 'seen' : 'new'); }
function readinessLabel(pct){
  if (pct >= 85) return 'ASSESSMENT-READY';
  if (pct >= 60) return 'DEVELOPING';
  if (pct > 0) return 'WARMING UP';
  return 'BASELINE';
}
function renderDashboard(){
  if (!TOTAL) return;
  var pct = overallPct(), cc = clearedCount();
  setText('overallPct', pct + '%'); setWidth('overallBar', pct);
  setText('clearedCount', String(cc)); setWidth('clearedBar', Math.round(100 * cc / TOTAL));
  setText('readinessLabel', readinessLabel(pct));

  var weak = weakestFirst()[0];
  var wm = Math.round(100 * mastery(weak));
  setText('nextPriority', weak + ' · ' + wm + '%'); setWidth('nextBar', wm);

  el('masteryRows').innerHTML = weakestFirst().map(function(d){
    var m = Math.round(100 * mastery(d));
    return '<div class="skill-row"><span>' + esc(d) + '</span>' +
      '<div class="bar" role="img" aria-label="' + esc(d) + ' mastery ' + m + ' percent">' +
      '<i style="width:' + m + '%"></i></div><b>' + m + '%</b></div>';
  }).join('');

  var np = el('nextPanel');
  /* Enterprise CBT: surface the top cross-engine recommendations
     (labs / simulations / missions in the weakest domains) when any
     exist; otherwise fall back to the classic next-scenario rep. */
  var recs = [];
  try { recs = window.ILBProgress.nextRecommendations(2); } catch (e) { recs = []; }
  if (recs.length){
    var rh = '<p class="eyebrow">YOUR NEXT REP</p><h3>Recommended next steps</h3>';
    for (var ri = 0; ri < recs.length; ri++){
      var rc = recs[ri], rv = window.ILBProgress.kindView(rc.kind);
      rh += '<div class="lab-meta" style="margin:10px 0 4px"><span class="tag hot">' +
        esc(KIND_LABEL[rc.kind].toUpperCase()) + '</span>' +
        '<span class="tag">' + esc(rc.domain) + ' · weakest</span></div>' +
        '<p style="margin:0 0 4px"><strong>' + esc(rc.title) + '</strong></p>' +
        '<p style="color:var(--muted);font-size:13px;margin:0 0 8px">' + esc(rc.reason) + '</p>' +
        '<button class="btn small primary" data-rec-view="' + esc(rv) +
        '" style="margin-bottom:10px">Start this ' + esc(KIND_LABEL[rc.kind]) + ' \u2192</button>';
    }
    np.innerHTML = rh;
    var rbtns = np.querySelectorAll('[data-rec-view]');
    for (var bi = 0; bi < rbtns.length; bi++){
      (function (b){
        b.addEventListener('click', function (){
          /* showView toggles the section + nav and dispatches ilb:view
             with the matching detail so the target engine renders. */
          showView(b.getAttribute('data-rec-view'));
        });
      })(rbtns[bi]);
    }
  } else {
  var q = buildQueue(), nextId = q.length ? q[0] : null;
  if (nextId){
    var s = BY_ID[nextId];
    np.innerHTML =
      '<p class="eyebrow">YOUR NEXT REP</p><h3>' + esc(s.title) + '</h3>' +
      '<div class="lab-meta"><span class="tag hot">' + esc(s.domain) + ' · weakest</span>' +
      '<span class="tag">~' + s.mins + ' min</span>' +
      '<span class="tag">' + statusFor(s.id).toUpperCase() + '</span></div>' +
      '<p>' + esc(s.desc) + '</p>' +
      '<button class="btn primary" id="nextRepBtn">Start this scenario →</button>';
    el('nextRepBtn').addEventListener('click', function(){ startDrill(null, s.id); });
  } else {
    np.innerHTML =
      '<p class="eyebrow">YOUR NEXT REP</p><h3>Queue complete.</h3>' +
      '<p>Every scenario is cleared. Run the timed simulation to prove it under pressure.</p>' +
      '<button class="btn primary" id="nextRepBtn">Stage the simulation →</button>';
    el('nextRepBtn').addEventListener('click', function(){ showView('simulation'); });
  }
  }

  var chips = ['<button class="filter' + (activeFilter ? '' : ' active') + '" data-f="">All domains</button>']
    .concat(DOMAINS.map(function(d){
      return '<button class="filter' + (activeFilter === d ? ' active' : '') +
        '" data-f="' + esc(d) + '" aria-pressed="' + (activeFilter === d) + '">' + esc(d) + '</button>';
    }));
  el('filters').innerHTML = chips.join('');
  var fbtns = el('filters').querySelectorAll('.filter');
  for (var i = 0; i < fbtns.length; i++){
    (function(b){ b.addEventListener('click', function(){
      activeFilter = b.getAttribute('data-f') || null; renderDashboard();
    }); })(fbtns[i]);
  }

  var list = SCEN.filter(function(s){ return !activeFilter || s.domain === activeFilter; });
  if (!list.length){ el('labGrid').innerHTML = '<div class="empty-note">No scenarios in this filter.</div>'; return; }
  el('labGrid').innerHTML = list.map(function(s){
    var st = statusFor(s.id);
    var badge = st === 'done' ? '<span class="score-badge done">✓ CLEARED</span>' :
      (st === 'seen' ? '<span class="score-badge">ATTEMPTED</span>' : '<span class="score-badge">NEW</span>');
    return '<button class="lab-card" data-id="' + esc(s.id) + '">' +
      '<span class="tag">' + esc(s.domain) + '</span><h3>' + esc(s.title) + '</h3>' +
      '<p>' + esc(s.desc) + '</p>' +
      '<div class="lab-footer"><span class="score-badge">~' + s.mins + ' MIN</span>' + badge + '</div></button>';
  }).join('');
  var cards = el('labGrid').querySelectorAll('.lab-card');
  for (var k = 0; k < cards.length; k++){
    (function(c){ c.addEventListener('click', function(){
      startDrill(activeFilter, c.getAttribute('data-id')); }); })(cards[k]);
  }
}
function setText(id, v){ var n = el(id); if (n) n.textContent = v; }
function setWidth(id, pct){ var n = el(id); if (n) n.style.width = pct + '%'; }

function bindDashboardButtons(){
  el('startAdaptive').addEventListener('click', function(){ startDrill(null, null); });
  el('gotoSim').addEventListener('click', function(){ showView('simulation'); });
  var resetArmed = false, resetTimer = null;
  el('resetProgress').addEventListener('click', function(){
    var btn = el('resetProgress');
    if (!resetArmed){
      resetArmed = true; btn.textContent = 'Click again to confirm reset';
      resetTimer = setTimeout(function(){
        resetArmed = false; btn.textContent = 'Reset all progress'; }, 4000);
      return;
    }
    clearTimeout(resetTimer); resetArmed = false; btn.textContent = 'Reset all progress';
    try { localStorage.removeItem(LS_KEY); } catch(e){}
    prog = {};
    renderDashboard(); toast('Progress cleared. Fresh start.');
  });
}

/* ---------------- workbench (adaptive drill) ---------------- */
var bench = { queue: [], idx: 0, selected: -1, submitted: false,
              t0: 0, elapsed: 0, timerId: null };

function startDrill(domain, startId){
  bench.queue = buildQueue(domain);
  if (!bench.queue.length){ toast('No scenarios available.'); return; }
  bench.idx = startId ? Math.max(0, bench.queue.indexOf(startId)) : 0;
  showView('workbench');
  renderBench();
}
function startBenchClock(){
  if (bench.timerId) clearInterval(bench.timerId);
  bench.timerId = setInterval(function(){
    bench.elapsed = Math.floor((Date.now() - bench.t0) / 1000);
    setText('benchTimer', fmtClock(bench.elapsed));
  }, 1000);
}
function renderRail(){
  el('railList').innerHTML = bench.queue.map(function(id, i){
    var s = BY_ID[id];
    var st = cleared(id) ? '<span class="st done">✓</span>' :
      (attempted(id) ? '<span class="st">•</span>' : '<span class="st">○</span>');
    return '<button class="rail-item' + (i === bench.idx ? ' active' : '') + '" data-i="' + i + '">' +
      st + '<span style="flex:1"><b>' + esc(s.title) + '</b><span>' +
      esc(s.domain) + ' · ~' + s.mins + 'm</span></span></button>';
  }).join('');
  var items = el('railList').querySelectorAll('.rail-item');
  for (var i = 0; i < items.length; i++){
    (function(b){ b.addEventListener('click', function(){
      bench.idx = parseInt(b.getAttribute('data-i'), 10); renderBench(); }); })(items[i]);
  }
}
function renderBench(){
  var item = BY_ID[bench.queue[bench.idx]];
  if (!item) return;
  bench.selected = -1; bench.submitted = false; bench.elapsed = 0;

  /* AI dynamic engine: swap in a dynamic variant of this question.
     Async — renders the static item immediately, upgrades when ready. */
  if (window.AIDynamic && !item._dynResolved) {
    (function (staticItem) {
      window.AIDynamic.dynamicQuestion(staticItem, staticItem.domain, {}).then(function (dyn) {
        if (dyn && dyn.dynamic && bench.queue[bench.idx] === staticItem.id) {
          /* Only swap if the student hasn't navigated away. */
          BY_ID[staticItem.id + '#dyn'] = dyn;
          bench.queue[bench.idx] = staticItem.id + '#dyn';
          staticItem._dynResolved = true;
          renderBench();
        }
      }).catch(function () {});
    })(item);
  }

  setText('wbEyebrow', String(item.domain || 'COURSE').toUpperCase() + ' · ~' + (item.mins || 6) + ' MIN · ' +
    (bench.idx + 1) + ' / ' + bench.queue.length +
    (item.dynamic ? ' · ⚡ DYNAMIC' : ''));
  setText('wbTitle', item.title);
  setText('wbDesc', item.desc);
  setText('wbSituation', item.situation);
  el('wbObjectives').innerHTML =
    (item.objectives || []).map(function(o){ return '<li>' + esc(o) + '</li>'; }).join('');
  setText('decisionPrompt', item.prompt || 'Choose the best next action');

  el('evidenceButtons').innerHTML = (item.evidence || []).map(function(p, i){
    return '<button class="evidence-btn" data-i="' + i + '">' + esc(p[0]) + '</button>';
  }).join('');
  el('terminal').innerHTML =
    '<span class="dim">Open each evidence source before deciding. Read first; act second.</span>';
  var ebtns = el('evidenceButtons').querySelectorAll('.evidence-btn');
  for (var e = 0; e < ebtns.length; e++){
    (function(b){ b.addEventListener('click', function(){
      var p = item.evidence[parseInt(b.getAttribute('data-i'), 10)];
      b.classList.add('ran'); b.disabled = true;
      var term = el('terminal');
      if (term.querySelector('.dim')) term.innerHTML = '';
      term.innerHTML += '<div class="ev-block"><span class="prompt">$ ' + esc(p[0]) +
        '</span>\n' + esc(p[1]) + '</div>';
    }); })(ebtns[e]);
  }

  el('choices').innerHTML = (item.choices || []).map(function(c, i){
    return '<button class="choice" data-i="' + i + '">' + esc(c) + '</button>';
  }).join('');
  var cbtns = el('choices').querySelectorAll('.choice');
  for (var c = 0; c < cbtns.length; c++){
    (function(b){ b.addEventListener('click', function(){
      if (bench.submitted) return;
      bench.selected = parseInt(b.getAttribute('data-i'), 10);
      for (var j = 0; j < cbtns.length; j++) cbtns[j].classList.remove('selected');
      b.classList.add('selected');
      el('submitChoice').disabled = false;
    }); })(cbtns[c]);
  }

  var hintText = el('hintText');
  hintText.classList.remove('show'); hintText.textContent = '';
  var hintBtn = el('hintBtn');
  if (item.hint){
    hintBtn.style.display = '';
    hintBtn.onclick = function(){
      hintText.textContent = item.hint; hintText.classList.add('show');
      hintBtn.style.display = 'none';
    };
  } else { hintBtn.style.display = 'none'; }

  var fb = el('feedback'); fb.className = 'feedback'; fb.innerHTML = '';
  var sub = el('submitChoice'); sub.disabled = true; sub.style.display = '';
  el('nextItem').style.display = 'none';
  el('skipItem').style.display = '';
  renderRail();

  bench.t0 = Date.now();
  setText('benchTimer', '00:00');
  startBenchClock();
}
function bindBench(){
  el('submitChoice').addEventListener('click', function(){
    var item = BY_ID[bench.queue[bench.idx]];
    if (!item || bench.submitted || bench.selected < 0) return;
    bench.submitted = true;
    var ok = bench.selected === item.answer;
    recordResult(item.id, ok);

    var cbtns = el('choices').querySelectorAll('.choice');
    for (var j = 0; j < cbtns.length; j++){
      cbtns[j].disabled = true;
      var ji = parseInt(cbtns[j].getAttribute('data-i'), 10);
      if (ji === item.answer) cbtns[j].classList.add('correct');
      else if (ji === bench.selected) cbtns[j].classList.add('wrong');
    }
    var fb = el('feedback');
    fb.className = 'feedback show ' + (ok ? 'ok' : 'no');
    fb.setAttribute('role', 'status');
    fb.innerHTML = '<strong>' + (ok ? 'Correct.' : 'Not quite — the best answer is highlighted above.') +
      '</strong><div>' + esc(item.why) + '</div>';
    el('submitChoice').style.display = 'none';
    el('skipItem').style.display = 'none';
    el('hintBtn').style.display = 'none';
    el('nextItem').style.display = '';
    renderRail();
  });
  el('nextItem').addEventListener('click', function(){
    bench.idx++;
    if (bench.idx >= bench.queue.length){
      toast('Queue complete — rebuilding around your weakest domains.');
      bench.queue = buildQueue();
      bench.idx = 0;
    }
    renderBench();
  });
  el('skipItem').addEventListener('click', function(){
    bench.idx = (bench.idx + 1) % bench.queue.length;
    renderBench();
  });
}

/* ---------------- simulation ---------------- */
var sim = null;
function verdict(p){
  if (p >= 85) return ['ASSESSMENT-READY',
    'You are operating at a hireable level across this path. Keep the weakest domains warm with short drills.'];
  if (p >= 70) return ['NEARLY READY',
    'Strong foundation with a few soft spots. Drill the domains below 70% until they clear, then run the simulation again.'];
  if (p >= 50) return ['DEVELOPING',
    'The instincts are forming but the gaps are real. Work the adaptive drill queue daily, weakest domain first.'];
  return ['FOUNDATIONS FIRST',
    'Too many misses across too many domains. Slow down: drill one domain at a time in the library before re-running the simulation.'];
}
function simModalText(){
  var cost = SIM.evidence_cost_mins > 0 ?
    ' Each evidence source you open costs ' + SIM.evidence_cost_mins + ' minutes.' : '';
  return 'The clock starts at ' + SIM.minutes + ':00. ' + SIM.items +
    ' scenarios are staged across all domains, weighted toward your weakest areas.' +
    ' Hints are disabled, each decision is final.' + cost + ' Progress is saved on this device.';
}
function bindSim(){
  el('openSim').addEventListener('click', function(){
    setText('modalTitle', 'Start the ' + SIM.minutes + '-minute run?');
    setText('modalDesc', simModalText());
    el('simModal').classList.add('show');
  });
  el('cancelSim').addEventListener('click', function(){ el('simModal').classList.remove('show'); });
  el('simModal').addEventListener('click', function(e){
    if (e.target === el('simModal')) el('simModal').classList.remove('show');
  });
  el('startSim').addEventListener('click', function(){
    el('simModal').classList.remove('show');
    var items = pickSimItems();
    if (!items.length){ toast('No scenarios available.'); return; }
    sim = { items: items, idx: 0, answers: {}, remaining: SIM.minutes * 60,
            timerId: null, selected: -1, submitted: false };
    el('simLanding').style.display = 'none';
    el('simResults').style.display = 'none';
    el('simActive').style.display = '';
    showView('simulation');
    renderSimItem();
    sim.timerId = setInterval(function(){
      sim.remaining--;
      if (sim.remaining <= 0){ endSim(true); return; }
      var t = el('simTimer');
      t.textContent = fmtClock(sim.remaining);
      t.classList.toggle('warn', sim.remaining < 600);
    }, 1000);
  });
  el('simSubmit').addEventListener('click', function(){
    var item = BY_ID[sim.items[sim.idx]];
    if (!sim || sim.submitted || sim.selected < 0) return;
    sim.submitted = true;
    var ok = sim.selected === item.answer;
    sim.answers[item.id] = ok;
    recordResult(item.id, ok);
    el('simSubmit').style.display = 'none';
    el('simNext').style.display = '';
  });
  el('simNext').addEventListener('click', function(){
    sim.idx++;
    if (sim.idx >= sim.items.length){ endSim(false); return; }
    renderSimItem();
  });
  el('endSimEarly').addEventListener('click', function(){ endSim(false); });
}
function renderSimItem(){
  var item = BY_ID[sim.items[sim.idx]];
  sim.selected = -1; sim.submitted = false;
  setText('simEyebrow', item.domain.toUpperCase() + ' · SCENARIO ' + (sim.idx + 1) +
    ' / ' + sim.items.length);
  setText('simTitle', item.title);
  setText('simSituation', item.situation);
  setText('simPrompt', item.prompt || 'Choose the best next action');
  setText('simProgress', (sim.idx + 1) + ' / ' + sim.items.length);

  el('simEvidence').innerHTML = item.evidence.map(function(p, i){
    return '<button class="evidence-btn" data-i="' + i + '">' + esc(p[0]) + '</button>';
  }).join('');
  el('simTerminal').innerHTML =
    '<span class="dim">Evidence is on the table. Decide like it counts — because it does.</span>';
  var ebtns = el('simEvidence').querySelectorAll('.evidence-btn');
  for (var e = 0; e < ebtns.length; e++){
    (function(b){ b.addEventListener('click', function(){
      var p = item.evidence[parseInt(b.getAttribute('data-i'), 10)];
      if (!b.disabled && SIM.evidence_cost_mins > 0){
        sim.remaining = Math.max(1, sim.remaining - SIM.evidence_cost_mins * 60);
        toast('Evidence opened: −' + SIM.evidence_cost_mins + ' min');
      }
      b.classList.add('ran'); b.disabled = true;
      var term = el('simTerminal');
      if (term.querySelector('.dim')) term.innerHTML = '';
      term.innerHTML += '<div class="ev-block"><span class="prompt">$ ' + esc(p[0]) +
        '</span>\n' + esc(p[1]) + '</div>';
    }); })(ebtns[e]);
  }

  el('simChoices').innerHTML = item.choices.map(function(c, i){
    return '<button class="choice" data-i="' + i + '">' + esc(c) + '</button>';
  }).join('');
  var cbtns = el('simChoices').querySelectorAll('.choice');
  for (var c = 0; c < cbtns.length; c++){
    (function(b){ b.addEventListener('click', function(){
      if (sim.submitted) return;
      sim.selected = parseInt(b.getAttribute('data-i'), 10);
      for (var j = 0; j < cbtns.length; j++) cbtns[j].classList.remove('selected');
      b.classList.add('selected');
      el('simSubmit').disabled = false;
    }); })(cbtns[c]);
  }
  var sub = el('simSubmit'); sub.disabled = true; sub.style.display = '';
  el('simNext').style.display = 'none';
}
function endSim(timedOut){
  if (sim.timerId) clearInterval(sim.timerId);
  var answered = Object.keys(sim.answers);
  var totalC = answered.reduce(function(a, id){ return a + (sim.answers[id] ? 1 : 0); }, 0);
  var pct = sim.items.length ? Math.round(100 * totalC / sim.items.length) : 0;
  var v = verdict(pct);

  var perDomain = {};
  answered.forEach(function(id){
    var s = BY_ID[id];
    perDomain[s.domain] = perDomain[s.domain] || {c:0, t:0};
    perDomain[s.domain].t++;
    if (sim.answers[id]) perDomain[s.domain].c++;
  });
  var breakdown = Object.keys(perDomain).map(function(d){
    var r = perDomain[d], m = Math.round(100 * r.c / r.t);
    return '<div class="sim-dom"><b>' + esc(d) + '</b>' + r.c + ' / ' + r.t +
      '<div class="bar"><i style="width:' + m + '%"></i></div></div>';
  }).join('');

  el('simActive').style.display = 'none';
  var res = el('simResults');
  res.style.display = '';
  res.innerHTML =
    '<article class="panel verdict"><p class="eyebrow">SIMULATION COMPLETE' +
    (timedOut ? ' · TIME EXPIRED' : '') + '</p>' +
    '<h2>' + v[0] + '</h2><p>' + esc(v[1]) + '</p>' +
    '<p style="margin-top:14px"><strong style="font-size:22px">' + totalC + ' / ' +
    sim.items.length + '</strong> <span style="color:var(--muted)">(' + pct + '%)</span></p></article>' +
    '<div class="sim-breakdown">' + breakdown + '</div>' +
    '<div class="action-row"><button class="btn primary" id="rerunSim">Run it again</button>' +
    '<button class="btn ghost" id="backToDash">Back to dashboard</button></div>';
  el('rerunSim').addEventListener('click', function(){
    el('simResults').style.display = 'none';
    el('simLanding').style.display = '';
    renderSimLanding();
  });
  el('backToDash').addEventListener('click', function(){ showView('dashboard'); });
  renderDashboard();
  showView('simulation');
}
function renderSimLanding(){
  setText('simStatItems', String(SIM.items));
  setText('simStatMins', String(SIM.minutes));
  setText('simStatDomains', String(DOMAINS.length));
}

/* ---------------- behavioral ---------------- */
var STAR_GUIDE = [
  ['S — Situation', 'Set the scene in one or two sentences: when, where, and what was at stake.'],
  ['T — Task', 'Your specific responsibility or goal — what you personally owned.'],
  ['A — Action', 'What YOU did, step by step. Use "I", not "we". This is the core; give it half your time.'],
  ['R — Result', 'How it turned out — the measurable outcome — then the lesson you carried forward.']
];
function renderBehavioral(){
  var grid = el('starGrid');
  if (grid){
    grid.innerHTML = STAR_GUIDE.map(function(g){
      return '<div class="star-card"><b>' + esc(g[0]) + '</b><p>' + esc(g[1]) + '</p></div>';
    }).join('');
  }
  var items = (CONTENT.behavioral || []);
  el('behList').innerHTML = items.length ? items.map(function(b){
    var pts = (b.points || []).map(function(p){ return '<li>' + esc(p) + '</li>'; }).join('');
    var pits = (b.pitfalls || []).map(function(p){ return '<li>' + esc(p) + '</li>'; }).join('');
    return '<article class="beh-item"><h3>' + esc(b.prompt) + '</h3>' +
      '<p class="beh-framework">FRAMEWORK: ' + esc(b.framework || 'STAR') + '</p>' +
      '<div class="beh-cols"><div><h4>Hit these points</h4><ul>' + pts + '</ul></div>' +
      '<div><h4 class="pitfalls">Avoid</h4><ul class="pitfalls">' + pits + '</ul></div></div></article>';
  }).join('') : '<div class="empty-note">Behavioral prompts are on the way.</div>';
}

/* AO-S-02 Wave 3 (2026-11-26, adobe-estate-overhaul): the 675 program
   slugs present as kind=program buildings in /university/data/
   city-layout.json (the live Catalog City dataset, AO-D-02; live set
   re-verified identical to this source dataset this run). Programs
   absent from the dataset intentionally get NO orientation link:
   city.js treats an unknown ?focus= as a silent no-op, so linking
   them would ship a dead deep link. Regenerate this set from the
   dataset when the city dataset gains program buildings. */
var IL_CITY_PROGRAMS = {
  'ab-900': true,
  'ab-applied-mathematics': true,
  'ab-computer-science': true,
  'ab-mathematics': true,
  'ab-neuroscience': true,
  'acad-career': true,
  'acad-cloud': true,
  'acad-command': true,
  'acad-cyber': true,
  'acad-data': true,
  'acad-forge': true,
  'acad-hermetica': true,
  'acad-math': true,
  'acad-systems': true,
  'acad-theory': true,
  'active-directory-defense': true,
  'adaptive-foundations': true,
  'adaptive-math-full-sequence': true,
  'advanced-disassembly-training': true,
  'ai-050': true,
  'ai-103': true,
  'ai-200': true,
  'ai-300': true,
  'ai-900': true,
  'ai-901': true,
  'ai-agent-sec': true,
  'ai-lab': true,
  'ai-product': true,
  'alan-turing': true,
  'aleks-ops-math': true,
  'algebra-1': true,
  'algebra-2': true,
  'alm-data-science-artificial-intelligence': true,
  'altered-security-carte': true,
  'altered-security-cartp': true,
  'altered-security-crte': true,
  'altered-security-crtm': true,
  'altered-security-crtp': true,
  'android-interview': true,
  'angular': true,
  'ansible-ex407': true,
  'ap-biology': true,
  'ap-calculus-ab': true,
  'ap-calculus-bc': true,
  'ap-chemistry': true,
  'ap-computer-science-principles': true,
  'ap-environmental-science': true,
  'ap-macroeconomics': true,
  'ap-microeconomics': true,
  'ap-physics-1': true,
  'ap-physics-2': true,
  'ap-statistics': true,
  'aws-aif': true,
  'aws-ans': true,
  'aws-clf': true,
  'aws-cloud-practitioner-plus': true,
  'aws-data': true,
  'aws-dop': true,
  'aws-dva': true,
  'aws-ml': true,
  'aws-mla': true,
  'aws-saa': true,
  'aws-sap': true,
  'aws-scs': true,
  'aws-soa': true,
  'az-104': true,
  'az-140': true,
  'az-305': true,
  'az-400': true,
  'az-700': true,
  'az-900': true,
  'azure-developer': true,
  'ba-computer-science': true,
  'ba-data-analytics': true,
  'ba-neuroscience': true,
  'ba-philosophy-neuroscience': true,
  'backend-development-path': true,
  'bash': true,
  'basic-classic-lineage': true,
  'blockchain-dev': true,
  'bs-ai-decision-making': true,
  'bs-applied-cybersecurity': true,
  'bs-artificial-intelligence': true,
  'bs-ba-computer-science': true,
  'bs-brain-cognitive-sciences': true,
  'bs-business-administration': true,
  'bs-business-administration-accounting': true,
  'bs-business-administration-business-analytics': true,
  'bs-business-administration-computational-mathematical-finance': true,
  'bs-business-administration-economics': true,
  'bs-business-administration-entrepreneurship': true,
  'bs-business-administration-environmental-sustainability': true,
  'bs-business-administration-finance': true,
  'bs-business-administration-global-business-management': true,
  'bs-business-administration-leadership': true,
  'bs-business-administration-legal-studies': true,
  'bs-business-administration-marketing': true,
  'bs-business-administration-operations-management': true,
  'bs-business-administration-quantitative-methods': true,
  'bs-business-administration-real-estate': true,
  'bs-business-administration-retail-supply-chain-management': true,
  'bs-business-administration-statistical-modeling': true,
  'bs-business-administration-strategic-management': true,
  'bs-business-administration-technology-entrepreneurship-design': true,
  'bs-computation-cognition': true,
  'bs-computer-engineering': true,
  'bs-computer-science': true,
  'bs-computer-science-and-engineering': true,
  'bs-computer-science-engineering': true,
  'bs-computer-science-programming-sequence': true,
  'bs-computer-science-systems-core': true,
  'bs-cyber-security': true,
  'bs-cybersecurity-information-assurance': true,
  'bs-data-analytics': true,
  'bs-data-science': true,
  'bs-data-science-ai': true,
  'bs-data-science-computing': true,
  'bs-data-science-mathematical': true,
  'bs-data-science-statistics': true,
  'bs-electrical-engineering': true,
  'bs-finance': true,
  'bs-finance-competency-based': true,
  'bs-mathematical-sciences': true,
  'bs-mathematical-sciences-ds': true,
  'bs-mathematics': true,
  'bs-mathematics-applied': true,
  'bs-mathematics-statistics': true,
  'bs-statistics-machine-learning': true,
  'bs-symbolic-systems': true,
  'bse-orfe': true,
  'c-lang': true,
  'career-launch': true,
  'cert-advanced-management': true,
  'cert-ai-fundamentals-applications': true,
  'cert-entrepreneurial-leadership': true,
  'cert-youth-entrepreneurship-education': true,
  'certificate-mind-brain-behavior': true,
  'challenge-area-innovation-program': true,
  'chief-ai-officer': true,
  'cisco-ccde': true,
  'cisco-ccie-automation': true,
  'cisco-ccie-collaboration': true,
  'cisco-ccie-data-center': true,
  'cisco-ccie-enterprise-infrastructure': true,
  'cisco-ccie-enterprise-wireless': true,
  'cisco-ccie-security': true,
  'cisco-ccie-service-provider': true,
  'cisco-ccna': true,
  'cisco-ccna-automation': true,
  'cisco-ccna-cybersecurity': true,
  'cisco-ccnp-automation': true,
  'cisco-ccnp-collaboration': true,
  'cisco-ccnp-cybersecurity': true,
  'cisco-ccnp-data-center': true,
  'cisco-ccnp-enterprise': true,
  'cisco-ccnp-security': true,
  'cisco-ccnp-service-provider': true,
  'cisco-ccnp-wireless': true,
  'cisco-ccst-cybersecurity': true,
  'cisco-ccst-it-support': true,
  'cisco-ccst-networking': true,
  'cism': true,
  'cissp': true,
  'cka': true,
  'ckad': true,
  'cks': true,
  'codebreaker-challenge-prep': true,
  'college-algebra': true,
  'college-mathematics-sequence': true,
  'comptia-a-plus': true,
  'comptia-cloud-plus': true,
  'comptia-core': true,
  'comptia-cyber': true,
  'comptia-cysa': true,
  'comptia-data-plus': true,
  'comptia-datasys-plus': true,
  'comptia-datax': true,
  'comptia-infra': true,
  'comptia-linux-plus': true,
  'comptia-network-plus': true,
  'comptia-pentest': true,
  'comptia-project-plus': true,
  'comptia-security-plus': true,
  'comptia-securityx': true,
  'comptia-server-plus': true,
  'comptia-tech-plus': true,
  'computer-embedded-systems-engineering': true,
  'computer-programming': true,
  'cpp': true,
  'cpp-financial-engineering-certificate': true,
  'creative-code': true,
  'creator-growth-method': true,
  'creator-program-accelerator': true,
  'crest-ccim': true,
  'crest-ccrtm': true,
  'crest-ccrts': true,
  'crest-cct-app': true,
  'crest-cct-inf': true,
  'crest-cctim': true,
  'crest-cpia': true,
  'crest-cpsa': true,
  'crest-cptia': true,
  'crest-cria': true,
  'crest-crt': true,
  'crest-crtia': true,
  'cs0-004': true,
  'csa-ccak': true,
  'csa-ccsk': true,
  'ctf-challenges-online': true,
  'ctf-competition-gym-practice': true,
  'cyber-academy-labs': true,
  'cyber-league-competition-prep': true,
  'cybernetics': true,
  'da0-002': true,
  'data-analyst': true,
  'data-analyst-to-ml': true,
  'data-engineering': true,
  'data-science-certs': true,
  'databricks-de-associate': true,
  'datascience-ml': true,
  'deep-learning': true,
  'deep-work': true,
  'devops-kubernetes-learning-paths': true,
  'devops-zero-to-hire': true,
  'devsecops-mastery': true,
  'differential-equations': true,
  'digital-sat-math': true,
  'digital-sat-reading-writing': true,
  'django': true,
  'docker': true,
  'docker-dca': true,
  'dod-8140': true,
  'dos-command-batch-memory': true,
  'dotnet': true,
  'dotnet-engineering-academy': true,
  'dp-203': true,
  'dp-700': true,
  'dp-900': true,
  'ds0-002': true,
  'dsa': true,
  'dva-c03': true,
  'ec-council-cciso': true,
  'ec-council-ccse': true,
  'ec-council-cct': true,
  'ec-council-ceh': true,
  'ec-council-chfi': true,
  'ec-council-cnd': true,
  'ec-council-cpent': true,
  'ec-council-csa': true,
  'ec-council-ctia': true,
  'ec-council-ecde': true,
  'ec-council-eces': true,
  'ec-council-ecih': true,
  'ec-council-edrp': true,
  'eclipse': true,
  'edward-bernays': true,
  'electrician-apprentice': true,
  'emacs': true,
  'embedded-engineering-course-ladder': true,
  'embedded-interview': true,
  'embedded-systems-engineering': true,
  'enochian-programming': true,
  'enterprise-dotnet-ide-mastery': true,
  'entrepreneurship': true,
  'entrepreneurship-immersion-program': true,
  'exec-professional-certificate-ml-ai': true,
  'ext-grad-cert-data-analytics': true,
  'ext-grad-cert-programming': true,
  'fastapi': true,
  'fde-training': true,
  'federal-it-specialist-security-gs13': true,
  'financial-literacy': true,
  'firmware-architecture-debugging': true,
  'flask': true,
  'flvs-systems-administrator-7440': true,
  'frontier-path': true,
  'full-spectrum-dominance': true,
  'fullstack': true,
  'fullstack-desk': true,
  'fundamentals-of-neuroscience': true,
  'giac-gaips': true,
  'giac-gasae': true,
  'giac-gasf': true,
  'giac-gawn': true,
  'giac-gccc': true,
  'giac-gcda': true,
  'giac-gced': true,
  'giac-gcfa': true,
  'giac-gcfe': true,
  'giac-gcfr': true,
  'giac-gcia': true,
  'giac-gcih': true,
  'giac-gcld': true,
  'giac-gcpn': true,
  'giac-gcsa': true,
  'giac-gcti': true,
  'giac-gdat': true,
  'giac-gdsa': true,
  'giac-gfact': true,
  'giac-gicsp': true,
  'giac-gisf': true,
  'giac-gisp': true,
  'giac-gmob': true,
  'giac-gmon': true,
  'giac-gnfa': true,
  'giac-goaa': true,
  'giac-gosi': true,
  'giac-gpen': true,
  'giac-gpyc': true,
  'giac-grem': true,
  'giac-grid': true,
  'giac-gsec': true,
  'giac-gslc': true,
  'giac-gsoc': true,
  'giac-gsom': true,
  'giac-gstrt': true,
  'giac-gwapt': true,
  'giac-gweb': true,
  'giac-gx-cs': true,
  'giac-gx-fa': true,
  'giac-gx-fe': true,
  'giac-gx-ia': true,
  'giac-gx-pt': true,
  'giac-gxpn': true,
  'git-devops': true,
  'golang': true,
  'google-associate-cloud-engineer': true,
  'google-cloud-digital-leader': true,
  'google-professional-cloud-architect': true,
  'google-professional-cloud-developer': true,
  'google-professional-cloud-devops-engineer': true,
  'google-professional-cloud-network-engineer': true,
  'google-professional-cloud-security-engineer': true,
  'google-professional-data-engineer': true,
  'google-professional-ml-engineer': true,
  'google-workspace-administrator': true,
  'government-database-administrator-prep': true,
  'gpu-computing-ai-workflows': true,
  'grad-cert-actuarial-foundations': true,
  'grad-cert-actuarial-science': true,
  'grad-cert-advanced-business-analytics': true,
  'grad-cert-artificial-intelligence': true,
  'grad-cert-business-analytics': true,
  'grad-cert-cloud-security': true,
  'grad-cert-cyber-defense-operations': true,
  'grad-cert-cybersecurity-engineering-practitioner': true,
  'grad-cert-cybersecurity-leadership': true,
  'grad-cert-data-science': true,
  'grad-cert-digital-forensics': true,
  'grad-cert-incident-response': true,
  'grad-cert-industrial-control-systems-security': true,
  'grad-cert-penetration-testing-ethical-hacking': true,
  'grad-cert-purple-team-operations': true,
  'grad-cert-semiconductor-materials-manufacturing': true,
  'grad-cert-software-supply-chain-security': true,
  'graduate-certificate-program': true,
  'graduate-statistics-data-science-sequence': true,
  'gs-1515-data-analyst': true,
  'guided-cyber-learning-paths': true,
  'hackers-arise': true,
  'hashicorp-vault-associate': true,
  'haskell': true,
  'helm-gitops': true,
  'hermetica': true,
  'high-school-biology': true,
  'high-school-chemistry': true,
  'high-school-geometry': true,
  'high-school-physics': true,
  'high-school-statistics': true,
  'holiday-hack-challenge-ctf': true,
  'htb-cape': true,
  'htb-cdsa': true,
  'htb-cjca': true,
  'htb-coae': true,
  'htb-cpts': true,
  'htb-cwee': true,
  'htb-cwes': true,
  'htb-cwpe': true,
  'humanmetrics': true,
  'iac-terraform-gitops': true,
  'iapp-aigp': true,
  'iapp-cipm': true,
  'iapp-cipp': true,
  'iapp-cipt': true,
  'ides-tooling': true,
  'il12-ai-engineering': true,
  'ine-eais': true,
  'ine-ecdfp': true,
  'ine-ecir': true,
  'ine-ecppt': true,
  'ine-ecthp': true,
  'ine-eeda': true,
  'ine-eiama': true,
  'ine-ejpt': true,
  'ine-emapt': true,
  'ine-esoc': true,
  'ine-ewpt': true,
  'ine-ewptx': true,
  'interactive-math-science-computing': true,
  'intro-cs-python': true,
  'intro-programming-labs-python': true,
  'ios-interview': true,
  'isaca-aaism': true,
  'isaca-ccoa': true,
  'isaca-cdpse': true,
  'isaca-cgeit': true,
  'isaca-cisa': true,
  'isaca-crisc': true,
  'isc2-cc': true,
  'isc2-ccsp': true,
  'isc2-cgrc': true,
  'isc2-csslp': true,
  'isc2-issap': true,
  'isc2-issep': true,
  'isc2-issmp': true,
  'isc2-sscp': true,
  'itil-4-foundation': true,
  'jakarta-ee': true,
  'java': true,
  'java-oca': true,
  'javascript': true,
  'k8s-associate': true,
  'k8s-cka-exceed': true,
  'kcna': true,
  'kubernetes-sre': true,
  'laravel': true,
  'lfcs': true,
  'linear-algebra': true,
  'linux-essentials': true,
  'llm-engineering': true,
  'lpi-lpic-1': true,
  'm365': true,
  'm365-endpoint-admin': true,
  'macroeconomics': true,
  'malware-analysis-zero-to-automated': true,
  'malware-development-course': true,
  'master-computer-science': true,
  'master-in-finance': true,
  'master-of-finance': true,
  'math-tech': true,
  'mba-blended-miami': true,
  'mba-cybersecurity': true,
  'mba-flex': true,
  'mba-one-year': true,
  'mba-online': true,
  'mba-two-year': true,
  'mbb-secondary-field': true,
  'mcat': true,
  'mecps': true,
  'meng-computation-cognition': true,
  'meng-eecs': true,
  'met-grad-cert-data-analytics': true,
  'met-grad-cert-information-security': true,
  'met-ms-applied-data-analytics': true,
  'met-ms-computer-information-systems': true,
  'mfe': true,
  'microeconomics': true,
  'midrange-cl-programming': true,
  'midrange-database-sql-dds-query': true,
  'midrange-ile-rpg-programming': true,
  'midrange-system-operations-administration': true,
  'mile2-cisso': true,
  'minor-brain-cognitive-sciences': true,
  'minor-finance': true,
  'ml-defense': true,
  'modern-code-editor-mastery': true,
  'mongodb': true,
  'ms-actuarial-science': true,
  'ms-applied-data-science': true,
  'ms-applied-data-science-statistical': true,
  'ms-artificial-intelligence': true,
  'ms-artificial-intelligence-innovation': true,
  'ms-business-analytics': true,
  'ms-business-analytics-intensive': true,
  'ms-business-analytics-quantitative': true,
  'ms-business-analytics-stem': true,
  'ms-computational-data-science': true,
  'ms-computational-finance': true,
  'ms-computational-mathematical-engineering': true,
  'ms-computational-science-engineering': true,
  'ms-computer-science': true,
  'ms-computer-science-advisor-built': true,
  'ms-computer-science-breadth': true,
  'ms-computer-science-cybersecurity': true,
  'ms-computer-science-dual-finish': true,
  'ms-computer-science-thesis': true,
  'ms-computer-science-thesis-optional': true,
  'ms-cyber-security': true,
  'ms-cybersecurity-information-assurance': true,
  'ms-data-analytics': true,
  'ms-data-analytics-competency-based': true,
  'ms-data-science': true,
  'ms-data-science-ai': true,
  'ms-data-science-capstone': true,
  'ms-data-science-competency': true,
  'ms-data-science-concentrations': true,
  'ms-electrical-computer-engineering': true,
  'ms-entrepreneurial-leadership': true,
  'ms-finance': true,
  'ms-finance-stem': true,
  'ms-financial-risk-management': true,
  'ms-fundamentals': true,
  'ms-information-security-engineering': true,
  'ms-machine-learning': true,
  'ms-quantitative-methods-modeling': true,
  'ms-robotics': true,
  'ms-statistical-practice': true,
  'ms-statistics': true,
  'ms-statistics-dual': true,
  'ms-statistics-practicum': true,
  'ms-statistics-specialization': true,
  'msc-embedded-systems': true,
  'mse-orfe': true,
  'mtech-embedded-systems': true,
  'multivariable-calculus': true,
  'mysql-dba': true,
  'network-defense-analyst-curriculum': true,
  'neuroai': true,
  'neurodivergent-fellowship-prep': true,
  'nice-framework': true,
  'nlp-advanced': true,
  'nlp-engineering': true,
  'nodejs': true,
  'occult-esoteric': true,
  'oci-architect-associate': true,
  'oci-data-science': true,
  'oci-devops': true,
  'oci-foundations': true,
  'offsec-klcp': true,
  'offsec-osai': true,
  'offsec-oscc': true,
  'offsec-oscp': true,
  'offsec-osda': true,
  'offsec-osed': true,
  'offsec-osee': true,
  'offsec-osep': true,
  'offsec-osir': true,
  'offsec-osth': true,
  'offsec-oswa': true,
  'offsec-oswe': true,
  'offsec-oswp': true,
  'open-curriculum-cs-core': true,
  'openshift': true,
  'openshift-ex280': true,
  'oracle-db': true,
  'oracle-oci': true,
  'oracle-sql': true,
  'part-time-creator-academy': true,
  'pecb-iso-27001-lead-auditor': true,
  'pecb-iso-27001-lead-implementer': true,
  'pentest': true,
  'phd-applied-mathematics': true,
  'phd-brain-cognitive-sciences': true,
  'phd-computational-mathematical-engineering': true,
  'phd-computational-neuroscience': true,
  'phd-computer-science': true,
  'phd-computer-science-breadth': true,
  'phd-computer-science-coursework': true,
  'phd-computer-science-dissertation': true,
  'phd-computer-science-research': true,
  'phd-computer-science-systems-theory': true,
  'phd-computing-data-sciences': true,
  'phd-eecs': true,
  'phd-electrical-computer-engineering': true,
  'phd-machine-learning': true,
  'phd-mathematics': true,
  'phd-mathematics-written-qualifying': true,
  'phd-neuroscience-graduate-program': true,
  'phd-neuroscience-interdisciplinary': true,
  'phd-robotics': true,
  'phd-statistics': true,
  'phd-statistics-accelerated': true,
  'phd-statistics-core-sequence': true,
  'phd-statistics-theory-methodology': true,
  'philosophy': true,
  'php': true,
  'platform-engineering': true,
  'plsql': true,
  'pmi-pmp': true,
  'portswigger-bscp': true,
  'powershell': true,
  'precalculus': true,
  'professional-certificate-ml-ai': true,
  'professional-ide-mastery': true,
  'programming-career-paths': true,
  'python': true,
  'python-systems': true,
  'python-web': true,
  'quant-finance-ladder': true,
  'quant-finance-math': true,
  'quantum': true,
  'rails': true,
  'react-frontend': true,
  'red-team-malware-development': true,
  'reverse-engineering-101-102': true,
  'rhca': true,
  'rhce': true,
  'rhcsa': true,
  'roles-library': true,
  'rust': true,
  'salesforce-administrator': true,
  'sap-c03': true,
  'sc-100': true,
  'sc-200': true,
  'sc-300': true,
  'sc-500': true,
  'sc-900': true,
  'scrum-psm-1': true,
  'secops-blue-team': true,
  'security-blue-team-btl1': true,
  'security-blue-team-btl2': true,
  'security-challenge-platform': true,
  'security-graphs': true,
  'semiconductor-technician-pathway': true,
  'sloan-neuroscience-for-business': true,
  'sm-eecs': true,
  'snowflake-snowpro-core': true,
  'soc-analyst': true,
  'software-reverse-engineering-framework': true,
  'spec-first-ai-engineering': true,
  'spring': true,
  'spring-certified-professional': true,
  'sql': true,
  'sql-language': true,
  'sre-platform': true,
  'sre-practices': true,
  'statistics-probability': true,
  'streaming-creator-camp': true,
  'study-protocol': true,
  'systems-cs': true,
  't-sql': true,
  'tcm-pjpt': true,
  'tcm-pmrp': true,
  'tcm-pnpt': true,
  'tcm-porp': true,
  'tcm-psaa': true,
  'tcm-pwpa': true,
  'tcm-pwpp': true,
  'tensorflow': true,
  'terraform': true,
  'tl-endpoint-ops': true,
  'tl-infra-assessment-prep': true,
  'trigonometry': true,
  'tryhackme-pt1': true,
  'tryhackme-pt2': true,
  'tryhackme-sal1': true,
  'tryhackme-sal2': true,
  'tryhackme-web1': true,
  'typescript': true,
  'undergrad-cert-applied-cybersecurity': true,
  'undergrad-cert-cybersecurity-fundamentals': true,
  'undocumented-lab-hyperv-pfsense': true,
  'vault-consul': true,
  'vendor-map': true,
  'video-creator-academy': true,
  'video-ranking-academy': true,
  'vim-neovim': true,
  'visual-basic-vb6-vba': true,
  'vue': true,
  'vulnerable-vm-practice': true,
  'wargames-linux-security': true,
  'web-security-academy': true,
  'web-security-exercises-badges': true,
  'windows-admin': true,
  'workforce-cybersecurity-track': true,
  'workforce-it-support-track': true,
  'workforce-software-engineering-track': true,
  'xk0-006': true,
  'youth-cyber-defense-competition': true,
  'zero-point-security-crto': true,
  'zero-point-security-crto-ii': true,
  'zero-trust': true,
  'zero-trust-assessment-prep': true,
  'zero-trust-interview-prep': true,
  'zerotrust': true,
};

/* ---------------- boot ---------------- */
function renderHero(){
  setText('heroTitle', CONTENT.title);
  setText('heroTagline', CONTENT.tagline);
  setText('statScenarios', String(TOTAL));
  setText('statDomains', String(DOMAINS.length));
  setText('statSim', String(SIM.minutes));
  var v = CONTENT.vendor || {};
  setText('heroVendor', [v.name, v.certs].filter(Boolean).join(' · '));
  var d = el('heroDisclaimer');
  if (d) d.textContent = CONTENT.disclaimer || '';
  /* AO-S-02 Wave 3: orientation flight to this program's own tower in
     the Catalog City (Wave 1 deep links, live 2026-11-26). Rendered
     only for dataset programs (see IL_CITY_PROGRAMS above). */
  if (IL_CITY_PROGRAMS[SLUG] && !document.querySelector('[data-il-city-focus]')) {
    var ctaRow = document.querySelector('.cta-row');
    if (ctaRow) {
      var cityLink = document.createElement('a');
      cityLink.className = 'btn ghost';
      cityLink.setAttribute('data-il-city-focus', '');
      cityLink.href = '/university/city?focus=' + encodeURIComponent(SLUG);
      cityLink.textContent = 'See this program in the Catalog City \u2192';
      ctaRow.appendChild(cityLink);
    }
  }
  document.title = CONTENT.title + ' — Certification Bootcamp';
}

function showError(msg){
  document.querySelector('main').innerHTML =
    '<div class="wrap"><div class="empty-note" style="margin-top:60px">' +
    '<h2 style="color:var(--ink)">Something went wrong</h2><p>' + esc(msg) + '</p>' +
    '<p><a href="' + esc(PAGE.hubUrl || 'https://interstitiumlabs.dev/bootcamp-catalog/') + '">← Back to the catalog hub</a></p></div></div>';
}

/* Paywall panel (ET-OWNER-01, 2026-10-21): the gate answers content.json
   with 402 for paid decks. That is a paywall, not missing content — render
   the offer with enroll + sign-in routes, never the "being built"
   placeholder, and never leak the HTTP status into visitor copy. Counts
   come from the public registry manifest riding the same worker. */
function renderPaywall(){
  var title = PAGE.title || 'This bootcamp';
  /* F-E2E-01 companion (2026-10-31): the $249 CTA carries THIS bootcamp's
     identity — POST {item:"bootcamp:<slug>", provider:"stripe"} to the
     flagship create endpoint (which mints the per-bootcamp entitlement
     scope) and follow its redirect_url to the Stripe-hosted page. The
     bare /enroll/ href it replaces carried no identity and every route
     fell through to the $999 bundle. Email is optional here (Stripe
     collects it on the hosted page); when given it is forwarded so the
     entitlement keys to the buyer's address. */
  function buyBootcamp(){
    var emailEl = document.getElementById('ilb-pay-email');
    var errEl = document.getElementById('ilb-pay-error');
    var btn = document.getElementById('ilb-buy-bootcamp');
    var email = emailEl ? String(emailEl.value || '').trim() : '';
    function fail(msg){
      if (errEl) errEl.textContent = msg;
      if (btn){ btn.disabled = false; btn.textContent = 'Enroll \u2014 get this bootcamp \u00b7 $249'; }
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      fail('Please enter a valid email, or clear the field \u2014 Stripe can collect it on the next page.');
      return;
    }
    if (btn){ btn.disabled = true; btn.textContent = 'Opening secure checkout\u2026'; }
    var payload = { item: 'bootcamp:' + SLUG, provider: 'stripe' };
    if (email) payload.email = email;
    fetch('https://interstitiumlabs.dev/api/pay/create', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function(r){
      return r.json().catch(function(){ return null; })
        .then(function(d){ return { ok: r.ok, data: d }; });
    }).then(function(out){
      if (out.ok && out.data && out.data.ok && out.data.redirect_url){
        window.location.href = out.data.redirect_url;
        return;
      }
      fail('Checkout could not be opened' +
        (out.data && out.data.error ? ' (' + out.data.error + ')' : '') +
        '. Please try again, or use the Lifetime All-Access option below.');
    }).catch(function(){
      fail('Checkout could not be reached. Please check your connection and try again.');
    });
  }
  function paint(countsLine){
    document.querySelector('main').innerHTML =
      '<div class="wrap"><div class="empty-note" style="margin-top:60px">' +
      '<h2 style="color:var(--ink)">' + esc(title) + '</h2>' +
      '<p>This bootcamp is part of the paid Interstitium Labs library. Start with this ' +
      'program on its own, take a full track, or unlock the whole library:</p>' +
      (countsLine ? '<p>' + esc(countsLine) + '</p>' : '') +
      '<div style="margin:16px auto 0;max-width:520px;text-align:left">' +
      '<p style="margin:8px 0"><b>$249 \u2014 this program.</b> ' + esc(title) + ', complete: ' +
      'every scenario, lesson, lab and the timed simulation.</p>' +
      '<p style="margin:8px 0"><b>$549 \u2014 flagship track bundle.</b> A full track of flagship ' +
      'courses for one certification path \u2014 <a href="https://interstitiumlabs.dev/enroll/">see bundles on the enroll page</a>.</p>' +
      '<p style="margin:8px 0"><b>$999 \u2014 Lifetime All-Access.</b> All 32 flagship ' +
      'courses and the full bootcamp library \u2014 one payment, forever.</p></div>' +
      '<p style="margin-top:18px"><label for="ilb-pay-email" style="display:block;margin-bottom:6px">Email for your receipt and library access (optional \u2014 Stripe can collect it on the next page)</label>' +
      '<input id="ilb-pay-email" type="email" autocomplete="email" placeholder="you@example.com" style="width:100%;max-width:520px;padding:10px;border-radius:8px"></p>' +
      '<p><button id="ilb-buy-bootcamp" class="btn primary" type="button">Enroll \u2014 get this bootcamp \u00b7 $249</button></p>' +
      '<p id="ilb-pay-error" role="alert" style="min-height:1em"></p>' +
      '<p style="margin-top:10px">Every purchase is covered by the 30-day guarantee.</p>' +
      '<p><a class="btn secondary" href="https://interstitiumlabs.dev/enroll/">Get Lifetime All-Access \u00b7 $999</a></p>' +
      '<p>Already purchased? <a href="https://interstitiumlabs.dev/account/">Sign in</a> with your checkout account to open your library \u2014 no need to buy again.</p>' +
      '<p><a href="' + esc(PAGE.hubUrl || 'https://interstitiumlabs.dev/bootcamp-catalog/') + '">\u2190 Back to the catalog hub</a></p></div></div>';
    var buyBtn = document.getElementById('ilb-buy-bootcamp');
    if (buyBtn) buyBtn.addEventListener('click', buyBootcamp);
  }
  paint('');
  fetch('../cbt-individual-manifest.json', {cache: 'no-store'})
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(man){
      if (!man || !man.cbts) return;
      for (var i = 0; i < man.cbts.length; i++){
        if (man.cbts[i].slug === SLUG){
          var e = man.cbts[i];
          paint('Inside: ' + e.scenarios + ' scenarios \u00b7 ' + e.lessons +
                ' lessons \u00b7 ' + e.labs + ' hands-on labs.');
          return;
        }
      }
    })
    .catch(function(){});
}

function boot(){
  bindNav(); bindBench(); bindSim(); bindDashboardButtons();
  renderSimLandingStatic();

  fetch('./content.json', {cache: 'no-store'})
    .then(function(r){
      if (r.status === 402) {
        var paywallErr = new Error('payment_required');
        paywallErr.paywall = true;
        throw paywallErr;
      }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function(content){
      ingest(content);
      if (!TOTAL) throw new Error('No scenarios found in content.json.');
      renderHero();
      renderSimLanding();
      renderBehavioral();
      renderDashboard();
      showView('dashboard');
    })
    .catch(function(err){
      if (err && err.paywall) { renderPaywall(); return; }
      /* Lane J (2026-12-07): non-402 failures get an honest load-error
         state — never the "being built" claim, which falsely told
         anonymous visitors the finished programs were unfinished. */
      showError('We could not load this bootcamp\'s content. Please check your ' +
        'connection and reload the page. (' + err.message + ')');
    });
}

/* Static sim-landing numbers before content loads (progressive enhancement). */
function renderSimLandingStatic(){
  setText('simStatItems', '–'); setText('simStatMins', '–'); setText('simStatDomains', '–');
}

/* Testing seam: when window.ENGINE_TEST is truthy (never set by the
   generator shells), expose pure internals for headless validation.
   See test/smoke.js. */
if (typeof window !== 'undefined' && window.ENGINE_TEST){
  window.__bootcampEngine = {
    ingest: ingest, weakestFirst: weakestFirst, buildQueue: buildQueue,
    pickSimItems: pickSimItems, verdict: verdict, mastery: mastery,
    recordResult: recordResult, cleared: cleared, overallPct: overallPct,
    domainMastery: domainMastery, nextRecommendations: nextRecommendations,
    get SCEN(){ return SCEN; }, get DOMAINS(){ return DOMAINS; },
    get SIM(){ return SIM; }
  };
}

if (document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', boot);
else
  boot();

})();

/* ============================================================
   SJ-01 (2026-10-15) — CBT progress sync bridge.
   Self-contained and fully guarded: any error anywhere in this
   block is a silent no-op and can never break the shell above.

   Local buckets for this bootcamp (all flat item maps:
   itemId -> record object or scalar flag):
     scenarios localStorage["ilb-bootcamp-<slug>-v1"]          (shell-core prog)
     labs     localStorage["ilb-bootcamp-<slug>-labs-v1"]     (labs.js)
     missions localStorage["ilb-bootcamp-<slug>-missions-v1"] (missions.js)
     sims     localStorage["ilb-bootcamp-<slug>-sims-v1"]     (simulations.js)
     console  localStorage["ilb-bootcamp-<slug>-console-v1"]  (consoles.js; singular)
     lectures localStorage["ilb-bootcamp-<slug>-lectures-v1"] (learn.js LS_LECTURES)

   Server contract (flagship _worker.js): GET /api/progress ->
   {ok, progress, updated_at} (401 signed out); PUT /api/progress
   {progress: {...}} merges two levels deep and caps the doc at
   256 KB. This bridge only ever sends
   {bootcamps: {<slug>: {<bucket>: <parsed local value>}}} — the
   fully merged per-slug state — so other top-level keys are
   preserved by the server merge and never sent from here.
   ============================================================ */
(function(){
try {
  'use strict';

  var PAGE = window.BOOTCAMP_PAGE || {};
  var SYNC_SLUG = PAGE.slug || 'bootcamp';
  var BUCKETS = [
    { bucket: 'scenarios', key: 'ilb-bootcamp-' + SYNC_SLUG + '-v1' },
    { bucket: 'labs',     key: 'ilb-bootcamp-' + SYNC_SLUG + '-labs-v1' },
    { bucket: 'missions', key: 'ilb-bootcamp-' + SYNC_SLUG + '-missions-v1' },
    { bucket: 'sims',     key: 'ilb-bootcamp-' + SYNC_SLUG + '-sims-v1' },
    { bucket: 'console',  key: 'ilb-bootcamp-' + SYNC_SLUG + '-console-v1' },
    { bucket: 'lectures', key: 'ilb-bootcamp-' + SYNC_SLUG + '-lectures-v1' }
  ];
  var RELOAD_FLAG = 'ilb-sync-reloaded-' + SYNC_SLUG;
  var WATCH_MS = 5000;
  var DEBOUNCE_MS = 2500;

  var sessionConfirmed = false;
  var absorbed = false;
  var stopped = false;
  var putting = false;
  var watchTimer = null;
  var debounceTimer = null;
  var lastFp = null;

  function isPlainObject(v){
    return !!v && typeof v === 'object' &&
      Object.prototype.toString.call(v) === '[object Object]';
  }

  /* Read one local bucket. Returns {present, value}; a key whose
     stored text does not parse is reported as corrupt so callers
     never overwrite it (local data is never deleted here). */
  function readLocalBucket(key){
    var raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { return { present: false }; }
    if (raw == null) return { present: false };
    try { return { present: true, value: JSON.parse(raw) }; }
    catch (e) { return { present: true, corrupt: true }; }
  }

  /* Current local state for this slug, shaped for the server:
     {<bucketName>: <parsed local value>} — absent/corrupt keys omitted. */
  function collectLocal(){
    var out = {}, i, r;
    for (i = 0; i < BUCKETS.length; i++){
      r = readLocalBucket(BUCKETS[i].key);
      if (r.present && !r.corrupt && r.value != null) out[BUCKETS[i].bucket] = r.value;
    }
    return out;
  }

  /* Length + djb2 hash, same fingerprint shape as assets/il-sync.js. */
  function fingerprint(state){
    var str;
    try { str = JSON.stringify(state) || ''; } catch (e) { str = ''; }
    var h = 5381, i;
    for (i = 0; i < str.length; i++){ h = ((h << 5) + h + str.charCodeAt(i)) | 0; }
    return str.length + ':' + (h >>> 0).toString(36);
  }

  /* Conservative union-merge of one server bucket INTO the local
     value. Returns {value, changed}. Rules:
       - server absent -> no change; local absent -> take server.
       - both plain objects (the done-map shape of every bucket):
         every server item id missing locally is added; when both
         sides hold a plain object for the same item id, its fields
         are merged with LOCAL winning (server only fills fields
         local lacks); scalars: local wins.
       - anything else (arrays / scalars at bucket level): local wins.
     Nothing local is ever removed or overwritten in place. */
  function mergeBucket(localVal, serverVal){
    if (serverVal === undefined) return { value: localVal, changed: false };
    if (localVal === undefined || localVal === null)
      return { value: serverVal, changed: true };
    if (!isPlainObject(localVal) || !isPlainObject(serverVal))
      return { value: localVal, changed: false };
    var out = {}, k, f, changed = false;
    for (k in localVal){
      if (Object.prototype.hasOwnProperty.call(localVal, k)) out[k] = localVal[k];
    }
    for (k in serverVal){
      if (!Object.prototype.hasOwnProperty.call(serverVal, k)) continue;
      if (!Object.prototype.hasOwnProperty.call(out, k)){
        out[k] = serverVal[k]; changed = true;
      } else if (isPlainObject(out[k]) && isPlainObject(serverVal[k])){
        var item = {}, added = false;
        for (f in serverVal[k]){
          if (Object.prototype.hasOwnProperty.call(serverVal[k], f)) item[f] = serverVal[k][f];
        }
        for (f in out[k]){
          if (Object.prototype.hasOwnProperty.call(out[k], f)) item[f] = out[k][f];
        }
        for (f in item){
          if (Object.prototype.hasOwnProperty.call(item, f) &&
              !Object.prototype.hasOwnProperty.call(out[k], f)) added = true;
        }
        if (added){ out[k] = item; changed = true; }
      }
      /* scalars / mismatched shapes for the same id: local wins */
    }
    return { value: out, changed: changed };
  }

  /* Union-merge the server's bootcamps[<slug>] state into
     localStorage, bucket by bucket. Returns true if any local
     key was (re)written. */
  function absorb(serverSlugState){
    if (!isPlainObject(serverSlugState)) return false;
    var changedAny = false, i, def, local, merged;
    for (i = 0; i < BUCKETS.length; i++){
      def = BUCKETS[i];
      if (!Object.prototype.hasOwnProperty.call(serverSlugState, def.bucket)) continue;
      local = readLocalBucket(def.key);
      if (local.corrupt) continue; /* never overwrite unparseable local data */
      merged = mergeBucket(local.present ? local.value : undefined,
                           serverSlugState[def.bucket]);
      if (merged.changed){
        try {
          localStorage.setItem(def.key, JSON.stringify(merged.value));
          changedAny = true;
        } catch (e) {}
      }
    }
    return changedAny;
  }

  function stopWatching(){
    stopped = true;
    sessionConfirmed = false;
    if (watchTimer){ try { clearInterval(watchTimer); } catch (e) {} watchTimer = null; }
    if (debounceTimer){ try { clearTimeout(debounceTimer); } catch (e) {} debounceTimer = null; }
  }

  function pushNow(){
    try {
      if (!sessionConfirmed || !absorbed || stopped || putting) return;
      var state = collectLocal();
      var fp = fingerprint(state);
      var bootcamps = {};
      bootcamps[SYNC_SLUG] = state;
      putting = true;
      fetch('/api/progress', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json', 'accept': 'application/json' },
        body: JSON.stringify({ progress: { bootcamps: bootcamps } })
      }).then(function(r){
        putting = false;
        if (r && r.status === 401){ stopWatching(); return; }
        if (r && r.ok) lastFp = fp;
      }).catch(function(){ putting = false; });
    } catch (e) { putting = false; }
  }

  function schedulePush(){
    if (debounceTimer){ try { clearTimeout(debounceTimer); } catch (e) {} }
    debounceTimer = setTimeout(function(){
      debounceTimer = null;
      pushNow();
    }, DEBOUNCE_MS);
  }

  function startWatching(){
    lastFp = fingerprint(collectLocal());
    watchTimer = setInterval(function(){
      try {
        if (!sessionConfirmed || !absorbed || stopped) return;
        if (fingerprint(collectLocal()) !== lastFp) schedulePush();
      } catch (e) {}
    }, WATCH_MS);
  }

  function syncNow(){
    try {
      if (!sessionConfirmed || !absorbed || stopped) return;
      if (debounceTimer){ try { clearTimeout(debounceTimer); } catch (e) {} debounceTimer = null; }
      pushNow();
    } catch (e) {}
  }

  try { window.ILBProgressSync = { syncNow: syncNow }; } catch (e) {}

  if (typeof fetch !== 'function') return;

  fetch('/api/progress', {
    method: 'GET',
    credentials: 'same-origin',
    headers: { 'accept': 'application/json' }
  }).then(function(r){
    if (!r || !r.ok) return null; /* 401 / signed out / error: stay inert, no watcher */
    return r.json();
  }).then(function(data){
    try {
      if (!data) return; /* signed out: exit quietly */
      sessionConfirmed = true;
      var serverSlugState = null;
      if (data.progress && isPlainObject(data.progress.bootcamps) &&
          isPlainObject(data.progress.bootcamps[SYNC_SLUG]))
        serverSlugState = data.progress.bootcamps[SYNC_SLUG];
      var changed = serverSlugState ? absorb(serverSlugState) : false;
      absorbed = true;
      if (changed){
        /* Reload once so every engine re-reads the absorbed state.
           Guarded by a sessionStorage flag: if it is already set
           (or cannot be set), proceed without reloading again. */
        var already = false, flagSet = false;
        try { already = !!sessionStorage.getItem(RELOAD_FLAG); } catch (e) {}
        if (!already){
          try { sessionStorage.setItem(RELOAD_FLAG, '1'); flagSet = true; } catch (e) {}
          if (flagSet){
            try { location.reload(); return; } catch (e) {}
          }
        }
      }
      startWatching();
    } catch (e) {}
  }).catch(function(){ /* network failure: silent no-op */ });
} catch (e) {}
})();

/* ---- Learning telemetry + feedback mount (owner order 2026-12-08:
   "measure everything" + the cybernetics feedback loop) ----
   Appended section; runs on every bootcamp page (this file is in every
   page's script set). Emits first-party events to the flagship worker's
   POST /api/analytics/ingest (same origin), which folds them into
   per-day, per-slug aggregates (learn / learnTime maps — see
   TELEMETRY-BASELINE.md):
     learn_view     — the bootcamp was opened
     learn_start    — first interaction (or 10s of visible time)
     learn_heartbeat— every 30s of visible time, props.sec = seconds
     learn_complete — all lectures in content.json marked done in the
                      shell's own progress store (once per device)
   Aggregates only: no user ids, no IPs, nothing personal is sent.
   Also mounts the in-site feedback widget (flagship asset
   /assets/il-feedback.js, loaded cross-tree like il-theme.js). */
(function () {
  "use strict";
  try {
    if (!document.querySelector('script[src*="il-feedback.js"]')) {
      var fs = document.createElement("script");
      fs.src = "https://interstitiumlabs.dev/assets/il-feedback.js";
      fs.defer = true;
      (document.head || document.documentElement).appendChild(fs);
    }
    var slug = "";
    if (window.BOOTCAMP_PAGE && window.BOOTCAMP_PAGE.slug) slug = String(window.BOOTCAMP_PAGE.slug).toLowerCase();
    if (!slug) {
      var m = /^\/bootcamps\/([a-z0-9-]+)\//.exec(location.pathname || "");
      if (m && m[1] !== "_shell" && m[1] !== "engine") slug = m[1];
    }
    if (!slug) return;
    var surface = "bootcamp";
    var started = false;
    var lastBeat = Date.now();
    var completed = false;
    var totalLectures = 0;

    function send(name, props) {
      try {
        var body = JSON.stringify({ events: [{ n: name, p: location.pathname, props: props || {} }] });
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/analytics/ingest", new Blob([body], { type: "application/json" }));
        } else {
          fetch("/api/analytics/ingest", { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true }).catch(function () {});
        }
      } catch (e) {}
    }
    function beatProps(sec) { return { slug: slug, surface: surface, sec: sec }; }

    send("learn_view", { slug: slug, surface: surface });

    function start() {
      if (started) return;
      started = true;
      send("learn_start", { slug: slug, surface: surface });
    }
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    setTimeout(function () { if (document.visibilityState !== "hidden") start(); }, 10000);

    try {
      fetch("content.json")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (d && Array.isArray(d.lessons)) totalLectures = d.lessons.length;
        })
        .catch(function () {});
    } catch (e) {}

    function checkComplete() {
      if (completed || !totalLectures) return;
      try {
        if (localStorage.getItem("ilm-complete-" + slug)) { completed = true; return; }
        var done = JSON.parse(localStorage.getItem("ilb-bootcamp-" + slug + "-lectures-v1") || "{}");
        var n = 0;
        for (var k in done) { if (done[k]) n++; }
        if (n >= totalLectures) {
          completed = true;
          try { localStorage.setItem("ilm-complete-" + slug, "1"); } catch (e) {}
          send("learn_complete", { slug: slug, surface: surface });
        }
      } catch (e) {}
    }

    setInterval(function () {
      if (document.visibilityState === "hidden") { lastBeat = Date.now(); return; }
      var now = Date.now();
      var sec = Math.round((now - lastBeat) / 1000);
      lastBeat = now;
      if (sec >= 5) send("learn_heartbeat", beatProps(Math.min(sec, 120)));
      checkComplete();
    }, 30000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {
        var sec = Math.round((Date.now() - lastBeat) / 1000);
        if (sec >= 5) send("learn_heartbeat", beatProps(Math.min(sec, 120)));
        lastBeat = Date.now();
        checkComplete();
      }
    });
  } catch (e) {}
})();
