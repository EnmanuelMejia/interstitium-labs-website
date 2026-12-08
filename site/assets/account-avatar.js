/* =====================================================================
 * STAGED CLIENT — PD-01 avatar (Lane 3, 2026-10-21). Integrates in the
 * G3 window together with worker-avatar-snippet.js. Acceptance test:
 * PORTAL-E2E.md PA-05. Ships as docs/assets/account-avatar.js.
 *
 * Mounts:
 *   [data-il-avatar-editor]  full editor (profile section on /account/):
 *                            preview, Upload/Replace, Remove, status.
 *   [data-il-avatar-view]    read-only identity render (dashboard
 *                            header on /progress/; any other identity
 *                            surface the integrator adds the mount to).
 * Identity fallback order (truthful, designed):
 *   1. uploaded avatar  GET /api/account/avatar (200)
 *   2. OAuth photo      GET /api/me -> avatar (provider URL, if any)
 *   3. initials tile    navy/gold estate tile from display name/email
 * Client processing: center-crop square, resize to <=512x512, encode
 * WebP q0.85 (JPEG q0.88 fallback), one smaller re-encode if the blob
 * still exceeds the server's 256 KiB cap. SVG is never offered in the
 * picker and is rejected server-side regardless (PA-05 step 8).
 * ===================================================================== */
