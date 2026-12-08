/* Interstitium Labs — service worker (PWA, reinstated 2026-10-26).
 *
 * Supersedes the 2026-10-01 KILL SWITCH. The September incident was a
 * precache that pinned stale HTML; this worker is designed so that class
 * of failure cannot recur:
 *   - HTML is NEVER precached and NEVER served stale: navigations are
 *     network-first, falling back to /offline.html only when the network
 *     itself fails.
 *   - Only same-origin static assets (CSS/JS/images/fonts under /assets/
 *     and /university/) are cached, stale-while-revalidate, under a
 *     versioned cache name; activate deletes every other cache.
 *   - Checkout, account and API traffic is never intercepted: non-GET,
 *     /enroll/, /account/, /admin/, /api/ and cross-origin requests pass
 *     straight to the network.
 *   - /sw.js itself is served Cache-Control: no-cache (see _headers), so
 *     updates land on the next visit; skipWaiting + clients.claim make a
 *     new version take over without a reload loop.
 *
 * v8 (2026-11-15, owner-escalation fix — unstyled-render incident):
 *   - VERSION bumped so every client that checks for an update installs
 *     this worker and its activate step purges ALL caches again,
 *     including any legacy entry stored by a pre-v5 worker in the app
 *     WebView (the 2026-11-15 screenshots: fresh HTML, dead CSS on the
 *     owner's phone while Chrome rendered styled).
 *   - Stylesheets are now NETWORK-FIRST (cache only as an offline
 *     fallback): a stale or poisoned CSS entry can never again render a
 *     page unstyled while the network is up. JS/images/fonts/media keep
 *     the Content-Type-guarded stale-while-revalidate below.
 *
 * v5 (2026-10-27, design-audit fix package — app WebView poison class):
 *   - Activate now deletes ALL caches, including the current cache name:
 *     a cache stored under this worker's own name by an earlier build is
 *     not trusted to survive activation. The install set (offline page +
 *     PWA icons) is re-precached into the fresh cache afterwards, so the
 *     offline fallback keeps working.
 *   - Stale-while-revalidate is Content-Type guarded: a response is only
 *     cache.put / cache-served when its Content-Type matches the asset
 *     class implied by the URL extension (css -> text/css, js ->
 *     text/javascript, images/fonts/media -> their families). A stored
 *     entry whose type does not match its URL (the poison signature: an
 *     HTML error body stored under a .css URL) is evicted and ignored,
 *     never served. A fresh network response with a mismatched type is
 *     likewise never stored, and evicts any prior entry for the URL.
 */
var VERSION = "il-pwa-v8-20261115-heal";
var STATIC_CACHE = VERSION + "-static";
var OFFLINE_URL = "/offline.html";
var STATIC_PREFIXES = ["/assets/", "/university/css/", "/university/assets/"];
var STATIC_EXT = /\.(?:css|js|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|mp4)$/i;
var BYPASS_PREFIXES = ["/enroll/", "/account/", "/admin/", "/api/"];
var INSTALL_SET = [
  OFFLINE_URL,
  "/assets/chrome/icon-192.png",
  "/assets/chrome/icon-512.png",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    (async function () {
      var cache = await caches.open(STATIC_CACHE);
      // Cache ONLY the offline fallback + the PWA icons at install time.
      await cache.addAll(INSTALL_SET).catch(function () {});
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    (async function () {
      // Delete ALL caches — including this version's own cache name. No
      // entry stored before this activation is trusted (v5 fix package).
      var names = await caches.keys();
      await Promise.all(
        names.map(function (n) {
          return caches.delete(n).catch(function () {});
        })
      );
      // Re-precache the install set into the fresh cache so the offline
      // fallback + icons work from this version onward.
      var cache = await caches.open(STATIC_CACHE);
      await cache.addAll(INSTALL_SET).catch(function () {});
      await self.clients.claim();
    })()
  );
});

function isStaticAsset(url) {
  var i;
  for (i = 0; i < STATIC_PREFIXES.length; i++) {
    if (url.pathname.indexOf(STATIC_PREFIXES[i]) === 0) return true;
  }
  return STATIC_EXT.test(url.pathname) && url.pathname.indexOf("/assets/") === 0;
}

