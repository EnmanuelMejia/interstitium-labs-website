
(function () {
  'use strict';
  /* IL onboarding — 10-question skill self-assessment.
     Domains reuse the adaptive engine's topic-mastery model (il-adaptive.js):
     each answer writes a mastery estimate into il.adaptive.v1 topics, so
     /prep/drills/ can sequence from the check result on the next visit. */
  var QUESTIONS = [
    { domain: 'Linux shell', topic: 'linux-shell',
      q: 'A server disk is full. What is the best FIRST investigation step?',
      opts: ['Delete /var/log/* immediately to free space', 'Run df -h, then du to find the heavy directory', 'Reboot the server', 'chmod -R 777 /var so apps can write'],
      right: 1,
      why: 'df -h shows which filesystem is full; du finds the directory. Deleting logs blindly destroys incident evidence, a reboot rarely fixes a full disk, and chmod 777 is a security incident.' },
    { domain: 'Linux permissions', topic: 'linux-perms',
      q: 'A deploy script must be executable by its owner only, and readable only by its owner. Which mode?',
      opts: ['chmod 755', 'chmod 700', 'chmod 644', 'chmod 777'],
      right: 1,
      why: '700 = rwx for owner, nothing for group or others. 755 lets anyone execute it; 644 is not executable; 777 is never the answer.' },
    { domain: 'Networking / CIDR', topic: 'net-cidr',
      q: 'You need about 50 usable host IPs on one subnet. Smallest standard CIDR that fits?',
      opts: ['10.0.0.0/24', '10.0.0.0/25', '10.0.0.0/26', '10.0.0.0/30'],
      right: 2,
      why: '/26 gives 64 addresses (62 usable) — enough for 50 with room to grow. /24 wastes ~200 addresses; /25 also works but is bigger than needed; /30 gives only 2 usable hosts.' },
    { domain: 'Git', topic: 'git-basics',
      q: 'You made 3 commits on main instead of a feature branch. Nothing is pushed. Safest fix?',
      opts: ['git branch feature (keeps the work), then move main back', 'git push --force origin main', 'Delete the .git directory and start over', 'Keep committing to main — it is fine'],
      right: 0,
      why: 'Branch off the tip to keep the work, then reset main to its original point. Force-pushing main rewrites shared history; deleting .git destroys everything.' },
    { domain: 'Containers', topic: 'ctr-images',
      q: 'Every source-code change invalidates your whole Docker build cache. Best fix?',
      opts: ['COPY the source earlier in the Dockerfile', 'COPY dependency manifests first, install, then COPY source last', 'Use :latest tags everywhere', 'Put everything in one giant RUN'],
      right: 1,
      why: 'Layer cache: stable layers (dependency installs) go first, volatile layers (your source) go last. Copying source early busts the cache on every edit.' },
    { domain: 'Python', topic: 'py-scripts',
      q: 'A Python script parses a 4 GB log file and dies out of memory. Best first change?',
      opts: ['Load the whole file — RAM is cheap', 'Stream it line by line, processing lazily', 'Buy a bigger machine', 'Rewrite it in assembly'],
      right: 1,
      why: 'Iterate the file object instead of read()-ing it whole. Ops data is unbounded — the engineer who can mine logs without loading the world into memory wins.' },
    { domain: 'Data / SQL', topic: 'sql-core',
      q: '“Customers with more than 3 orders.” Which query shape is correct?',
      opts: ['SELECT customer, COUNT(*) FROM orders WHERE COUNT(*) > 3', 'SELECT customer FROM orders GROUP BY customer HAVING COUNT(*) > 3', 'SELECT DISTINCT customer FROM orders', 'SELECT customer FROM orders ORDER BY COUNT(*) DESC'],
      right: 1,
      why: 'Aggregates cannot be filtered in WHERE — GROUP BY first, then HAVING. DISTINCT does not count; ORDER BY does not filter.' },
    { domain: 'Security', topic: 'sec-least',
      q: 'A CI job must push images to ONE private registry. Least-privilege setup?',
      opts: ['Short-lived token scoped to push on that registry only', 'Long-lived admin key committed in the repo', 'Root cloud credentials on the runner', 'Disable registry auth so the job never fails'],
      right: 0,
      why: 'Scope plus short lifetime: the token can only push to that one registry and expires fast. Admin keys in repos and root creds on runners are classic breach material.' },
    { domain: 'Cloud', topic: 'cloud-iam',
      q: 'Shared responsibility on IaaS: who patches the guest operating system?',
      opts: ['The cloud provider, always', 'You, the customer', 'Nobody — the OS is managed', 'The CDN in front of it'],
      right: 1,
      why: 'The provider secures the cloud (hardware, hypervisor, network fabric); you secure what you put in it — including guest OS patching.' },
    { domain: 'Kubernetes', topic: 'k8s-pods',
      q: 'A Pod is CrashLoopBackOff. What are the first three checks?',
      opts: ['kubectl describe pod → logs → events / probes / image config', 'Delete the cluster and rebuild', 'Scale to 100 replicas immediately', 'Wait — it will fix itself'],
      right: 0,
      why: 'Describe + logs + events locate probe, config, or image faults fast. Deleting or scaling a broken workload multiplies the problem.' }
  ];

  var PATHS = {
    'devops-zero-to-hire': {
      name: 'DevOps Zero → Hire',
      pathUrl: '/topics/cloud-devops/',
      lessonUrl: '/topics/sequences/docker-containers/#modules',
      blurb: 'Linux + Git baseline first, then containers and CI, then a K8s-lite GitOps demo. Built for exactly where a foundations-first learner starts.'
    },
    'data-analyst-to-ml': {
      name: 'Data Analyst → ML',
      pathUrl: '/topics/data-eng/',
      lessonUrl: '/topics/sequences/sql-core/#module-1-ddl-and-dml-fundamentals',
      blurb: 'Analyst foundations → tools mastery → an ML literacy bridge. Your strongest signals are in data; this path turns them into portfolio proof.'
    },
    'secops-blue-team': {
      name: 'SecOps Blue Team',
      pathUrl: '/topics/cybersecurity/',
      lessonUrl: '/topics/sequences/security-plus-cysa/#module-1-security-module-1-threats-attacks-and-vulnerabilities',
      blurb: 'Your foundations are solid and security is the gap to close — detection, triage, and defense-in-depth with honest lab work.'
    },
    'kubernetes-sre': {
      name: 'Kubernetes SRE',
      pathUrl: '/topics/cloud-devops/',
      lessonUrl: '/topics/sequences/k8s-cka/#module-1',
      blurb: 'Containers and K8s are your strongest area — go deeper into policy, reliability, and the SRE interview surface.'
    },
    'devsecops-mastery': {
      name: 'DevSecOps Mastery',
      pathUrl: '/topics/cybersecurity/',
      lessonUrl: '/topics/sequences/devsecops-pipeline/#modules',
      blurb: 'Broad strength across the board — the 52-week deep path with weekly build artifacts and AZ/CKA/CKS-shaped readiness.'
    }
  };

  function recommend(answers) {
    var get = function (t) { for (var i = 0; i < answers.length; i++) if (answers[i].topic === t) return answers[i].correct; return false; };
    var total = 0, i;
    for (i = 0; i < answers.length; i++) if (answers[i].correct) total++;
    var weak = [], strong = [];
    for (i = 0; i < answers.length; i++) { (answers[i].correct ? strong : weak).push(answers[i].domain); }
    var foundWeak = (!get('linux-shell') ? 1 : 0) + (!get('linux-perms') ? 1 : 0) + (!get('git-basics') ? 1 : 0);
    var id, why;
    if (total <= 3 || foundWeak >= 2) {
      id = 'devops-zero-to-hire';
      why = 'Your foundations (Linux shell, permissions, Git) are the weakest link right now — and that is exactly where this path starts. Shoring those up first makes everything after it (containers, CI, K8s) land faster.';
    } else if (weak.length === 0) {
      id = 'devsecops-mastery';
      why = 'A clean sweep — no weak domains. You are ready for the deepest path: 52 weeks of secure GitOps systems with weekly build artifacts and AZ/CKA/CKS-shaped readiness.';
    } else if (!get('sec-least')) {
      id = 'secops-blue-team';
      why = 'Your platform foundations are solid; security thinking is the gap. This path closes it with detection, triage, and defense-in-depth labs.';
    } else if (get('sql-core') && get('py-scripts')) {
      id = 'data-analyst-to-ml';
      why = 'Your strongest signals are in Python and data. This path turns that into shipped analysis notebooks and analyst-shaped interview readiness.';
    } else if (get('ctr-images') && get('k8s-pods') && total >= 6) {
      id = 'kubernetes-sre';
      why = 'Containers and Kubernetes are your strongest domain. Go deeper: policy, reliability, and the SRE interview surface.';
    } else if (total >= 8) {
      id = 'devsecops-mastery';
      why = 'Broad strength across domains — you are ready for the deep 52-week path with weekly build artifacts.';
    } else {
      id = 'devops-zero-to-hire';
      why = 'A mixed spread with room to grow — start at the foundations-first path and let /prep/drills/ keep sequencing from your weakest domain.';
    }
    return { id: id, why: why, total: total, weak: weak, strong: strong };
  }

  function seedAdaptive(answers) {
    /* Reuse the il-adaptive.js topic-mastery model: write mastery estimates
       into il.adaptive.v1 so /prep/drills/ starts from the check result. */
    try {
      var raw = null;
      try { raw = localStorage.getItem('il.adaptive.v1'); } catch (e) {}
      var s = raw ? JSON.parse(raw) : null;
      if (!s || s.v !== 1) {
        s = { v: 1, placed: false, theta: 0, se: 1, n: 0, topics: {}, exposure: {}, recentIds: [], pathId: null, challengeCorrect: 0, history: [], updatedAt: Date.now() };
      }
      s.topics = s.topics || {};
      answers.forEach(function (a) {
        var t = s.topics[a.topic] || (s.topics[a.topic] = { mastery: 0.2, exposure: 0, streak: 0, lastSeen: 0, status: 'locked' });
        t.mastery = a.correct ? 0.8 : 0.3;
        t.exposure = (t.exposure || 0) + 1;
        t.streak = a.correct ? 1 : 0;
        t.lastSeen = Date.now();
        t.status = a.correct ? 'learning' : 'ready';
      });
      s.history = s.history || [];
      s.history.push({ at: Date.now(), kind: 'onboarding-check', n: answers.length });
      s.updatedAt = Date.now();
      try { localStorage.setItem('il.adaptive.v1', JSON.stringify(s)); } catch (e) {}
    } catch (e) {}
  }

  var quiz = document.getElementById('start-quiz');
  var qwrap = document.getElementById('start-questions');
  var result = document.getElementById('start-result');
  var count = document.getElementById('start-count');
  var scoreEl = document.getElementById('start-score');
  var bar = document.getElementById('start-bar');
  if (!quiz || !qwrap) return;
  quiz.hidden = false;

  var answers = [];
  var correct = 0;
  var leadDiagId = null, leadScore = null;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  QUESTIONS.forEach(function (Q, qi) {
    var art = document.createElement('article');
    art.className = 'il-q rounded-xl border border-paper/10 bg-panel p-5 sm:p-6';
    art.id = 'q-' + qi;
    var html = '<p class="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-cyan">' + esc(Q.domain) + ' · Question ' + (qi + 1) + '</p>' +
      '<h2 class="mt-2 font-display text-lg text-paper">' + esc(Q.q) + '</h2><div class="mt-4 grid gap-2">';
    Q.opts.forEach(function (o, oi) {
      html += '<button type="button" class="il-q__opt" data-q="' + qi + '" data-o="' + oi + '"><span class="il-q__key">' + 'ABCD'[oi] + '</span><span>' + esc(o) + '</span></button>';
    });
    html += '</div><div class="il-q__why" id="why-' + qi + '" role="status"></div>';
    art.innerHTML = html;
    qwrap.appendChild(art);
  });

  qwrap.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('.il-q__opt') : null;
    if (!btn || btn.disabled) return;
    var qi = +btn.getAttribute('data-q'), oi = +btn.getAttribute('data-o');
    var Q = QUESTIONS[qi];
    var art = document.getElementById('q-' + qi);
    var opts = art.querySelectorAll('.il-q__opt');
    for (var i = 0; i < opts.length; i++) opts[i].disabled = true;
    var ok = (oi === Q.right);
    btn.classList.add(ok ? 'is-right' : 'is-wrong');
    if (!ok) opts[Q.right].classList.add('is-right');
    var why = document.getElementById('why-' + qi);
    why.innerHTML = '<strong class="text-paper">' + (ok ? 'Correct.' : 'Not quite — the right answer is ' + 'ABCD'[Q.right] + '.') + '</strong> ' + esc(Q.why);
    why.classList.add('show');
    answers.push({ domain: Q.domain, topic: Q.topic, correct: ok });
    if (ok) correct++;
    var done = answers.length;
    count.textContent = 'Question ' + Math.min(done + 1, 10) + ' of 10';
    scoreEl.textContent = correct + ' correct';
    bar.style.width = (done / 10 * 100) + '%';
    if (done === QUESTIONS.length) {
      setTimeout(showResult, 600);
      var next = document.getElementById('start-result');
      if (next) setTimeout(function () { next.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 900);
    } else {
      var nxt = document.getElementById('q-' + done);
      if (nxt) setTimeout(function () { nxt.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 900);
    }
  });

  function showResult() {
    var r = recommend(answers);
    var p = PATHS[r.id];
    result.hidden = false;
    document.getElementById('start-summary').textContent =
      'You answered ' + r.total + ' of 10 correctly. ' +
      (r.weak.length ? 'Weakest: ' + r.weak.slice(0, 3).join(', ') + '. ' : 'No weak domains. ') +
      (r.strong.length ? 'Strongest: ' + r.strong.slice(0, 3).join(', ') + '.' : '');
    var dom = document.getElementById('start-domains');
    dom.innerHTML = '';
    answers.forEach(function (a) {
      var d = document.createElement('div');
      d.className = 'rounded-lg border px-3 py-2 text-xs ' + (a.correct ? 'border-emerald-400/40 text-emerald-300' : 'border-red-400/40 text-red-300');
      d.textContent = (a.correct ? '✓ ' : '✕ ') + a.domain;
      dom.appendChild(d);
    });
    document.getElementById('start-rec-name').textContent = p.name;
    document.getElementById('start-rec-why').textContent = r.why;
    document.getElementById('start-rec-path').href = p.pathUrl;
    var lesson = document.getElementById('start-rec-lesson');
    lesson.href = p.lessonUrl;
    lesson.textContent = 'Start first lesson →';
    /* Persist + seed adaptive engine (il-adaptive.js topic-mastery model). */
    leadDiagId = 'start-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    leadScore = r.total * 10;
    try {
      localStorage.setItem('il.onboarding.v1', JSON.stringify({ at: new Date().toISOString(), total: r.total, answers: answers, weak: r.weak, strong: r.strong, recommended: r.id, diagnosticId: leadDiagId, verdictScore: leadScore }));
    } catch (e) {}
    seedAdaptive(answers);
  }

  document.getElementById('start-retake').addEventListener('click', function () {
    answers = []; correct = 0;
    count.textContent = 'Question 1 of 10';
    scoreEl.textContent = '0 correct';
    bar.style.width = '0';
    result.hidden = true;
    var lfReset = document.getElementById('lead-form-start');
    var ldReset = document.getElementById('lead-done-start');
    if (lfReset) lfReset.hidden = false;
    if (ldReset) ldReset.hidden = true;
    var arts = qwrap.querySelectorAll('.il-q');
    for (var i = 0; i < arts.length; i++) {
      var opts = arts[i].querySelectorAll('.il-q__opt');
      for (var j = 0; j < opts.length; j++) { opts[j].disabled = false; opts[j].classList.remove('is-right', 'is-wrong'); }
      var w = arts[i].querySelector('.il-q__why');
      if (w) { w.classList.remove('show'); w.innerHTML = ''; }
    }
    quiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* CP-1 — verdict-screen email capture (POST /api/lead, source=diagnostic-complete).
     The verdict above is never held hostage: this form only emails the full gap map. */
  var leadForm = document.getElementById('lead-form-start');
  if (leadForm) {
    leadForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var emailEl = document.getElementById('lead-email-start');
      var consentEl = document.getElementById('lead-consent-start');
      var hpEl = document.getElementById('lead-hp-start');
      var msgEl = document.getElementById('lead-msg-start');
      var btn = document.getElementById('lead-btn-start');
      var doneEl = document.getElementById('lead-done-start');
      function fail(text) {
        msgEl.textContent = text;
        msgEl.hidden = false;
        btn.disabled = false;
      }
      msgEl.hidden = true;
      var email = (emailEl.value || '').trim();
      if (!email || email.indexOf('@') === -1) { fail('That email doesn\u2019t look right \u2014 check it and try again.'); return; }
      if (!consentEl.checked) { fail('Tick the box so we can email your gap map \u2014 the send only happens with your consent.'); return; }
      if (!leadDiagId) {
        try {
          var saved = JSON.parse(localStorage.getItem('il.onboarding.v1') || 'null');
          if (saved && saved.diagnosticId) { leadDiagId = saved.diagnosticId; leadScore = saved.verdictScore; }
        } catch (e) {}
      }
      if (!leadDiagId) { fail('Finish the check first \u2014 your gap map is built from your answers.'); return; }
      btn.disabled = true;
      var payload = {
        email: email,
        source: 'diagnostic-complete',
        consent: true,
        diagnostic_id: leadDiagId,
        honeypot: hpEl ? hpEl.value : '',
        referrer: location.href
      };
      if (typeof leadScore === 'number') payload.verdict_score = leadScore;
      /* Meta match identifiers (pixel-fix 2026-11-08): forward the
         _fbp/_fbc cookies so the server-side CAPI Lead can match this
         browser; absent cookies simply omit the fields. */
      try {
        var ck = document.cookie || '';
        var mFbp = ck.match(/(?:^|;\s*)_fbp=([^;]+)/);
        var mFbc = ck.match(/(?:^|;\s*)_fbc=([^;]+)/);
        if (mFbp) payload.fbp = decodeURIComponent(mFbp[1]);
        if (mFbc) payload.fbc = decodeURIComponent(mFbc[1]);
      } catch (e) {}
      var itStart = document.getElementById('lead-interest-start');
      payload.interest_tag = itStart && itStart.value ? itStart.value : 'other';
      /* Conversion plays (2026-11-08): goal_track branches the drip
         (course-seeker vs job-seeker). Sent only when chosen — the
         server enum-locks it and an absent value leaves the lead on
         the unbranched sequence. This form IS the estate's quiz
         capture front-end (source stays diagnostic-complete); the
         quiz's own tag is the diagnostic + this goal branch. */
      var goalStart = document.getElementById('lead-goal-start');
      if (goalStart && goalStart.value) payload.goal_track = goalStart.value;
      try {
        var qs = new URLSearchParams(location.search);
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) {
          var v = qs.get(k);
          if (v) payload[k] = v;
        });
      } catch (e) {}
      /* AFFILIATE PROGRAM (2026-11-08, spec §(b) item 3): the buyer
         usually lands on an earlier page carrying the affiliate UTM
         set and navigates here — the /start/ URL no longer carries
         it, and the lead would lose the affiliate ID. When the URL
         carried no UTM fields at all, fall back to il-analytics'
         stored first-touch il_utm. URL-carried UTMs always win, so
         capture stays last-touch on the server. */
      try {
        if (!payload.utm_source && !payload.utm_medium && !payload.utm_campaign && !payload.utm_content) {
          var storedUtm = JSON.parse(window.localStorage.getItem('il_utm') || 'null');
          if (storedUtm && typeof storedUtm === 'object') {
            ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) {
              if (storedUtm[k]) payload[k] = storedUtm[k];
            });
          }
        }
      } catch (e) {}
      fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (res.status === 201 || res.status === 200) {
          leadForm.hidden = true;
          if (doneEl) doneEl.hidden = false;
          /* S-4 (conversion sweep 2026-10-26): fire the signup conversion on a
             confirmed lead only — il-tags.js (now loaded on /start/) bridges
             this event to the Google Ads Waitlist Signup label
             PzWSCN2fy54dENSvmf1E + Meta Lead + UET signup.
             Pixel-fix 2026-11-08: pass the response's lead_event_id through
             so the browser Lead carries the same eventID as the server-side
             CAPI Lead and Meta deduplicates the pair into one Lead. */
          var fireSignup = function (leadEventId) {
            try {
              if (window.ILAnalytics) {
                var sp = { source: 'diagnostic-complete' };
                if (leadEventId) sp.event_id = leadEventId;
                window.ILAnalytics.track('waitlist_signup', sp);
              }
            } catch (e) {}
          };
          if (res.status === 201) {
            res.json().then(function (d) { fireSignup(d && d.lead_event_id ? String(d.lead_event_id) : null); }).catch(function () { fireSignup(null); });
          } else {
            fireSignup(null);
          }
          return;
        }
        if (res.status === 429) { fail('Too many sends right now \u2014 wait a minute and try again.'); return; }
        if (res.status === 400) { fail('That email doesn\u2019t look right \u2014 check it and try again.'); return; }
        fail('Something interrupted the send \u2014 try again in a moment.');
      }).catch(function () {
        fail('Something interrupted the send \u2014 check your connection and try again.');
      });
    });
  }
})();
