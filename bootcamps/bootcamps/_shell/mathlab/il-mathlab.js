/* Interstitium Labs — Math Lab engine (il-mathlab.js).
   Flagship Math Integration · 2026-11-15 · Wave 1.
   One runtime, many family specs. Design law (inherited from the
   simulator-engines ARCHITECTURE.md + the inline-study PIPELINE.md):
   - Pure-logic core: UMD (module.exports + browser global ILMathLab),
     zero dependencies, so node --test exercises the same code the
     browser runs.
   - Items are GENERATED from parameterized specs, never hard-coded:
     a generator draws values from a seeded RNG, computes the answer
     AND the worked-solution steps with the same functions that grade.
   - A wrong worked solution is a P0 defect: the unit tests recompute
     key formulas with independent implementations.
   - Visualizers are COMPUTED (SVG built from the student's actual
     numbers), never decorative stock art.
   - Honesty line: in-browser computation engine; numbers are real,
     the infrastructure is simulated. No tool is credited that did
     not make an asset.
   Mounts as a per-program "Math Lab" section: timed drills + learn
   mode + learn-by-model visualizer + simulated consoles where the
   family spec declares one. Branding furniture ships in the mount. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ILMathLab = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  /* ---------- deterministic RNG (mulberry32) ---------- */
  function RNG(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function ri(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function round(x, n) { var p = Math.pow(10, n || 0); return Math.round(x * p) / p; }
  function fmt(x) {
    if (typeof x !== 'number') return String(x);
    if (Math.abs(x) >= 1e15) return x.toExponential(3);
    return (Math.round(x * 100) / 100).toLocaleString('en-US');
  }

  /* ---------- shared math primitives (the grading truth) ---------- */
  var M = {
    hostsForPrefix: function (p) { return Math.pow(2, 32 - p) - 2; },
    maskForPrefix: function (p) {
      var out = [];
      for (var i = 0; i < 4; i++) {
        var bits = Math.max(0, Math.min(8, p - i * 8));
        out.push(bits === 0 ? 0 : 256 - Math.pow(2, 8 - bits));
      }
      return out.join('.');
    },
    ipToInt: function (ip) {
      return ip.split('.').reduce(function (a, o) { return a * 256 + (+o); }, 0) >>> 0;
    },
    intToIp: function (n) {
      return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    },
    networkOf: function (ip, p) {
      var n = M.ipToInt(ip), size = Math.pow(2, 32 - p);
      return M.intToIp(Math.floor(n / size) * size);
    },
    broadcastOf: function (ip, p) {
      var n = M.ipToInt(ip), size = Math.pow(2, 32 - p);
      return M.intToIp(Math.floor(n / size) * size + size - 1);
    },
    raidUsable: function (level, disks, sizeGB) {
      if (level === 0) return disks * sizeGB;
      if (level === 1) return sizeGB;
      if (level === 5) return (disks - 1) * sizeGB;
      if (level === 6) return (disks - 2) * sizeGB;
      if (level === 10) return (disks / 2) * sizeGB;
      return NaN;
    },
    sle: function (asset, ef) { return asset * ef / 100; },
    ale: function (asset, ef, aro) { return M.sle(asset, ef) * aro; },
    availabilityLossMinYr: function (pct) { return (100 - pct) / 100 * 525600; },
    keyspaceYears: function (bits, guessesPerSec) {
      return Math.pow(2, bits) / guessesPerSec / 31557600;
    },
    mean: function (xs) { return xs.reduce(function (a, b) { return a + b; }, 0) / xs.length; },
    median: function (xs) {
      var s = xs.slice().sort(function (a, b) { return a - b; }), m = s.length >> 1;
      return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
    },
    stddev: function (xs) {
      var mu = M.mean(xs);
      return Math.sqrt(M.mean(xs.map(function (x) { return (x - mu) * (x - mu); })));
    },
    f1: function (tp, fp, fn) {
      var p = tp / (tp + fp), r = tp / (tp + fn);
      return { precision: p, recall: r, f1: 2 * p * r / (p + r) };
    },
    monthlyCost: function (ratePerHour, hours, units) { return ratePerHour * hours * (units || 1); }
  };

  /* ---------- item generators ----------
     Each returns {id, family, topic, prompt, answer, unit, tolerance,
     steps:[..worked method..], check(given)->bool}. The SAME M.*
     functions compute answer and grade — by construction; the unit
     tests re-derive several with independent code (P0 guard). */
  function item(o) {
    o.tolerance = o.tolerance != null ? o.tolerance : 0;
    o.check = function (given) {
      var g = parseFloat(String(given).replace(/[$,%\s]/g, ''));
      if (isNaN(g)) return false;
      return Math.abs(g - o.answer) <= Math.max(o.tolerance, Math.abs(o.answer) * 0.001);
    };
    return o;
  }

  var GEN = {
    /* ===== networking family ===== */
    'net-hosts': function (rng) {
      var p = pick(rng, [22, 23, 24, 25, 26, 27, 28, 29, 30]);
      var a = M.hostsForPrefix(p);
      return item({ id: 'net-hosts', family: 'networking', topic: 'Subnet host count',
        prompt: 'How many usable host addresses does a /' + p + ' subnet provide?',
        answer: a, unit: 'hosts',
        steps: ['Bits left for hosts: 32 − ' + p + ' = ' + (32 - p) + '.',
                'Total addresses: 2^' + (32 - p) + ' = ' + Math.pow(2, 32 - p) + '.',
                'Subtract network + broadcast: ' + Math.pow(2, 32 - p) + ' − 2 = ' + a + ' usable hosts.'] });
    },
    'net-network-addr': function (rng) {
      var p = pick(rng, [24, 25, 26, 27, 28]);
      var base = ri(rng, 1, 223) + '.' + ri(rng, 0, 255) + '.' + ri(rng, 0, 255) + '.' + ri(rng, 1, 254);
      var net = M.networkOf(base, p), bcast = M.broadcastOf(base, p);
      return item({ id: 'net-network-addr', family: 'networking', topic: 'Network & broadcast',
        prompt: 'For host ' + base + '/' + p + ' (mask ' + M.maskForPrefix(p) + '), what is the broadcast address?',
        answer: M.ipToInt(bcast), unit: '', tolerance: 0,
        steps: ['Block size in the interesting octet: ' + Math.pow(2, 32 - p) + ' addresses.',
                'Network address: ' + net + '.',
                'Broadcast = network + block − 1 = ' + bcast + '.'],
        displayAnswer: bcast,
        checkOverride: function (given) { return String(given).trim() === bcast; } });
    },
    'net-binary': function (rng) {
      var n = ri(rng, 9, 254);
      var bin = n.toString(2);
      return item({ id: 'net-binary', family: 'networking', topic: 'Binary conversion',
        prompt: 'Convert decimal ' + n + ' to binary.',
        answer: n, unit: '', displayAnswer: bin,
        steps: ['Subtract the largest power of two ≤ ' + n + ', mark that bit 1, repeat on the remainder.',
                n + ' in binary is ' + bin + ' (verify: sum the place values of the 1 bits).'],
        checkOverride: function (given) {
          return String(given).replace(/\s/g, '') === bin || parseInt(String(given).replace(/\s/g, ''), 2) === n && String(given).indexOf(' ') < 0 && /^[01]+$/.test(String(given).replace(/\s/g, ''));
        } });
    },
    'net-transfer-time': function (rng) {
      var sizeMB = pick(rng, [100, 250, 500, 750, 1000, 2500]);
      var mbps = pick(rng, [10, 25, 50, 100, 250, 1000]);
      var secs = sizeMB * 8 / mbps;
      return item({ id: 'net-transfer-time', family: 'networking', topic: 'Transfer time',
        prompt: 'How many seconds does it take to transfer a ' + sizeMB + ' MB file over a ' + mbps + ' Mbps link at full rate?',
        answer: round(secs, 2), unit: 'seconds', tolerance: 0.05,
        steps: ['Convert file size to megabits: ' + sizeMB + ' MB × 8 = ' + (sizeMB * 8) + ' Mb.',
                'Time = bits ÷ rate = ' + (sizeMB * 8) + ' ÷ ' + mbps + ' = ' + round(secs, 2) + ' s.'] });
    },
    'net-vlsm': function (rng) {
      var needs = [ri(rng, 40, 60), ri(rng, 20, 28), ri(rng, 10, 13)];
      var blocks = needs.map(function (n) {
        var bits = 0; while (Math.pow(2, bits) - 2 < n) bits++;
        return { need: n, size: Math.pow(2, bits), prefix: 32 - bits };
      });
      var total = blocks.reduce(function (a, b) { return a + b.size; }, 0);
      return item({ id: 'net-vlsm', family: 'networking', topic: 'VLSM sizing',
        prompt: 'A /24 must serve subnets needing ' + needs.join(', ') + ' hosts (largest first). What total number of addresses do the three VLSM blocks consume?',
        answer: total, unit: 'addresses',
        steps: blocks.map(function (b) {
          return b.need + ' hosts → block of ' + b.size + ' (/' + b.prefix + ', ' + (b.size - 2) + ' usable).';
        }).concat(['Total consumed: ' + blocks.map(function (b) { return b.size; }).join(' + ') + ' = ' + total + ' of the /24\'s 256.']) });
    },
    /* ===== security family ===== */
    'sec-ale': function (rng) {
      var asset = pick(rng, [10000, 25000, 40000, 50000, 80000, 100000, 250000]);
      var ef = pick(rng, [10, 20, 25, 40, 50, 60]);
      var aro = pick(rng, [0.5, 1, 2, 3, 4]);
      var a = M.ale(asset, ef, aro);
      return item({ id: 'sec-ale', family: 'security', topic: 'ALE / SLE / ARO',
        prompt: 'An asset is worth $' + fmt(asset) + '. A threat exposes ' + ef + '% of its value (EF) and occurs ' + aro + '× per year (ARO). What is the ALE?',
        answer: a, unit: '$',
        steps: ['SLE = asset × EF = $' + fmt(asset) + ' × ' + ef + '% = $' + fmt(M.sle(asset, ef)) + '.',
                'ALE = SLE × ARO = $' + fmt(M.sle(asset, ef)) + ' × ' + aro + ' = $' + fmt(a) + ' per year.'] });
    },
    'sec-keyspace': function (rng) {
      var bits = pick(rng, [40, 56, 64, 80]);
      var gps = pick(rng, [1e9, 1e10, 1e12]);
      var yrs = M.keyspaceYears(bits, gps);
      return item({ id: 'sec-keyspace', family: 'security', topic: 'Key space & brute force',
        prompt: 'An attacker tries ' + fmt(gps) + ' keys/second against a ' + bits + '-bit key. How many years to exhaust the full key space? (Give the order-of-magnitude value the engine computes, ±5%.)',
        answer: round(yrs, 2), unit: 'years', tolerance: Math.max(0.05, yrs * 0.05),
        steps: ['Key space = 2^' + bits + ' ≈ ' + Math.pow(2, bits).toExponential(2) + ' keys.',
                'Seconds = 2^' + bits + ' ÷ ' + fmt(gps) + ' ≈ ' + (Math.pow(2, bits) / gps).toExponential(2) + ' s.',
                'Years = seconds ÷ 31,557,600 ≈ ' + fmt(round(yrs, 2)) + '. Half the space on average — full space is the worst case asked here.'] });
    },
    'sec-availability': function (rng) {
      var pct = pick(rng, [99, 99.5, 99.9, 99.95, 99.99]);
      var mins = M.availabilityLossMinYr(pct);
      return item({ id: 'sec-availability', family: 'security', topic: 'Availability math',
        prompt: 'A service promises ' + pct + '% availability. How many minutes of downtime per year does that allow?',
        answer: round(mins, 1), unit: 'minutes/year', tolerance: 0.6,
        steps: ['Allowed downtime fraction: 100 − ' + pct + ' = ' + round(100 - pct, 2) + '%.',
                'Minutes in a year: 365.25 × 24 × 60 = 525,600.',
                'Downtime budget: ' + round(100 - pct, 2) + '% × 525,600 = ' + fmt(round(mins, 1)) + ' minutes.'] });
    },
    'sec-entropy': function (rng) {
      var len = pick(rng, [8, 10, 12, 14, 16]);
      var alphabet = pick(rng, [26, 52, 62, 94]);
      var bits = Math.round(len * Math.log2(alphabet));
      return item({ id: 'sec-entropy', family: 'security', topic: 'Password entropy',
        prompt: 'A password is ' + len + ' characters drawn from a ' + alphabet + '-symbol alphabet. About how many bits of entropy does it have (nearest whole bit)?',
        answer: bits, unit: 'bits', tolerance: 1,
        steps: ['Bits per symbol = log2(' + alphabet + ') ≈ ' + round(Math.log2(alphabet), 2) + '.',
                'Entropy = ' + len + ' × ' + round(Math.log2(alphabet), 2) + ' ≈ ' + bits + ' bits.'] });
    },
    /* ===== systems (A+) family ===== */
    'sys-raid': function (rng) {
      var level = pick(rng, [0, 1, 5, 6, 10]);
      var disks = level === 1 ? 2 : level === 10 ? pick(rng, [4, 6, 8]) : ri(rng, 3, 8);
      var size = pick(rng, [500, 1000, 2000, 4000]);
      var a = M.raidUsable(level, disks, size);
      return item({ id: 'sys-raid', family: 'systems', topic: 'RAID usable capacity',
        prompt: 'A RAID ' + level + ' array has ' + disks + ' disks of ' + size + ' GB each. How many GB are usable?',
        answer: a, unit: 'GB',
        steps: ['RAID ' + level + ' rule: ' + ({ 0: 'all disks striped, no redundancy → n × size', 1: 'mirrored pair → 1 × size', 5: 'one disk of parity → (n − 1) × size', 6: 'two disks of parity → (n − 2) × size', 10: 'mirrored pairs striped → (n ÷ 2) × size' })[level] + '.',
                'Usable = ' + fmt(a) + ' GB of ' + fmt(disks * size) + ' GB raw.'] });
    },
    'sys-addressing': function (rng) {
      var bits = pick(rng, [8, 12, 16, 20, 24, 32]);
      var a = Math.pow(2, bits);
      return item({ id: 'sys-addressing', family: 'systems', topic: 'Memory addressing',
        prompt: 'A bus has ' + bits + ' address lines. How many distinct locations can it address?',
        answer: a, unit: 'locations',
        steps: ['Each line doubles the space: 2^' + bits + ' = ' + fmt(a) + ' locations.'] });
    },
    'sys-units': function (rng) {
      var gib = pick(rng, [1, 2, 4, 8, 16, 500, 1000]);
      var gb = round(gib * Math.pow(1024, 3) / 1e9, 2);
      return item({ id: 'sys-units', family: 'systems', topic: 'GB vs GiB',
        prompt: 'An OS reports a drive as ' + gib + ' GiB. How many GB is that in decimal (drive-maker) units?',
        answer: gb, unit: 'GB', tolerance: 0.05,
        steps: ['1 GiB = 2^30 bytes = 1,073,741,824 bytes; 1 GB = 10^9 bytes.',
                gib + ' GiB = ' + gib + ' × 2^30 ÷ 10^9 = ' + gb + ' GB. That gap is why a "1 TB" drive shows ≈931 GiB.'] });
    },
    'sys-psu': function (rng) {
      var parts = [ri(rng, 65, 125), ri(rng, 75, 220), ri(rng, 10, 40), ri(rng, 15, 35)];
      var draw = parts.reduce(function (a, b) { return a + b; }, 0);
      var rec = Math.ceil(draw * 1.4 / 50) * 50;
      return item({ id: 'sys-psu', family: 'systems', topic: 'PSU headroom',
        prompt: 'Components draw ' + parts.join(' + ') + ' W. With the standard 40% headroom rule, what is the smallest 50 W-step PSU to buy?',
        answer: rec, unit: 'W',
        steps: ['Total draw: ' + parts.join(' + ') + ' = ' + draw + ' W.',
                'With 40% headroom: ' + draw + ' × 1.4 = ' + round(draw * 1.4, 1) + ' W → round up to the next 50 W step: ' + rec + ' W.'] });
    },
    /* ===== cloud-cost family ===== */
    'cloud-instance': function (rng) {
      var rate = pick(rng, [0.05, 0.096, 0.192, 0.25, 0.384, 0.5]);
      var n = ri(rng, 2, 20);
      var a = M.monthlyCost(rate, 730, n);
      return item({ id: 'cloud-instance', family: 'cloud', topic: 'Instance monthly cost',
        prompt: n + ' instances at $' + rate + '/hour run all month (730 h). What is the monthly compute cost?',
        answer: round(a, 2), unit: '$', tolerance: 0.05,
        steps: ['Per instance: $' + rate + ' × 730 = $' + fmt(round(rate * 730, 2)) + '.',
                'Fleet: × ' + n + ' = $' + fmt(round(a, 2)) + '/month — before storage, egress, or support.'] });
    },
    'cloud-egress': function (rng) {
      var tb = pick(rng, [1, 2, 5, 10, 20]);
      var rate = pick(rng, [0.05, 0.08, 0.09, 0.12]);
      var a = round(tb * 1000 * rate, 2);
      return item({ id: 'cloud-egress', family: 'cloud', topic: 'Egress cost',
        prompt: 'A workload sends ' + tb + ' TB/month out to the internet at $' + rate + '/GB (1 TB = 1000 GB here). Monthly egress cost?',
        answer: a, unit: '$', tolerance: 0.05,
        steps: ['Volume: ' + tb + ' TB = ' + fmt(tb * 1000) + ' GB.',
                'Cost: ' + fmt(tb * 1000) + ' × $' + rate + ' = $' + fmt(a) + '. Egress is the classic surprise line item.'] });
    },
    'cloud-storage-tier': function (rng) {
      var tb = pick(rng, [5, 10, 25, 50]);
      var hot = pick(rng, [0.023, 0.021, 0.025]);
      var cold = pick(rng, [0.004, 0.0025, 0.001]);
      var save = round(tb * 1000 * (hot - cold), 2);
      return item({ id: 'cloud-storage-tier', family: 'cloud', topic: 'Storage tier savings',
        prompt: tb + ' TB sits in hot storage at $' + hot + '/GB-month but is rarely read. Archive tier is $' + cold + '/GB-month. Monthly saving from moving it?',
        answer: save, unit: '$', tolerance: 0.05,
        steps: ['Hot: ' + fmt(tb * 1000) + ' × $' + hot + ' = $' + fmt(round(tb * 1000 * hot, 2)) + '.',
                'Archive: ' + fmt(tb * 1000) + ' × $' + cold + ' = $' + fmt(round(tb * 1000 * cold, 2)) + '.',
                'Saving: $' + fmt(save) + '/month — weighed against retrieval fees and latency, which is the real FinOps question.'] });
    },
    'cloud-breakeven': function (rng) {
      var upfront = pick(rng, [500, 1000, 2500, 5000]);
      var monthlySave = pick(rng, [50, 80, 100, 125, 200]);
      var months = round(upfront / monthlySave, 1);
      return item({ id: 'cloud-breakeven', family: 'cloud', topic: 'Reserved-capacity break-even',
        prompt: 'A reserved plan costs $' + fmt(upfront) + ' upfront and saves $' + monthlySave + '/month vs on-demand. After how many months does it break even?',
        answer: months, unit: 'months', tolerance: 0.15,
        steps: ['Break-even = upfront ÷ monthly saving = ' + fmt(upfront) + ' ÷ ' + monthlySave + ' = ' + months + ' months.',
                'On a 12-month term that leaves ' + round(12 - months, 1) + ' months of pure saving — if the workload actually runs that long.'] });
    },
    /* ===== data / ML family ===== */
    'data-stats': function (rng) {
      var xs = []; var n = ri(rng, 5, 7);
      for (var i = 0; i < n; i++) xs.push(ri(rng, 2, 40));
      var kind = pick(rng, ['mean', 'median', 'stddev']);
      var a = kind === 'mean' ? round(M.mean(xs), 2) : kind === 'median' ? M.median(xs) : round(M.stddev(xs), 2);
      return item({ id: 'data-stats', family: 'data', topic: 'Descriptive statistics',
        prompt: 'For the dataset [' + xs.join(', ') + '], compute the ' + (kind === 'stddev' ? 'population standard deviation' : kind) + '.',
        answer: a, unit: '', tolerance: 0.05,
        steps: kind === 'mean'
          ? ['Sum: ' + xs.join(' + ') + ' = ' + xs.reduce(function (x, y) { return x + y; }, 0) + '.',
             'Mean = sum ÷ count = ' + xs.reduce(function (x, y) { return x + y; }, 0) + ' ÷ ' + n + ' = ' + a + '.']
          : kind === 'median'
          ? ['Sort: [' + xs.slice().sort(function (x, y) { return x - y; }).join(', ') + '].',
             'Middle value (position ' + (Math.floor(n / 2) + 1) + ' of ' + n + ') = ' + a + '.']
          : ['Mean μ = ' + round(M.mean(xs), 2) + '. Square each deviation, average them (population variance), then take the square root.',
             'σ = ' + a + '.'] });
    },
    'data-f1': function (rng) {
      var tp = ri(rng, 40, 95), fp = ri(rng, 3, 30), fn = ri(rng, 3, 30);
      var r = M.f1(tp, fp, fn);
      return item({ id: 'data-f1', family: 'data', topic: 'Precision / recall / F1',
        prompt: 'A classifier scores TP=' + tp + ', FP=' + fp + ', FN=' + fn + '. What is its F1 score (0–1, ±0.01)?',
        answer: round(r.f1, 3), unit: '', tolerance: 0.01,
        steps: ['Precision = TP ÷ (TP + FP) = ' + tp + ' ÷ ' + (tp + fp) + ' = ' + round(r.precision, 3) + '.',
                'Recall = TP ÷ (TP + FN) = ' + tp + ' ÷ ' + (tp + fn) + ' = ' + round(r.recall, 3) + '.',
                'F1 = 2PR ÷ (P + R) = ' + round(r.f1, 3) + ' — the harmonic mean, which punishes a lopsided classifier.'] });
    },
    'data-bayes': function (rng) {
      var prev = pick(rng, [1, 2, 5]);
      var sens = pick(rng, [90, 95, 99]);
      var fpr = pick(rng, [1, 2, 5]);
      var post = (prev / 100 * sens / 100) / (prev / 100 * sens / 100 + (100 - prev) / 100 * fpr / 100) * 100;
      return item({ id: 'data-bayes', family: 'data', topic: 'Bayes / base rates',
        prompt: 'A detector flags a condition present in ' + prev + '% of cases. It catches ' + sens + '% of true cases but false-alarms on ' + fpr + '% of healthy ones. Given an alarm, what % chance is it real (±1)?',
        answer: round(post, 1), unit: '%', tolerance: 1,
        steps: ['True alarms per 10,000: ' + prev + '% × 10,000 × ' + sens + '% = ' + round(prev * 100 * sens / 100, 0) + '.',
                'False alarms per 10,000: ' + (100 - prev) + '% × 10,000 × ' + fpr + '% = ' + round((100 - prev) * 100 * fpr / 100, 0) + '.',
                'P(real | alarm) = true ÷ (true + false) = ' + round(post, 1) + '% — base rates dominate, which is why alert fatigue is a math problem.'] });
    },
    'data-sql-agg': function (rng) {
      var rows = []; var groups = ['A', 'B', 'C'];
      var sums = { A: 0, B: 0, C: 0 }, counts = { A: 0, B: 0, C: 0 };
      for (var i = 0; i < 9; i++) {
        var g = groups[i % 3], v = ri(rng, 5, 60);
        rows.push({ g: g, v: v }); sums[g] += v; counts[g]++;
      }
      var top = groups.reduce(function (a, b) { return sums[a] > sums[b] ? a : b; });
      return item({ id: 'data-sql-agg', family: 'data', topic: 'SQL aggregation',
        prompt: 'Table rows (grp, val): ' + rows.map(function (r) { return r.g + ':' + r.v; }).join('  ') + '. SELECT grp, SUM(val) FROM t GROUP BY grp — which group has the largest sum, and what is it?',
        answer: sums[top], unit: '', tolerance: 0,
        steps: groups.map(function (g) { return 'Group ' + g + ': ' + counts[g] + ' rows, SUM = ' + sums[g] + '.'; })
          .concat(['Largest: group ' + top + ' with ' + sums[top] + '.']),
        displayAnswer: top + ' = ' + sums[top] });
    }
  };

  /* ---------- computed visualizers (SVG from real numbers) ---------- */
  function subnetBlocksSVG(ip, prefix) {
    var net = M.networkOf(ip, prefix), size = Math.pow(2, 32 - prefix);
    var base = M.ipToInt(net);
    var marks = [0, 1, size - 2, size - 1];
    var labels = ['network ' + net, 'first host ' + M.intToIp(base + 1),
      'last host ' + M.intToIp(base + size - 2), 'broadcast ' + M.broadcastOf(ip, prefix)];
    var cells = '';
    for (var i = 0; i < 32; i++) {
      var isEdge = i === 0 || i === 31, isHost = i > 28;
      cells += '<rect x="' + (i * 14) + '" y="8" width="12" height="26" rx="2" fill="' +
        (isEdge ? '#D4AF37' : isHost ? '#2EBFAE' : '#38425C') + '"/>';
    }
    return '<svg viewBox="0 0 452 74" role="img" aria-label="Subnet block diagram" style="max-width:100%">' + cells +
      '<text x="0" y="56" fill="#9EA8BD" font-size="10">' + labels[0] + ' · ' + labels[3] + '</text>' +
      '<text x="0" y="70" fill="#9EA8BD" font-size="10">' + labels[1] + ' · ' + labels[2] + ' · ' + size + ' addresses, ' + (size - 2) + ' usable</text></svg>';
  }
  function raidSVG(level, disks, size) {
    var usable = M.raidUsable(level, disks, size), raw = disks * size;
    var pct = Math.round(usable / raw * 100);
    return '<svg viewBox="0 0 452 64" role="img" aria-label="RAID capacity" style="max-width:100%">' +
      '<rect x="0" y="6" width="448" height="20" rx="3" fill="#38425C"/>' +
      '<rect x="0" y="6" width="' + Math.round(448 * usable / raw) + '" height="20" rx="3" fill="#2EBFAE"/>' +
      '<text x="0" y="44" fill="#9EA8BD" font-size="10">RAID ' + level + ': ' + fmt(usable) + ' GB usable of ' + fmt(raw) + ' GB raw (' + pct + '%) — the teal is what the OS sees; the rest is redundancy.</text></svg>';
  }
  function keyspaceSVG(bits) {
    var rows = [56, 80, 128, 256].map(function (b) {
      var w = Math.max(4, Math.round(420 * b / 256));
      return '<rect x="60" y="' + (8 + (b === 56 ? 0 : b === 80 ? 16 : b === 128 ? 32 : 48)) + '" width="' + w + '" height="11" fill="' + (b === bits ? '#D4AF37' : '#38425C') + '"/>' +
        '<text x="0" y="' + (17 + (b === 56 ? 0 : b === 80 ? 16 : b === 128 ? 32 : 48)) + '" fill="#9EA8BD" font-size="10">' + b + '-bit</text>';
    }).join('');
    return '<svg viewBox="0 0 500 84" role="img" aria-label="Key space growth" style="max-width:100%">' + rows +
      '<text x="60" y="81" fill="#9EA8BD" font-size="10">Each extra bit doubles the space — width here is linear in bits, the space itself is 2^bits.</text></svg>';
  }

  /* ---------- session engine ---------- */
  function makeSession(spec, seed) {
    var rng = RNG(seed || (Date.now() % 2147483647));
    var gens = spec.generators.map(function (id) {
      if (!GEN[id]) throw new Error('unknown generator: ' + id);
      return GEN[id];
    });
    var asked = 0, correct = 0, current = null;
    return {
      spec: spec,
      next: function () {
        current = gens[Math.floor(rng() * gens.length)](rng);
        asked++;
        return current;
      },
      grade: function (given) {
        if (!current) return null;
        var ok = current.checkOverride ? current.checkOverride(given) : current.check(given);
        if (ok) correct++;
        return { ok: ok, answer: current.displayAnswer != null ? current.displayAnswer : fmt(current.answer) + (current.unit ? ' ' + current.unit : ''), steps: current.steps, topic: current.topic };
      },
      score: function () { return { asked: asked, correct: correct }; }
    };
  }

  /* ---------- browser mount (thin DOM layer) ---------- */
  function mount(el, spec, opts) {
    if (typeof document === 'undefined') return null;
    opts = opts || {};
    var session = makeSession(spec, opts.seed);
    var mode = 'learn', timer = null, deadline = 0, current = null;
    el.innerHTML =
      '<div class="ilm-lab" style="border:1px solid #38425C;border-radius:12px;padding:18px;background:#0A0F1D;color:#F2EDE1;font-family:inherit">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
      '<strong style="color:#D4AF37">⬡ Interstitium Labs · Math Lab — ' + spec.title + '</strong>' +
      '<span style="font-size:12px;color:#9EA8BD">spec v' + spec.version + ' · blueprint ' + spec.blueprint + '</span></div>' +
      '<p style="color:#9EA8BD;font-size:13px">' + spec.intro + '</p>' +
      '<div style="display:flex;gap:8px;margin:10px 0"><button data-m="learn">Learn mode</button><button data-m="timed">Timed drill (60s)</button><span data-role="clock" style="margin-left:auto;color:#2EBFAE"></span></div>' +
      '<div data-role="viz"></div><div data-role="q" style="font-size:16px;margin:12px 0"></div>' +
      '<div style="display:flex;gap:8px"><input data-role="in" type="text" placeholder="Your answer" style="flex:1;padding:10px;background:#121A2E;border:1px solid #38425C;border-radius:8px;color:#F2EDE1">' +
      '<button data-role="go">Check</button><button data-role="next">Next</button></div>' +
      '<div data-role="fb" style="margin-top:12px;font-size:14px;line-height:1.55"></div>' +
      '<div data-role="score" style="margin-top:10px;color:#9EA8BD;font-size:13px"></div>' +
      '<p style="color:#9EA8BD;font-size:12px;margin-top:12px">In-browser computation engine — every number above is computed live from generated values; the infrastructure is simulated, the math is real.</p></div>';
    var q = el.querySelector('[data-role=q]'), input = el.querySelector('[data-role=in]'),
        fb = el.querySelector('[data-role=fb]'), viz = el.querySelector('[data-role=viz]'),
        score = el.querySelector('[data-role=score]'), clock = el.querySelector('[data-role=clock]');
    function showViz() {
      if (spec.visualizer === 'subnet') viz.innerHTML = subnetBlocksSVG('192.168.10.37', 26);
      else if (spec.visualizer === 'raid') viz.innerHTML = raidSVG(5, 4, 2000);
      else if (spec.visualizer === 'keyspace') viz.innerHTML = keyspaceSVG(56);
      else viz.innerHTML = '';
    }
    function next() {
      current = session.next();
      q.textContent = current.prompt;
      input.value = ''; fb.innerHTML = '';
      if (mode === 'timed') { deadline = Date.now() + 60000; }
    }
    el.querySelector('[data-role=go]').addEventListener('click', function () {
      if (!current) return;
      var r = session.grade(input.value);
      fb.innerHTML = (r.ok ? '<span style="color:#3fb950">Correct.</span>' : '<span style="color:#f85149">Not quite — answer: ' + r.answer + '</span>') +
        '<ol style="margin:8px 0 0;padding-left:18px">' + r.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
      var s = session.score();
      score.textContent = 'Session: ' + s.correct + ' / ' + s.asked + ' correct · topic: ' + r.topic;
    });
    el.querySelector('[data-role=next]').addEventListener('click', next);
    el.querySelectorAll('[data-m]').forEach(function (b) {
      b.addEventListener('click', function () { mode = b.getAttribute('data-m'); next(); });
    });
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      if (mode === 'timed' && deadline) {
        var left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
        clock.textContent = left + 's';
        if (left === 0) { deadline = 0; var s = session.score(); fb.innerHTML = '<span style="color:#D4AF37">Time. Final: ' + s.correct + ' / ' + s.asked + '.</span>'; }
      } else clock.textContent = '';
    }, 250);
    showViz(); next();
    return session;
  }

  return { RNG: RNG, M: M, GEN: GEN, makeSession: makeSession, mount: mount,
           viz: { subnet: subnetBlocksSVG, raid: raidSVG, keyspace: keyspaceSVG }, fmt: fmt };
});