function isBypass(url) {
  var i;
  for (i = 0; i < BYPASS_PREFIXES.length; i++) {
    if (url.pathname.indexOf(BYPASS_PREFIXES[i]) === 0) return true;
  }
  return false;
}

/* Expected Content-Types per asset class (URL extension). Returns null
 * for extensions outside the cached classes — those are never stored or
 * served from cache by the SWR handler. */
function expectedTypes(url) {
  var m = /\.([A-Za-z0-9]+)(?:\?|$)/.exec(url.pathname);
  var ext = m ? m[1].toLowerCase() : "";
  switch (ext) {
    case "css":
      return ["text/css"];
    case "js":
    case "mjs":
      return ["text/javascript", "application/javascript"];
    case "png":
      return ["image/png"];
    case "jpg":
    case "jpeg":
      return ["image/jpeg"];
    case "webp":
      return ["image/webp"];
    case "svg":
      return ["image/svg+xml"];
    case "ico":
      return ["image/x-icon", "image/vnd.microsoft.icon", "image/png"];
    case "woff":
      return ["font/woff", "application/font-woff"];
    case "woff2":
      return ["font/woff2", "application/font-woff2"];
    case "ttf":
      return ["font/ttf", "application/octet-stream"];
    case "mp4":
      return ["video/mp4"];
    default:
      return null;
  }
}

function typeMatches(res, url) {
  var exp = expectedTypes(url);
  if (!exp || !res) return false;
  var ct = (res.headers.get("Content-Type") || "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  return exp.indexOf(ct) >= 0;
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return; // Stripe/PayPal/fonts/CDN: untouched
  if (isBypass(url)) return; // checkout/account/API: network only, never cached

  if (req.mode === "navigate") {
    // Network-first: fresh HTML whenever the network answers at all.
    event.respondWith(
      (async function () {
        try {
          return await fetch(req);
        } catch (e) {
          var cache = await caches.open(STATIC_CACHE);
          var offline = await cache.match(OFFLINE_URL);
          return (
            offline ||
            new Response("You are offline.", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
          );
        }
      })()
    );
    return;
  }

  if (isStaticAsset(url) && /\.css(?:\?|$)/i.test(url.pathname + url.search)) {
    // v8: stylesheets are NETWORK-FIRST. The cache is only an offline
    // fallback, and only ever holds Content-Type-verified CSS. A page
    // must never render unstyled from a cache entry while the network
    // can serve the real stylesheet.
    event.respondWith(
      (async function () {
        var cache = await caches.open(STATIC_CACHE);
        try {
          var fresh = await fetch(req);
          if (fresh && fresh.status === 200) {
            if (typeMatches(fresh, url)) {
              cache.put(req, fresh.clone()).catch(function () {});
            } else {
              cache.delete(req).catch(function () {});
            }
          }
          return fresh;
        } catch (e) {
          var cachedCss = await cache.match(req);
          if (cachedCss && typeMatches(cachedCss, url)) return cachedCss;
          throw e;
        }
      })()
    );
    return;
  }

  if (isStaticAsset(url)) {
    // Stale-while-revalidate for static assets only, Content-Type guarded:
    // a stored entry is served only when its type matches its URL's asset
    // class; mismatched entries are evicted and ignored (never served),
    // and only type-matching 200 responses are stored.
    event.respondWith(
      (async function () {
        var cache = await caches.open(STATIC_CACHE);
        var cached = await cache.match(req);
        if (cached && !typeMatches(cached, url)) {
          await cache.delete(req).catch(function () {});
          cached = undefined;
        }
        var network = fetch(req)
          .then(function (res) {
            if (res && res.status === 200) {
              if (typeMatches(res, url)) {
                cache.put(req, res.clone()).catch(function () {});
              } else {
                // Fresh body is the wrong type for this URL: never store
                // it, and evict any prior entry so it cannot be served.
                cache.delete(req).catch(function () {});
              }
            }
            return res;
          })
          .catch(function () {
            return cached;
          });
        return cached || network;
      })()
    );
  }
  // Everything else: default browser fetch, no interception.
});
