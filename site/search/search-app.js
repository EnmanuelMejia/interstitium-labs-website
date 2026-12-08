// __PURE_LOGIC__ (above this marker: no DOM, safe to eval in node for tests)

/** Tokenize a string into lowercase word tokens. */
function ilTokens(s) {
  return (s || "").toLowerCase().match(/[a-z0-9][a-z0-9+\-#.]*/g) || [];
}

/**
 * Ranked site search over the build-time index.
 * WS-C FIX (2026-10-28): the live index schema is
 *   [{u:url, t:title, d:description, k:keywords, type, theme, tn:theme-name}]
 * (verified live: GET /assets/search-index.json -> 200, 785 items, keys
 * t/u/d/k/type/theme/tn on every item). The previous code read the retired
 * fields p.h / p.s, which are undefined on every live item: description and
 * keyword text was never searched (e.g. "bootcamp" matched 2 title hits
 * instead of the 688 items carrying it in k) and every rendered snippet was
 * empty. Legacy p.h / p.s are still honoured if a future index restores them.
 * AND semantics across tokens; title hits outrank keywords, keywords outrank body.
 * Returns [{u, t, s, score}] sorted by score desc.
 */
function ilSearch(index, query) {
  var qt = ilTokens(query);
  if (!qt.length) return [];
  var out = [];
  for (var i = 0; i < index.length; i++) {
    var p = index[i];
    var snippet = p.s || p.d || "";
    var headingText = (p.h ? p.h.join(" ") : "") + " " + (p.k || "") + " " + (p.tn || "");
    var t = ilTokens(p.t).join(" ");
    var h = ilTokens(headingText).join(" ");
    var s = ilTokens(snippet).join(" ");
    var score = 0, ok = true;
    for (var j = 0; j < qt.length; j++) {
      var q = qt[j];
      var inT = t.indexOf(q) !== -1;
      var inH = h.indexOf(q) !== -1;
      var inS = s.indexOf(q) !== -1;
      if (!inT && !inH && !inS) { ok = false; break; }
      score += (inT ? 5 : 0) + (inH ? 2 : 0) + (inS ? 1 : 0);
    }
    if (ok) out.push({ u: p.u, t: p.t, s: snippet, score: score });
  }
  out.sort(function (a, b) { return b.score - a.score || (a.u < b.u ? -1 : 1); });
  /* ASF-14 item 5 FIX (2026-12-01): return ALL matches — pagination is a
     DOM-layer concern (PAGE_SIZE + the Load more control below). The old
     hard slice(0, 25) made every result past the first 25 unreachable. */
  return out;
}

// __DOM__ (below this marker: browser wiring only)

(function () {
  var input = document.getElementById("q");
  var results = document.getElementById("results");
  var count = document.getElementById("count");
  var skeleton = document.getElementById("search-skeleton");
  function hideSkeleton() { if (skeleton) skeleton.hidden = true; if (results) results.removeAttribute("aria-busy"); }
  var moreBtn = document.getElementById("load-more");
  var index = null;
  var PAGE_SIZE = 25;
  var currentHits = [];
  var shown = 0;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function cardsHtml(hits) {
    var html = "";
    for (var i = 0; i < hits.length; i++) {
      var h = hits[i];
      html += '<article class="il-search__hit"><a class="il-search__title" href="' +
        esc(h.u) + '">' + esc(h.t || h.u) + '</a>' +
        '<div class="il-search__url">' + esc(h.u) + '</div>' +
        '<p class="il-search__snippet">' + esc(h.s) + '</p></article>';
    }
    return html;
  }

  function updateMore() {
    if (!moreBtn) return;
    var remaining = currentHits.length - shown;
    if (remaining > 0) {
      moreBtn.hidden = false;
      moreBtn.textContent = "Load more (" + remaining + " more)";
    } else {
      moreBtn.hidden = true;
    }
  }

  function renderCards(hits) {
    currentHits = hits;
    shown = Math.min(PAGE_SIZE, hits.length);
    results.innerHTML = cardsHtml(hits.slice(0, shown));
    updateMore();
  }

  function loadMore() {
    if (shown >= currentHits.length) return;
    var next = Math.min(shown + PAGE_SIZE, currentHits.length);
    results.insertAdjacentHTML("beforeend", cardsHtml(currentHits.slice(shown, next)));
    shown = next;
    updateMore();
  }

  if (moreBtn) {
    moreBtn.addEventListener("click", loadMore);
    /* CTO audit B-03 (2026-12-07): endless scroll — the Load more button
       doubles as the scroll sentinel; approaching it pages in the next
       batch automatically. The button stays for manual/keyboard use and
       as the no-IntersectionObserver fallback. */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) loadMore(); });
      }, { rootMargin: "600px 0px" }).observe(moreBtn);
    }
  }

  /* WS-C FIX (2026-10-28): an un-queried /search/ page rendered ZERO cards
     (results div stayed empty until the first keystroke), which is the
     standing "search 0 cards" sweep failure. Show the first 25 index
     entries as browsable cards on load / when the box is cleared. */
  function renderDefault() {
    if (!index || !index.length) return;
    count.textContent = "Index ready · " + index.length + " pages · showing " +
      Math.min(PAGE_SIZE, index.length) + " — type to search all of them";
    renderCards(index.map(function (p) {
      return { u: p.u, t: p.t, s: p.s || p.d || "" };
    }));
  }

  function render(hits, query) {
    if (!query.trim()) {
      renderDefault();
      return;
    }
    count.textContent = hits.length + (hits.length === 1 ? " result" : " results");
    if (!hits.length) {
      currentHits = [];
      shown = 0;
      updateMore();
      results.innerHTML = '<p class="il-search__empty">No pages matched "' + esc(query) + '". Try fewer words.</p>';
      return;
    }
    renderCards(hits);
  }

  function run() {
    if (!index) return;
    render(ilSearch(index, input.value), input.value);
  }

  fetch("/assets/search-index.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      index = (data && data.items) || [];
      hideSkeleton();
      count.textContent = "Index ready · " + index.length + " pages";
      var hash = decodeURIComponent((location.hash || "").replace(/^#q=/, ""));
      if (hash) { input.value = hash; }
      run();
      // deep-link support: /search/#q=cinema
      if (!hash && (new URLSearchParams(location.search).get("q"))) {
        input.value = new URLSearchParams(location.search).get("q");
        run();
      }
    })
    .catch(function () {
      hideSkeleton();
      count.textContent = "Could not load the search index.";
    });

  var t = null;
  input.addEventListener("input", function () {
    clearTimeout(t);
    t = setTimeout(run, 120);
  });
})();