(function () {
  "use strict";

  var MAX_BYTES = 262144; /* mirrors AVATAR_MAX_BYTES in the worker snippet */
  var cacheBust = "";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function initialsFor(name, email) {
    var src = (name || "").trim();
    if (src) {
      var parts = src.split(/\s+/);
      return (parts[0].charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : "")).toUpperCase();
    }
    var local = String(email || "?").split("@")[0];
    return (local.charAt(0) || "?").toUpperCase() + (local.charAt(1) || "").toUpperCase();
  }

  function tileHTML(name, email) {
    return '<span class="il-avatar-tile" role="img" aria-label="Profile initials">' +
      esc(initialsFor(name, email)) + "</span>";
  }

  function paintInto(el, state) {
    /* state: {kind:"upload",url} | {kind:"oauth",url} | {kind:"initials",name,email} */
    if (state.kind === "initials") {
      el.innerHTML = tileHTML(state.name, state.email);
    } else {
      el.innerHTML = '<img class="il-avatar-img" src="' + esc(state.url) + '" alt="Your profile photo" width="96" height="96"/>';
    }
  }

  function resolveIdentity() {
    return fetch("/api/account/avatar" + cacheBust, { credentials: "same-origin" })
      .then(function (r) {
        if (r.status === 200) return r.blob().then(function (b) {
          return { kind: "upload", url: URL.createObjectURL(b) };
        });
        if (r.status === 401) return { kind: "signedout" };
        throw new Error("no upload");
      })
      .catch(function () {
        /* 2026-11-15 (auth-owner-dashboard, B1b): only a definitive 401
           from /api/me may resolve to signedout. A transient failure
           (5xx / network) retries once before painting signed-out, so
           one bad response can't show a signed-in user as signed out. */
        function meAttempt(isRetry) {
          return fetch("/api/me", { credentials: "same-origin" })
            .then(function (r) {
              if (r.status === 401) return null;
              return r.ok ? r.json() : Promise.reject(new Error("transient"));
            })
            .then(function (me) {
              if (!me || !me.ok) return { kind: "signedout" };
              if (me.avatar_url) return fetch("/api/account/avatar" + cacheBust, { credentials: "same-origin" })
                .then(function (r2) { return r2.ok ? r2.blob().then(function (b) { return { kind: "upload", url: URL.createObjectURL(b) }; }) : { kind: "initials", name: me.name, email: me.email }; })
                .catch(function () { return { kind: "initials", name: me.name, email: me.email }; });
              if (me.avatar) return { kind: "oauth", url: me.avatar };
              return { kind: "initials", name: me.name, email: me.email };
            })
            .catch(function () {
              if (!isRetry) return new Promise(function (res) { setTimeout(res, 1000); }).then(function () { return meAttempt(true); });
              return { kind: "signedout" };
            });
        }
        return meAttempt(false);
      });
  }

  function paintAll() {
    return resolveIdentity().then(function (state) {
      document.querySelectorAll("[data-il-avatar-view],[data-il-avatar-preview]").forEach(function (el) {
        if (state.kind === "signedout") { el.innerHTML = tileHTML("", ""); return; }
        paintInto(el, state);
      });
      return state;
    });
  }

  function encodeImage(file, maxDim, type, quality) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var side = Math.min(img.naturalWidth, img.naturalHeight);
          var sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
          var dim = Math.min(maxDim, side);
          var c = document.createElement("canvas");
          c.width = dim; c.height = dim;
          c.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, dim, dim);
          URL.revokeObjectURL(url);
          c.toBlob(function (b) { b ? resolve(b) : reject(new Error("encode_failed")); }, type, quality);
        } catch (e) { reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("not_an_image")); };
      img.src = url;
    });
  }

  function processAndUpload(file, statusEl) {
    var type = "image/webp";
    return encodeImage(file, 512, type, 0.85)
      .catch(function () { return encodeImage(file, 512, "image/jpeg", 0.88); })
      .then(function (blob) {
        if (blob.size > MAX_BYTES) return encodeImage(file, 384, blob.type || "image/jpeg", 0.8);
        return blob;
      })
      .then(function (blob) {
        if (blob.size > MAX_BYTES) throw new Error("too_large_after_resize");
        return fetch("/api/account/avatar", {
          method: "PUT", credentials: "same-origin",
          headers: { "content-type": blob.type }, body: blob,
        }).then(function (r) {
          return r.json().catch(function () { return null; }).then(function (j) {
            if (!r.ok) {
              var code = (j && j.error) || ("http_" + r.status);
              throw new Error(code);
            }
            cacheBust = "?v=" + encodeURIComponent((j && j.v) || String(Date.now()));
            return j;
          });
        });
      })
      .then(function () {
        if (statusEl) statusEl.textContent = "Photo saved. It now appears across your portal.";
        return paintAll();
      });
  }

  function wireEditor(root) {
    var input = root.querySelector("[data-il-avatar-file]");
    var removeBtn = root.querySelector("[data-il-avatar-remove]");
    var statusEl = root.querySelector("[data-il-avatar-status]");
    if (input) input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      if (/\.svg$/i.test(f.name) || f.type === "image/svg+xml") {
        if (statusEl) statusEl.textContent = "SVG files can't be used as a profile photo — please pick a photo (JPEG, PNG, or WebP).";
        input.value = "";
        return;
      }
      if (statusEl) statusEl.textContent = "Processing your photo…";
      processAndUpload(f, statusEl).catch(function (e) {
        var msg = {
          svg_not_allowed: "SVG files can't be used as a profile photo — please pick a photo instead.",
          unsupported_image_type: "That file isn't a photo we can use. Please pick a JPEG, PNG, or WebP image.",
          avatar_too_large: "That photo is too large even after resizing — please pick a smaller one.",
          too_large_after_resize: "That photo is too large even after resizing — please pick a smaller one.",
          not_an_image: "That file couldn't be read as an image.",
          unauthorized: "Please sign in first — photos attach to your account.",
        }[String(e && e.message)] || "Upload failed. Please try again.";
        if (statusEl) statusEl.textContent = msg;
      });
      input.value = "";
    });
    if (removeBtn) removeBtn.addEventListener("click", function () {
      fetch("/api/account/avatar", { method: "DELETE", credentials: "same-origin" })
        .then(function (r) {
          if (!r.ok) throw new Error("delete_failed");
          cacheBust = "?v=" + Date.now();
          if (statusEl) statusEl.textContent = "Photo removed — your initials are shown instead.";
          return paintAll();
        })
        .catch(function () { if (statusEl) statusEl.textContent = "Couldn't remove the photo. Please try again."; });
    });
  }

  function boot() {
    var editors = document.querySelectorAll("[data-il-avatar-editor]");
    var views = document.querySelectorAll("[data-il-avatar-view]");
    if (!editors.length && !views.length) return;
    editors.forEach(wireEditor);
    paintAll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
