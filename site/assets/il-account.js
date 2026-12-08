/**
 * Interstitium Labs — client account session library (vanilla, no build).
 * Mounts: [data-il-auth] sign-in form (/account/ only — headless session
 *          mount elsewhere, SIGNIN-PANEL 2026-11-19) · [data-il-auth-required]
 *          page gate · [data-il-account-email] label · [data-il-signout]
 *          button · [data-il-signin-entry] nav sign-in entry (SIGNIN-001
 *          flip) · header account control + popover + sign-in <dialog>
 *          built by buildAccountChrome() on every non-account page.
 * Public API: window.ILAccount
 *
 * Conventions (server, docs/_worker.js):
 *   GET  /api/me                 -> { ok, email } or 401
 *   POST /api/auth/request       { email } -> { ok } (magic link emailed)
 *   POST /api/auth/signout       -> { ok }
 *   GET  /api/progress           -> { ok, progress, updated_at } (session)
 *   PUT  /api/progress           { progress } -> merged (session)
 *
 * First-sign-in local merge: every il.* localStorage key is mirrored to the
 * server once per account, under the top-level key "local_mirror"
 * ({ "<key>": <value> }), then flagged with il.account.merged.v1.<email>.
 */
(function (global) {
  "use strict";
  var doc = global.document;

  var MERGE_FLAG_PREFIX = "il.account.merged.v1.";
  var meCache = null; // null = not signed in, string = email, false = unknown
  var mePromise = null;

  function emailOk(email) {
    return (
      typeof email === "string" &&
      email.length <= 254 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    );
  }

  function api(path, opts) {
    opts = opts || {};
    var headers = { accept: "application/json" };
    if (opts.body != null) headers["content-type"] = "application/json";
    /* ASF-09f (2026-11-27): bound every API call with an 8s abort
       timeout. Previously a hung fetch (e.g. /api/me stalling at the
       edge) never rejected, so me() never resolved, mountAuth stayed
       on "Checking your session…" forever, and the sign-in form —
       including the "Continue with" provider buttons — never painted
       (the intermittent blank-buttons defect, sweep 744). With the
       timeout, a stall rejects like any transient failure: me()
       retries once, then falls back to the cached/signed-out state
       and paintForm renders. */
    var controller =
      typeof global.AbortController === "function"
        ? new global.AbortController()
        : null;
    var timer = controller
      ? global.setTimeout(function () {
          controller.abort();
        }, 8000)
      : null;
    return global
      .fetch(path, {
        method: opts.method || "GET",
        credentials: "same-origin",
        headers: headers,
        body: opts.body != null ? JSON.stringify(opts.body) : undefined,
        signal: controller ? controller.signal : undefined,
      })
      .then(function (res) {
        if (timer) global.clearTimeout(timer);
        return res.json().catch(function () {
          /* 2026-11-14 (workstream F): carry the HTTP status so a
             non-JSON response (edge 5xx page, empty body) is
             diagnosable instead of an opaque bad_response. */
          return { ok: false, error: "bad_response", status: res.status };
        });
      });
  }

  /** Resolved session email, or null. Definitive answers are cached
   * (a JSON answer from /api/me — email, or ok:false = signed out).
   * Transient failures are NOT latched (2026-11-15, auth-owner-dashboard
   * program): previously ANY failure — a network hiccup or a non-JSON
   * 5xx edge page — resolved null and the cached promise painted the
   * whole page view "signed out" while the session cookie + server
   * record were valid (the owner's "doesn't say I'm logged in" defect).
   * Now a transient failure retries once in-call, and if it persists,
   * resolves with the last known cache WITHOUT caching the promise —
   * the next me() asks the server again. */
  function meOnce() {
    return api("/api/me").then(function (r) {
      if (r && r.error === "bad_response") throw new Error("transient");
      meCache = r && r.ok && r.email ? String(r.email) : null;
      return meCache;
    });
  }
  function me(refresh) {
    if (mePromise && !refresh) return mePromise;
    var p = meOnce().catch(function () {
      return new Promise(function (resolve) {
        global.setTimeout(resolve, 1200);
      })
        .then(meOnce)
        .catch(function () {
          if (mePromise === p) mePromise = null; // do not latch a transient
          return meCache;
        });
    });
    mePromise = p;
    return mePromise;
  }

  function signOut() {
    return api("/api/auth/signout", { method: "POST" }).then(function () {
      meCache = null;
      mePromise = null;
      return true;
    });
  }

  function getProgress() {
    return api("/api/progress").then(function (r) {
      if (r && r.ok && r.progress) return r.progress;
      throw new Error((r && r.error) || "progress_unavailable");
    });
  }

  function putProgress(progress) {
    /* P-10 (2026-10-22): PUT /api/progress now returns a slim
       { ok, updated_at } by default; this wrapper's callers rely on
       the merged echo, so request the full payload explicitly. */
    return api("/api/progress?full=1", {
      method: "PUT",
      body: { progress: progress },
    }).then(function (r) {
      if (r && r.ok) return r.progress;
      throw new Error((r && r.error) || "progress_unavailable");
    });
  }

  /** Read every il.* localStorage entry into a plain object. */
  function readLocalMirror() {
    var out = {};
    try {
      for (var i = 0; i < global.localStorage.length; i++) {
        var k = global.localStorage.key(i);
        if (!k || k.indexOf("il.") !== 0) continue;
        var raw = global.localStorage.getItem(k);
        var v;
        try {
          v = JSON.parse(raw);
        } catch (e) {
          v = raw;
        }
        out[k] = v;
      }
    } catch (e) {
      /* private mode — nothing to mirror */
    }
    return out;
  }

  /** One-time: push local il.* state into the server account. */
  function syncLocalOnce(email) {
    var flag = MERGE_FLAG_PREFIX + email;
    try {
      if (global.localStorage.getItem(flag) === "1") return Promise.resolve(false);
    } catch (e) {}
    var mirror = readLocalMirror();
    return putProgress({ local_mirror: mirror })
      .then(function () {
        try {
          global.localStorage.setItem(flag, "1");
        } catch (e) {}
        return true;
      })
      .catch(function () {
        return false;
      });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** Move focus to the repainted state's heading/status region
   *  (tabindex="-1" targets painted by paintForm). No-op if absent. */
  function focusState(root) {
    var target = root.querySelector("[data-il-auth-status]");
    if (target && target.focus) {
      try { target.focus({ preventScroll: false }); } catch (e) { target.focus(); }
    }
  }

  var ERROR_COPY = {
    email_invalid: "Enter a valid email address.",
    too_many_requests: "A link was just sent — check your inbox, then try again in a minute.",
    email_send_failed: "We couldn't send the email. Try again, or contact us.",
    store_unavailable: "Sign-in is temporarily unavailable. Try again shortly.",
    accounts_unavailable: "Sign-in is temporarily unavailable. Try again shortly.",
  };


  /* =====================================================================
   * SIGNIN-20261117 (owner order 2026-11-17): branded provider doors,
   * painted synchronously — plus the auth styles, injected by the
   * library itself so the module renders identically on any page that
   * mounts [data-il-auth] (the /account/ page and, from today, the
   * home page).
   *
   * Why synchronous: the old renderer painted the buttons only after
   * GET /api/auth/oauth/providers resolved, and silently left the
   * "Continue with" section BLANK whenever that fetch failed or was
   * challenged (defect V-744-1; the owner's 2026-11-17 screenshot).
   * The doors below are the ground truth: every one's start route
   * /auth/oauth/<provider> was verified live on 2026-11-17 to 302 to
   * the provider's own authorize screen. The providers endpoint is
   * still consulted after paint and any door it reports
   * unconfigured is removed; if the endpoint itself fails, the
   * static doors stand.
   *
   * Staged doors (owner order 2026-11-17 10:32 EST): TikTok,
   * Apple and Amazon live in OAUTH_DOORS_PENDING below — they are
   * NOT painted synchronously, so an unconfigured door never
   * flashes. The worker now carries provider entries for all three
   * (TikTok added 2026-11-17; Apple 2026-10-10; Amazon 2026-10-22),
   * each binding-gated: until its credentials are planted the
   * start route 503s provider_not_configured. The reconciliation
   * below APPENDS a pending door the moment the providers endpoint
   * reports it configured, so activation for each is a
   * bindings-only step — no further code deploy.
   * Brand glyphs: simple-icons path data, embedded at build time —
   * no runtime fetch, CSP-safe.
   * ===================================================================== */
  var OAUTH_DOORS = [
      { provider: "google", name: "Google", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#4285F4" d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"/></svg>' },
      { provider: "github", name: "GitHub", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#f2ede1" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>' },
      { provider: "microsoft", name: "Microsoft", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><rect x="2" y="2" width="9.4" height="9.4" fill="#f25022"/><rect x="12.6" y="2" width="9.4" height="9.4" fill="#7fba00"/><rect x="2" y="12.6" width="9.4" height="9.4" fill="#00a4ef"/><rect x="12.6" y="12.6" width="9.4" height="9.4" fill="#ffb900"/></svg>' },
      { provider: "linkedin", name: "LinkedIn", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>' },
      { provider: "facebook", name: "Meta", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#0082FB" d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z"/></svg>' },
      { provider: "twitter", name: "X", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#f2ede1" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>' }
  ];

  /* Staged doors: appended by the reconciliation in renderOAuth()
   * only when the providers endpoint reports them configured.
   * Order here is the append order: TikTok, Apple, Amazon. */
  var OAUTH_DOORS_PENDING = [
      { provider: "tiktok", name: "TikTok", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#f2ede1" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>' },
      { provider: "apple", name: "Apple", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#f2ede1" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>' },
      { provider: "amazon", name: "Amazon", icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="#FF9900" d="M.045 18.02c.072-.116.187-.124.348-.022 3.636 2.11 7.594 3.166 11.87 3.166 2.852 0 5.668-.533 8.447-1.595l.315-.14c.138-.06.234-.1.293-.13.226-.088.39-.046.525.13.12.174.09.336-.12.48-.256.19-.6.41-1.006.654-1.244.743-2.64 1.316-4.185 1.726a17.617 17.617 0 01-10.951-.577 17.88 17.88 0 01-5.43-3.35c-.1-.074-.151-.15-.151-.22 0-.047.021-.09.051-.13zm6.565-6.218c0-1.005.247-1.863.743-2.577.495-.71 1.17-1.25 2.04-1.615.796-.335 1.756-.575 2.912-.72.39-.046 1.033-.103 1.92-.174v-.37c0-.93-.105-1.558-.3-1.875-.302-.43-.78-.65-1.44-.65h-.182c-.48.046-.896.196-1.246.46-.35.27-.575.63-.675 1.096-.06.3-.206.465-.435.51l-2.52-.315c-.248-.06-.372-.18-.372-.39 0-.046.007-.09.022-.15.247-1.29.855-2.25 1.82-2.88.976-.616 2.1-.975 3.39-1.05h.54c1.65 0 2.957.434 3.888 1.29.135.15.27.3.405.48.12.165.224.314.283.45.075.134.15.33.195.57.06.254.105.42.135.51.03.104.062.3.076.615.01.313.02.493.02.553v5.28c0 .376.06.72.165 1.036.105.313.21.54.315.674l.51.674c.09.136.136.256.136.36 0 .12-.06.226-.18.314-1.2 1.05-1.86 1.62-1.963 1.71-.165.135-.375.15-.63.045a6.062 6.062 0 01-.526-.496l-.31-.347a9.391 9.391 0 01-.317-.42l-.3-.435c-.81.886-1.603 1.44-2.4 1.665-.494.15-1.093.227-1.83.227-1.11 0-2.04-.343-2.76-1.034-.72-.69-1.08-1.665-1.08-2.94l-.05-.076zm3.753-.438c0 .566.14 1.02.425 1.364.285.34.675.512 1.155.512.045 0 .106-.007.195-.02.09-.016.134-.023.166-.023.614-.16 1.08-.553 1.424-1.178.165-.28.285-.58.36-.91.09-.32.12-.59.135-.8.015-.195.015-.54.015-1.005v-.54c-.84 0-1.484.06-1.92.18-1.275.36-1.92 1.17-1.92 2.43l-.035-.02zm9.162 7.027c.03-.06.075-.11.132-.17.362-.243.714-.41 1.05-.5a8.094 8.094 0 011.612-.24c.14-.012.28 0 .41.03.65.06 1.05.168 1.172.33.063.09.099.228.099.39v.15c0 .51-.149 1.11-.424 1.8-.278.69-.664 1.248-1.156 1.68-.073.06-.14.09-.197.09-.03 0-.06 0-.09-.012-.09-.044-.107-.12-.064-.24.54-1.26.806-2.143.806-2.64 0-.15-.03-.27-.087-.344-.145-.166-.55-.257-1.224-.257-.243 0-.533.016-.87.046-.363.045-.7.09-1 .135-.09 0-.148-.014-.18-.044-.03-.03-.036-.047-.02-.077 0-.017.006-.03.02-.063v-.06z"/></svg>' }
  ];

  var AUTH_CSS =
    ".il-auth-box{max-width:26rem;margin:0 auto;background:rgba(12,18,34,.72);border:1px solid rgba(232,238,245,.12);border-radius:1rem;padding:1.75rem}" +
    ".il-auth-title{font-size:1.5rem;margin:.5rem 0 .25rem}" +
    ".il-auth-hint{font-size:.875rem;color:#9aa3b2;margin:.5rem 0 1rem}" +
    ".il-field{display:block;margin:0 0 1rem}" +
    ".il-field>span{display:block;font-size:.72rem;text-transform:uppercase;letter-spacing:.14em;color:#9aa3b2;margin-bottom:.4rem}" +
    ".il-field input{width:100%;height:2.9rem;border-radius:.6rem;border:1px solid rgba(232,238,245,.2);background:#0a0f1d;color:#f2ede1;padding:0 .9rem;font-size:1rem}" +
    ".il-auth-error{color:#fca5a5;font-size:.85rem;margin:.5rem 0}" +
    ".il-auth-email{font-size:1.05rem;margin:.5rem 0 1rem;overflow-wrap:anywhere}" +
    ".il-auth-actions{display:flex;gap:.75rem;flex-wrap:wrap}" +
    ".il-kicker{font-size:.68rem;text-transform:uppercase;letter-spacing:.2em;color:#c9a227}" +
    ".il-link{background:none;border:0;color:#7dd3fc;text-decoration:underline;cursor:pointer;font-size:inherit;padding:0}" +
    "body.il-signed-in [data-il-signin-intro]{display:none}" +
    ".il-oauth-btn{display:flex;align-items:center;gap:.75rem;width:100%;min-height:48px;padding:.55rem 1rem;border-radius:.6rem;background:rgba(242,237,225,.03);color:#f2ede1;border:1px solid rgba(232,238,245,.25);font-weight:600;font-size:.95rem;text-decoration:none;box-sizing:border-box}" +
    ".il-oauth-btn:hover{border-color:#c9a227}" +
    ".il-oauth-btn:focus-visible{outline:2px solid #c9a227;outline-offset:2px}" +
    ".il-oauth-btn svg{width:20px;height:20px;flex:none}" +
    /* SIGNIN-PANEL (owner order 2026-11-19): header account control,
       anchored popover, and the modal sign-in dialog. */
    ".il-acct-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;flex:none;border-radius:999px;border:1px solid rgba(201,162,39,.65);background:linear-gradient(145deg,#16233f,#0a0f1d);color:#c9a227;font-weight:700;font-size:.82rem;letter-spacing:.04em;cursor:pointer;padding:0}" +
    ".il-acct-btn:hover{border-color:#c9a227;box-shadow:0 0 0 3px rgba(201,162,39,.18)}" +
    ".il-acct-btn:focus-visible{outline:2px solid #c9a227;outline-offset:2px}" +
    ".il-acct-btn[hidden]{display:none}" +
    ".il-acct-pop{position:fixed;z-index:400;min-width:15.5rem;max-width:calc(100vw - 1rem);max-height:calc(100dvh - 1rem);overflow-y:auto;background:#0c1222;border:1px solid rgba(232,238,245,.16);border-radius:.9rem;padding:.9rem;box-shadow:0 18px 50px rgba(0,0,0,.55);color:#f2ede1}" +
    ".il-acct-pop[hidden]{display:none}" +
    ".il-acct-pop .il-kicker{margin:0 0 .15rem}" +
    ".il-acct-email{font-size:.95rem;margin:0 0 .7rem;overflow-wrap:anywhere;color:#f2ede1}" +
    ".il-acct-item{display:flex;align-items:center;width:100%;min-height:44px;padding:.5rem .6rem;border-radius:.55rem;background:none;border:0;color:#f2ede1;font-size:.95rem;font-weight:600;text-decoration:none;cursor:pointer;box-sizing:border-box;text-align:left}" +
    ".il-acct-item:hover{background:rgba(242,237,225,.06)}" +
    ".il-acct-item:focus-visible{outline:2px solid #c9a227;outline-offset:-2px}" +
    "dialog.il-auth-dialog{border:0;padding:0;background:transparent;width:min(28rem,calc(100vw - 2rem));max-width:calc(100vw - 2rem);max-height:calc(100dvh - 2rem);overflow-y:auto;color:#f2ede1}" +
    "dialog.il-auth-dialog::backdrop{background:rgba(4,6,12,.72);backdrop-filter:blur(6px)}" +
    ".il-auth-dialog-card{position:relative}" +
    ".il-auth-close{position:absolute;top:.55rem;right:.55rem;z-index:2;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:999px;border:1px solid rgba(232,238,245,.2);background:rgba(12,18,34,.85);color:#f2ede1;font-size:1.05rem;line-height:1;cursor:pointer}" +
    ".il-auth-close:hover{border-color:#c9a227}" +
    ".il-auth-close:focus-visible{outline:2px solid #c9a227;outline-offset:2px}";

  function ensureAuthStyles() {
    if (doc.getElementById("il-auth-styles")) return;
    var st = doc.createElement("style");
    st.id = "il-auth-styles";
    st.textContent = AUTH_CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }

  /* The OAuth start URL for a door, threading the page's ?next= and
     the in-app return flag exactly as the old renderer did (PD-06 +
     the 2026-11-15 app-return fix). */
  function oauthHref(provider) {
    var nx = "";
    try { nx = new URLSearchParams(global.location.search).get("next") || ""; } catch (e) {}
    var inApp = false;
    try {
      inApp =
        (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) ||
        global.navigator.standalone === true ||
        /;\s*wv\)/.test(global.navigator.userAgent || "") ||
        !!global.Capacitor;
    } catch (eApp) {}
    var qs = [];
    if (nx) qs.push("next=" + encodeURIComponent(nx));
    if (inApp) qs.push("appreturn=1");
    return "/auth/oauth/" + provider + (qs.length ? "?" + qs.join("&") : "");
  }

  function renderOAuth(root) {
    var wrap = root.querySelector("[data-il-oauth-buttons]");
    if (!wrap) return;
    // 1) Paint the verified doors immediately — labeled, branded.
    OAUTH_DOORS.forEach(function (d) {
      var b = doc.createElement("a");
      b.className = "il-oauth-btn";
      b.setAttribute("data-il-oauth-provider", d.provider);
      b.innerHTML = d.icon + "<span>Continue with " + d.name + "</span>";
      b.href = oauthHref(d.provider);
      wrap.appendChild(b);
    });
    // 2) Reconcile with the server: a door the endpoint reports
    //    unconfigured comes out; a failed endpoint changes nothing.
    api("/api/auth/oauth/providers", { method: "GET" }).then(function (r) {
      if (!r || !r.ok || !Array.isArray(r.providers)) return;
      var configured = {};
      r.providers.forEach(function (p) { configured[p.provider] = !!p.configured; });
      var removed = 0;
      OAUTH_DOORS.forEach(function (d) {
        if (configured[d.provider] === false) {
          var el = wrap.querySelector('[data-il-oauth-provider="' + d.provider + '"]');
          if (el) { el.parentNode.removeChild(el); removed++; }
        }
      });
      OAUTH_DOORS_PENDING.forEach(function (d) {
        if (configured[d.provider] === true && !wrap.querySelector('[data-il-oauth-provider="' + d.provider + '"]')) {
          var b = doc.createElement("a");
          b.className = "il-oauth-btn";
          b.setAttribute("data-il-oauth-provider", d.provider);
          b.innerHTML = d.icon + "<span>Continue with " + d.name + "</span>";
          b.href = oauthHref(d.provider);
          wrap.appendChild(b);
        }
      });
      if (removed === OAUTH_DOORS.length) {
        wrap.style.display = "none";
        if (wrap.previousElementSibling) wrap.previousElementSibling.style.display = "none";
        if (wrap.nextElementSibling) wrap.nextElementSibling.style.display = "none";
      }
    }, function () {});
  }

  function paintForm(root, state) {
    // state: idle | sending | sent | signedin
    if (state === "signedin") {
      root.innerHTML =
        '<div class="il-auth-box"><p class="il-kicker" tabindex="-1" data-il-auth-status>Signed in</p>' +
        '<p class="il-auth-email" data-il-account-email>' + esc(root.getAttribute("data-il-auth-email") || "") + "</p>" +
        '<div class="il-auth-actions"><a class="il-btn" href="/progress/">My dashboard</a> ' +
        '<button type="button" class="il-btn il-btn-ghost" data-il-signout>Sign out</button></div></div>';
      wireSignedIn(root);
      focusState(root);
      return;
    }
    if (state === "sent") {
      root.innerHTML =
        '<div class="il-auth-box"><p class="il-kicker" tabindex="-1" data-il-auth-status>Check your email</p>' +
        '<p>We sent a sign-in link to <strong>' + esc(root.getAttribute("data-il-auth-sent-to") || "") + '</strong>. ' +
        "It expires in 15 minutes.</p>" +
        '<p class="il-auth-hint">Didn\'t arrive? Check spam, then <button type="button" class="il-link" data-il-auth-retry>send a new link</button>.</p></div>';
      var retry = root.querySelector("[data-il-auth-retry]");
      if (retry) {
        retry.addEventListener("click", function () {
          paintForm(root, "idle");
          focusState(root);
        });
      }
      focusState(root);
      return;
    }
    root.innerHTML =
      '<div class="il-auth-box"><p class="il-kicker">Sign in</p>' +
      '<h2 class="il-auth-title" tabindex="-1" data-il-auth-status>Continue with</h2>' +
      '<div data-il-oauth-buttons style="display:flex;flex-direction:column;gap:.6rem;margin:.8rem 0 1.2rem"></div>' +
      '<p class="il-auth-hint" style="text-align:center;margin:.4rem 0">— or —</p>' +
      '<h2 class="il-auth-title" style="font-size:1.1rem">Continue with email</h2>' +
      '<p class="il-auth-hint">No password — we email you a one-time sign-in link.</p>' +
      '<form data-il-auth-form novalidate><label class="il-field"><span>Email</span>' +
      '<input type="email" name="email" autocomplete="email" required placeholder="you@example.com"/></label>' +
      '<p class="il-auth-error" data-il-auth-error role="alert" aria-live="assertive" tabindex="-1" hidden></p>' +
      '<button type="submit" class="il-btn" data-il-auth-submit>Send sign-in link</button></form></div>';
    renderOAuth(root);
    var form = root.querySelector("[data-il-auth-form]");
    var errEl = root.querySelector("[data-il-auth-error]");
    var submitBtn = root.querySelector("[data-il-auth-submit]");
    var emailInput = form.querySelector('input[name="email"]');
    /* ET-702: flag the invalid field; clear the flag as the user types. */
    if (emailInput) {
      emailInput.addEventListener("input", function () {
        emailInput.removeAttribute("aria-invalid");
      });
    }
    function showError(msg) {
      errEl.textContent = msg;
      errEl.hidden = false;
      if (emailInput) emailInput.setAttribute("aria-invalid", "true");
      if (errEl.focus) { try { errEl.focus({ preventScroll: false }); } catch (e) { errEl.focus(); } }
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = form.email.value.trim().toLowerCase();
      errEl.hidden = true;
      errEl.textContent = "";
      if (emailInput) emailInput.removeAttribute("aria-invalid");
      if (!emailOk(email)) {
        showError(ERROR_COPY.email_invalid);
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      /* PD-06 (G3): thread ?next= into the magic-link request; the worker
         validates it and the verify redirect consumes it. */
      var nextParam = "";
      try { nextParam = new URLSearchParams(global.location.search).get("next") || ""; } catch (e) {}
      api("/api/auth/request", { method: "POST", body: { email: email, next: nextParam || undefined } }).then(
        function (r) {
          if (r && r.ok) {
            root.setAttribute("data-il-auth-sent-to", email);
            paintForm(root, "sent");
          } else {
            var msg = ERROR_COPY[(r && r.error) || ""] || "Something went wrong. Try again.";
            showError(msg);
            submitBtn.disabled = false;
            submitBtn.textContent = "Send sign-in link";
          }
        },
        function () {
          showError("Network error. Try again.");
          submitBtn.disabled = false;
          submitBtn.textContent = "Send sign-in link";
        }
      );
    });
  }

  /* ET-511 (2026-10-21): guarded, reusable sign-out binding.
     Previously the ONLY binding lived in wireSignedIn(), which is
     reached solely via paintForm(root,"signedin") inside a
     [data-il-auth] mount — so a free-standing [data-il-signout]
     button on a page with no [data-il-auth] root (the /progress/
     dashboard header button) was never bound and clicks were dead.
     The data-il-signout-bound guard keeps the /account/ path (which
     binds its in-root button AND page extras) from double-binding. */
  function bindSignOutButton(btn) {
    if (!btn || btn.getAttribute("data-il-signout-bound") === "1") return;
    btn.setAttribute("data-il-signout-bound", "1");
    btn.addEventListener("click", function () {
      btn.disabled = true;
      signOut().then(function () {
        global.location.reload();
      });
    });
  }

  function bindFreeSignOut() {
    var extra = doc.querySelectorAll("button[data-il-signout]");
    for (var i = 0; i < extra.length; i++) bindSignOutButton(extra[i]);
  }

  function wireSignedIn(root) {
    bindSignOutButton(root.querySelector("[data-il-signout]"));
    // Also bind any free-standing [data-il-signout] buttons on the page.
    bindFreeSignOut();
  }

  /** The /account/ page is the one surface allowed a full in-flow
   *  account view — it IS the account page. */
  function isAccountPage() {
    var p = global.location.pathname || "";
    return p === "/account" || p === "/account/";
  }

  function mountAuth(root) {
    ensureAuthStyles();
    /* SIGNIN-PANEL (owner order 2026-11-19): off the account page a
       [data-il-auth] mount must never paint an in-flow panel — not
       the signed-in card (the owner's screenshot: a permanent
       "SIGNED IN / email / MY DASHBOARD / SIGN OUT" block sitting in
       the home-page flow) and not the bare form. The mount goes
       headless: it still resolves the session, sets the body state
       classes other CSS keys off, and runs the first-sign-in merge;
       the sign-in UI itself lives in the modal dialog and the
       signed-in state in the header account control (both below). */
    if (!isAccountPage()) {
      root.hidden = true;
      root.style.display = "none";
      root.setAttribute("data-il-auth-headless", "1");
      me().then(function (email) {
        if (email) {
          doc.body.classList.add("il-signed-in");
          doc.body.classList.remove("il-anonymous");
          syncLocalOnce(email);
        } else {
          doc.body.classList.add("il-anonymous");
          doc.body.classList.remove("il-signed-in");
        }
      });
      return;
    }
    /* ET-510 (2026-10-21): render exactly ONE state. This used to
       paintForm(root,"idle") unconditionally BEFORE the session was
       known, and this page carries neither [data-il-auth-required]
       nor [data-il-auth-optional], so gate() returns early and no
       body state class was ever set — the sign-in form/state could
       render alongside the Signed in box and the (separately
       unhidden) profile card. Now: a neutral loading status first,
       then me() resolves and exactly one of signedin / idle paints.
       The signed-out idle paint is the unchanged paintForm(), so the
       magic-link form behaviour is preserved verbatim. */
    root.innerHTML =
      '<div class="il-auth-box"><p class="il-auth-hint" role="status">Checking your session\u2026</p></div>';
    me().then(function (email) {
      if (email) {
        root.setAttribute("data-il-auth-email", email);
        doc.body.classList.add("il-signed-in");
        doc.body.classList.remove("il-anonymous");
        paintForm(root, "signedin");
        // First sign-in: merge localStorage il.* state into the server.
        syncLocalOnce(email);
      } else {
        doc.body.classList.add("il-anonymous");
        doc.body.classList.remove("il-signed-in");
        paintForm(root, "idle");
      }
    });
  }

  /** Pages that require sign-in carry [data-il-auth-required]; gate them.
   *  Pages that work signed-out but layer account data when signed in carry
   *  [data-il-auth-optional] instead (2026-10-21, PD-07: /progress/ is
   *  local-first — its copy promises an on-device dashboard without an
   *  account, so anonymous visitors get the local view, never a redirect;
   *  the signed-in branch below still runs verbatim for them). */
  function gate() {
    var gated = doc.querySelectorAll("[data-il-auth-required]");
    var optional = doc.querySelectorAll("[data-il-auth-optional]");
    if (!gated.length && !optional.length) return;
    me().then(function (email) {
      if (email) {
        var labels = doc.querySelectorAll("[data-il-account-email]");
        for (var i = 0; i < labels.length; i++) labels[i].textContent = email;
        doc.body.classList.add("il-signed-in");
        /* ET-511: pages gated/optional but with no [data-il-auth]
           mount (e.g. /progress/) reach signed-in state HERE, not via
           wireSignedIn() — bind their free-standing sign-out buttons. */
        bindFreeSignOut();
        // First sign-in: merge localStorage il.* state into the server.
        syncLocalOnce(email);
        var ev = new CustomEvent("il:signedin", { detail: { email: email } });
        doc.dispatchEvent(ev);
      } else if (gated.length) {
        var next = global.location.pathname + global.location.search;
        global.location.replace("/account/?next=" + encodeURIComponent(next));
      } else {
        doc.body.classList.add("il-anonymous");
        doc.dispatchEvent(new CustomEvent("il:anonymous"));
      }
    });
  }

  /* SIGNIN-001 (2026-11-16): nav sign-in entry state flip. Surfaces
     whose pillnav (or equivalent header/sidebar) carries a
     [data-il-signin-entry] link get a sign-in entry at all — most
     pages previously had none. Signed-out: the entry points at
     /account/ with ?next= back to this page. Signed-in: it flips to
     "My dashboard" -> /progress/ and carries the account email as its
     title. Runs from boot() on every page loading this library,
     independent of [data-il-auth] mounts and page gates. A transient
     /api/me failure leaves the static "Sign in" entry untouched
     (me() resolves the last known cache without latching). */
  function flipSignInEntries() {
    var entries = doc.querySelectorAll("[data-il-signin-entry]");
    if (!entries.length) return;
    me().then(function (email) {
      for (var i = 0; i < entries.length; i++) {
        var a = entries[i];
        if (email) {
          a.textContent = "My dashboard";
          a.setAttribute("href", "/progress/");
          a.setAttribute("data-il-signin-state", "signed-in");
          a.setAttribute("title", email);
        } else {
          a.setAttribute("data-il-signin-state", "signed-out");
          var path = global.location.pathname || "/";
          if (path !== "/account/" && path !== "/account") {
            a.setAttribute(
              "href",
              "/account/?next=" + encodeURIComponent(path + (global.location.search || ""))
            );
          }
        }
      }
    });
  }

  /* =====================================================================
   * SIGNIN-PANEL (owner order 2026-11-19): "the sign in box should not
   * stay — use a bleeding edge sign in implementation."
   *
   * Header account control + anchored popover + modal sign-in dialog,
   * built entirely by this library so every page that loads it (the
   * cinematic-init loader injects it sitewide) gets the same chrome:
   *  - Signed in: a compact initials avatar button in the header.
   *    Tapping it opens a floating popover (email / My Dashboard /
   *    Sign out) anchored to the button. The popover never occupies
   *    document flow, dismisses on outside click, Escape, focus
   *    leaving it, or any selection, and never persists open.
   *  - Signed out: no header clutter — the existing sign-in entries
   *    (MENU sheet + pill) open the sign-in UI in a native <dialog>
   *    modal (focus-trapped by the platform, backdrop + Escape to
   *    dismiss, focus returned to the invoker). While the dialog is
   *    open the session is re-polled, so completing a magic-link
   *    sign-in closes the dialog and updates the header in place —
   *    no reload. OAuth doors navigate away and back as before; the
   *    returning page boots straight into the signed-in header.
   *  - Sign out from the popover updates the header in place.
   * The /account/ page is exempt: it keeps its full in-flow view and
   * its entries keep their plain navigation.
   * ===================================================================== */
  var acctBtn = null;
  var acctPop = null;
  var authDialog = null;
  var authDialogRoot = null;
  var authInvoker = null;
  var authPollTimer = null;

  function initialsFor(email) {
    var local = String(email || "").split("@")[0] || "";
    var parts = local.split(/[._\-+]+/).filter(function (s) { return !!s; });
    if (parts.length >= 2) return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    return local.slice(0, 2).toUpperCase() || "?";
  }

  function pillEntry() {
    var entries = doc.querySelectorAll("[data-il-signin-entry]");
    for (var i = 0; i < entries.length; i++) {
      if (!entries[i].closest || !entries[i].closest(".il-menu__sheet")) return entries[i];
    }
    return null;
  }

  /** Single source of truth for header/body account state. */
  function paintAccountState(email) {
    if (email) {
      doc.body.classList.add("il-signed-in");
      doc.body.classList.remove("il-anonymous");
    } else {
      doc.body.classList.add("il-anonymous");
      doc.body.classList.remove("il-signed-in");
    }
    var pill = pillEntry();
    if (acctBtn) {
      if (email) {
        acctBtn.textContent = initialsFor(email);
        acctBtn.title = email;
        acctBtn.setAttribute("aria-label", "Account — " + email);
        acctBtn.hidden = false;
        if (pill) pill.style.display = "none";
        var em = acctPop ? acctPop.querySelector("[data-il-acct-email]") : null;
        if (em) em.textContent = email;
      } else {
        acctBtn.hidden = true;
        closeAccountPop();
        if (pill) {
          pill.style.display = "";
          /* flipSignInEntries() rewrites hrefs but not the label —
             restore it after an in-place sign-out. */
          if (pill.getAttribute("data-il-signin-state") === "signed-in") pill.textContent = "Sign in";
        }
        var sheet = doc.querySelectorAll(".il-menu__sheet [data-il-signin-entry]");
        for (var i = 0; i < sheet.length; i++) {
          if (sheet[i].getAttribute("data-il-signin-state") === "signed-in") sheet[i].textContent = "Sign in";
        }
      }
    }
  }

  function positionAccountPop() {
    if (!acctBtn || !acctPop || acctPop.hidden) return;
    var r = acctBtn.getBoundingClientRect();
    var popW = acctPop.offsetWidth || 248;
    var popH = acctPop.offsetHeight || 175;
    var left = Math.min(Math.max(8, r.right - popW), global.innerWidth - popW - 8);
    /* Vertical clamp: below the anchor when it fits, flipped above
       when it would cross the viewport bottom (e.g. an anchor inside
       a low drawer), never off-screen. */
    var top = r.bottom + 8;
    if (top + popH > global.innerHeight - 8) top = r.top - popH - 8;
    if (top < 8) top = 8;
    acctPop.style.top = Math.round(top) + "px";
    acctPop.style.left = Math.round(left) + "px";
  }

  function openAccountPop() {
    if (!acctPop || !acctBtn) return;
    acctPop.hidden = false;
    acctBtn.setAttribute("aria-expanded", "true");
    positionAccountPop();
    var first = acctPop.querySelector("a, button");
    if (first && first.focus) { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }
  }

  function closeAccountPop() {
    if (!acctPop || acctPop.hidden) return;
    acctPop.hidden = true;
    if (acctBtn) acctBtn.setAttribute("aria-expanded", "false");
  }

  function buildAccountPop() {
    acctPop = doc.createElement("div");
    acctPop.className = "il-acct-pop";
    acctPop.id = "il-acct-pop";
    acctPop.setAttribute("role", "dialog");
    acctPop.setAttribute("aria-label", "Account menu");
    acctPop.hidden = true;
    acctPop.innerHTML =
      '<p class="il-kicker">Signed in</p>' +
      '<p class="il-acct-email" data-il-acct-email></p>' +
      '<a class="il-acct-item" href="/progress/">My Dashboard</a>' +
      '<button type="button" class="il-acct-item" data-il-acct-signout>Sign out</button>';
    doc.body.appendChild(acctPop);
    var out = acctPop.querySelector("[data-il-acct-signout]");
    out.addEventListener("click", function () {
      out.disabled = true;
      signOut().then(function () {
        closeAccountPop();
        paintAccountState(null);
        flipSignInEntries();
        doc.dispatchEvent(new CustomEvent("il:anonymous"));
        if (acctBtn && acctBtn.focus) acctBtn.focus();
      });
    });
    var dash = acctPop.querySelector('a[href="/progress/"]');
    if (dash) dash.addEventListener("click", closeAccountPop);
    doc.addEventListener("pointerdown", function (ev) {
      if (acctPop.hidden) return;
      if (acctPop.contains(ev.target) || (acctBtn && acctBtn.contains(ev.target))) return;
      closeAccountPop();
    });
    doc.addEventListener("keydown", function (ev) {
      if (acctPop.hidden) return;
      if (ev.key === "Escape") {
        closeAccountPop();
        if (acctBtn && acctBtn.focus) acctBtn.focus();
      }
    });
    acctPop.addEventListener("focusout", function (ev) {
      if (acctPop.hidden) return;
      var next = ev.relatedTarget;
      if (next && (acctPop.contains(next) || (acctBtn && acctBtn.contains(next)))) return;
      closeAccountPop();
    });
    global.addEventListener("resize", positionAccountPop);
  }

  function stopAuthPoll() {
    if (authPollTimer) { global.clearInterval(authPollTimer); authPollTimer = null; }
  }

  /* While the sign-in dialog is open, watch for the session landing
     (magic link completed in this browser) and finish in place. */
  function startAuthPoll() {
    stopAuthPoll();
    var tries = 0;
    authPollTimer = global.setInterval(function () {
      tries++;
      if (tries > 100 || !authDialog || !authDialog.open) { stopAuthPoll(); return; }
      me(true).then(function (email) {
        if (email) {
          stopAuthPoll();
          closeAuthDialog();
          paintAccountState(email);
          flipSignInEntries();
          syncLocalOnce(email);
        }
      });
    }, 3000);
  }

  function closeAuthDialog() {
    stopAuthPoll();
    if (authDialog && authDialog.open) authDialog.close();
  }

  function paintDialogAuth() {
    if (!authDialogRoot) return;
    authDialogRoot.innerHTML =
      '<div class="il-auth-box"><p class="il-auth-hint" role="status">Checking your session\u2026</p></div>';
    me().then(function (email) {
      if (!authDialog || !authDialog.open) return;
      if (email) {
        closeAuthDialog();
        paintAccountState(email);
        flipSignInEntries();
        syncLocalOnce(email);
      } else {
        paintForm(authDialogRoot, "idle");
      }
    });
  }

  function openAuthDialog(invoker) {
    if (!authDialog) return;
    authInvoker = invoker || null;
    paintDialogAuth();
    if (typeof authDialog.showModal === "function") {
      if (!authDialog.open) authDialog.showModal();
    } else {
      authDialog.setAttribute("open", "");
    }
    startAuthPoll();
    var first = authDialogRoot ? authDialogRoot.querySelector("a, button, input") : null;
    if (first && first.focus) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }

  function buildAuthDialog() {
    authDialog = doc.createElement("dialog");
    authDialog.className = "il-auth-dialog";
    authDialog.id = "il-auth-dialog";
    authDialog.setAttribute("aria-label", "Sign in");
    authDialog.innerHTML =
      '<div class="il-auth-dialog-card">' +
      '<button type="button" class="il-auth-close" data-il-auth-close aria-label="Close sign in">\u00d7</button>' +
      '<div data-il-auth-dialog-root></div></div>';
    doc.body.appendChild(authDialog);
    authDialogRoot = authDialog.querySelector("[data-il-auth-dialog-root]");
    authDialog.querySelector("[data-il-auth-close]").addEventListener("click", closeAuthDialog);
    authDialog.addEventListener("click", function (ev) {
      if (ev.target === authDialog) closeAuthDialog();
    });
    authDialog.addEventListener("close", function () {
      stopAuthPoll();
      if (authInvoker && authInvoker.focus) {
        try { authInvoker.focus({ preventScroll: true }); } catch (e) { authInvoker.focus(); }
      }
      authInvoker = null;
    });
  }

  /** Sign-in entries open the modal instead of navigating away.
      The href stays as the no-JS / failure fallback. */
  function wireSignInEntries() {
    var entries = doc.querySelectorAll("[data-il-signin-entry]");
    for (var i = 0; i < entries.length; i++) {
      (function (entry) {
        entry.addEventListener("click", function (ev) {
          if (entry.getAttribute("data-il-signin-state") === "signed-in") return;
          ev.preventDefault();
          me().then(function (email) {
            if (email) {
              global.location.href = "/progress/";
              return;
            }
            var det = entry.closest ? entry.closest("details.il-menu") : null;
            if (det) det.open = false;
            openAuthDialog(entry);
          });
        });
      })(entries[i]);
    }
  }

  function buildAccountChrome() {
    ensureAuthStyles();
    /* Anchor: before the pill sign-in entry; else the app sidebar
       brand row (/noah/, /genesis/); else the pillnav controls
       cluster; else the page has no header account affordance. */
    var anchor = null;
    var pill = pillEntry();
    if (pill && pill.parentNode) {
      anchor = { parent: pill.parentNode, before: pill };
    } else {
      var sideTop = doc.querySelector(".side-top");
      if (sideTop) anchor = { parent: sideTop, before: null };
      else {
        var row = doc.querySelector(".il-pillnav__row");
        if (row && row.lastElementChild) anchor = { parent: row.lastElementChild, before: null };
      }
    }
    if (anchor) {
      acctBtn = doc.createElement("button");
      acctBtn.type = "button";
      acctBtn.className = "il-acct-btn";
      acctBtn.id = "il-acct-btn";
      acctBtn.hidden = true;
      acctBtn.setAttribute("aria-haspopup", "dialog");
      acctBtn.setAttribute("aria-expanded", "false");
      acctBtn.setAttribute("aria-controls", "il-acct-pop");
      acctBtn.setAttribute("aria-label", "Account");
      if (anchor.before) anchor.parent.insertBefore(acctBtn, anchor.before);
      else anchor.parent.appendChild(acctBtn);
      buildAccountPop();
      acctBtn.addEventListener("click", function () {
        if (acctPop.hidden) openAccountPop();
        else closeAccountPop();
      });
    }
    buildAuthDialog();
    wireSignInEntries();
    me().then(function (email) { paintAccountState(email); });
  }

  /* 2026-12-07 learn Phase 1: for SIGNED-IN users, catalog course links
     route into the learning app (learn.interstitiumlabs.dev) carrying
     the course slug; the learn dashboard's continue rail deep-links
     onward to the player. Anonymous visitors keep the apex links
     (storefront behavior unchanged). Runs where auth state already
     lives — this file's me() — and re-runs on DOM additions via a
     light observer so late-rendered catalog cards are covered. */
  function learnLinkRewrite() {
    me().then(function (email) {
      if (!email) return;
      var swap = function () {
        var as = doc.querySelectorAll('a[href^="/university/course"], a[href^="https://interstitiumlabs.dev/university/course"]');
        for (var i = 0; i < as.length; i++) {
          var href = as[i].getAttribute("href") || "";
          var m = /[?&]course=([^&]+)/.exec(href);
          if (m) as[i].setAttribute("href", "https://learn.interstitiumlabs.dev/?course=" + m[1]);
        }
      };
      swap();
      try {
        var mo = new MutationObserver(function () { swap(); });
        mo.observe(doc.body, { childList: true, subtree: true });
        setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 15000);
      } catch (e) {}
    });
  }

  function boot() {
    var nodes = doc.querySelectorAll("[data-il-auth]");
    for (var i = 0; i < nodes.length; i++) mountAuth(nodes[i]);
    gate();
    flipSignInEntries();
    if (!isAccountPage()) buildAccountChrome();
    learnLinkRewrite();
  }

  global.ILAccount = {
    me: me,
    signOut: signOut,
    getProgress: getProgress,
    putProgress: putProgress,
    syncLocalOnce: syncLocalOnce,
    readLocalMirror: readLocalMirror,
    boot: boot,
  };

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : this);
