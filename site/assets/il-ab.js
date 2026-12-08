/**
 * Interstitium Labs — ULTRACODE A/B helper (STAGED, not deployed)
 * Extends the existing il-analytics.js pattern; does not replace it.
 *
 * API: window.ILUltraAB
 *   assign(expId, variants)          -> sticky variant (delegates to ILAnalytics.assignVariant)
 *   apply()                          -> [data-il-ab="<expId>"] + [data-il-ab-b] text swaps
 *   convert(expId, name, props)      -> track(name, {exp, variant, ...props})
 *   readout(expId, conversionNames)  -> { object, markdown } aggregated from ILAnalytics.getBuffer()
 *
 * Stores: localStorage "il.exp.v1" (shared with il-analytics) + "il.analytics.v1" buffer.
 * Degrades gracefully: with ILAnalytics absent, assign() writes the same il.exp.v1
 * store itself and convert()/readout() fall back to a local no-op / empty buffer.
 * Vanilla ES5 style, mirroring il-analytics.js (var, IIFE, "use strict").
 */
(function (global) {
  "use strict";

  var EXP_KEY = "il.exp.v1";
  var BUF_KEY = "il.analytics.v1";

  function hasAnalytics() {
    return !!(global.ILAnalytics &&
      typeof global.ILAnalytics.track === "function");
  }

  function track(name, props) {
    if (hasAnalytics()) return global.ILAnalytics.track(name, props);
    return null; // no-op shim — never throw when analytics is absent
  }

  function getBuffer() {
    if (global.ILAnalytics && typeof global.ILAnalytics.getBuffer === "function") {
      try { return global.ILAnalytics.getBuffer() || []; } catch (e) {}
    }
    try {
      var raw = global.localStorage.getItem(BUF_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }

  function getStore() {
    if (global.ILAnalytics && typeof global.ILAnalytics.getExperiments === "function") {
      try { return global.ILAnalytics.getExperiments() || {}; } catch (e) {}
    }
    try {
      var raw = global.localStorage.getItem(EXP_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function assign(expId, variants) {
    if (!expId) return null;
    if (global.ILAnalytics && typeof global.ILAnalytics.assignVariant === "function") {
      return global.ILAnalytics.assignVariant(expId, variants);
    }
    // Fallback: identical semantics to il-analytics assignVariant.
    var list = variants && variants.length ? variants : ["A", "B"];
    var store = getStore();
    if (store[expId] && list.indexOf(store[expId]) >= 0) return store[expId];
    var pick = list[Math.floor(Math.random() * list.length)];
    store[expId] = pick;
    try { global.localStorage.setItem(EXP_KEY, JSON.stringify(store)); } catch (e) {}
    track("exp_assign", { exp: expId, variant: pick });
    return pick;
  }

  function variantOf(expId) {
    var store = getStore();
    return store[expId] || null;
  }

  /**
   * Mirrors il-analytics applyCTAExperiments semantics:
   * nodes carry [data-il-ab="<expId>"]; the assigned variant is stamped as
   * data-il-variant; when the variant is "B" and the node has no child
   * elements, its text is swapped to [data-il-ab-b] (fallback "B" copy kept
   * explicit in markup — no invented default marketing copy here).
   * Optional per-node variant list: [data-il-ab-variants="A,B,C"].
   */
  function applyOne(expId) {
    if (!global.document || !global.document.querySelectorAll) return null;
    var nodes = global.document.querySelectorAll('[data-il-ab="' + expId + '"]');
    if (!nodes.length) return variantOf(expId);
    var variants = null;
    var raw = nodes[0].getAttribute("data-il-ab-variants");
    if (raw) variants = raw.split(",").map(function (s) { return s.replace(/^\s+|\s+$/g, ""); }).filter(Boolean);
    var variant = assign(expId, variants || ["A", "B"]);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute("data-il-variant", variant);
      nodes[i].setAttribute("data-il-ab-active", variant);
      if (variant === "B" && nodes[i].childElementCount === 0) {
        var bText = nodes[i].getAttribute("data-il-ab-b");
        if (bText) nodes[i].textContent = bText;
      }
    }
    return variant;
  }

  function apply(expIds) {
    var out = {};
    var ids = expIds && expIds.length ? expIds : null;
    if (!ids) {
      ids = [];
      if (global.document && global.document.querySelectorAll) {
        var all = global.document.querySelectorAll("[data-il-ab]");
        for (var i = 0; i < all.length; i++) {
          var id = all[i].getAttribute("data-il-ab");
          if (id && ids.indexOf(id) < 0) ids.push(id);
        }
      }
    }
    for (var j = 0; j < ids.length; j++) out[ids[j]] = applyOne(ids[j]);
    return out;
  }

  function convert(expId, name, props) {
    if (!name) return null;
    var merged = {};
    var k;
    if (props && typeof props === "object") {
      for (k in props) { if (Object.prototype.hasOwnProperty.call(props, k)) merged[k] = props[k]; }
    }
    merged.exp = expId || null;
    merged.variant = expId ? (variantOf(expId) || assign(expId)) : null;
    return track(name, merged);
  }

  /**
   * Aggregates the analytics buffer into per-variant exposures/conversions.
   * Exposure = an "exp_assign" event for expId (variant in props.variant).
   * Conversion = any event whose name is in conversionNames and whose
   * props.exp === expId (variant in props.variant). Events written by
   * convert() satisfy this by construction; ultra_cta_click events tagged
   * with {exp, variant} via convert() are counted the same way.
   * Returns { object: {...}, markdown: "..." } — markdown is formatted for
   * pasting into the ads/FIRE-CHECKLIST QA log.
   */
  function readout(expId, conversionNames) {
    var names = conversionNames && conversionNames.length ? conversionNames : [];
    var buf = getBuffer();
    var byVariant = {};
    function bucket(v) {
      if (!byVariant[v]) byVariant[v] = { variant: v, exposures: 0, conversions: {}, totalConversions: 0 };
      return byVariant[v];
    }
    for (var i = 0; i < buf.length; i++) {
      var evt = buf[i] || {};
      var props = evt.props || {};
      if (evt.n === "exp_assign" && props.exp === expId && props.variant) {
        bucket(String(props.variant)).exposures += 1;
      }
      if (props.exp === expId && props.variant && names.indexOf(evt.n) >= 0) {
        var b = bucket(String(props.variant));
        b.conversions[evt.n] = (b.conversions[evt.n] || 0) + 1;
        b.totalConversions += 1;
      }
    }
    var variants = Object.keys(byVariant).sort();
    var rows = [];
    for (var j = 0; j < variants.length; j++) {
      var r = byVariant[variants[j]];
      var rate = r.exposures > 0 ? r.totalConversions / r.exposures : 0;
      rows.push({
        variant: r.variant,
        exposures: r.exposures,
        conversions: r.totalConversions,
        byName: r.conversions,
        rate: rate,
        ratePct: (rate * 100).toFixed(2) + "%"
      });
    }
    var obj = {
      exp: expId,
      conversionNames: names.slice(),
      bufferEvents: buf.length,
      generatedAt: new Date().toISOString(),
      variants: rows
    };
    var lines = [];
    lines.push("### A/B readout — `" + expId + "`");
    lines.push("");
    lines.push("Conversions tracked: " + (names.length ? names.map(function (n) { return "`" + n + "`"; }).join(", ") : "(none specified)") + " · Buffer events: " + buf.length + " · Generated: " + obj.generatedAt);
    lines.push("");
    lines.push("| Variant | Exposures (exp_assign) | Conversions | Rate |");
    lines.push("|---|---|---|---|");
    if (!rows.length) {
      lines.push("| — | 0 | 0 | — |");
    } else {
      for (var m = 0; m < rows.length; m++) {
        lines.push("| " + rows[m].variant + " | " + rows[m].exposures + " | " + rows[m].conversions + " | " + rows[m].ratePct + " |");
      }
    }
    lines.push("");
    lines.push("Note: exposures count `exp_assign` events in the local buffer (`il.analytics.v1`, capped by analytics config) — a QA/local readout, not a server-side experiment report.");
    obj.markdown = lines.join("\n");
    return { object: obj, markdown: obj.markdown };
  }

  global.ILUltraAB = {
    assign: assign,
    apply: apply,
    applyOne: applyOne,
    convert: convert,
    readout: readout,
    variantOf: variantOf,
    getBuffer: getBuffer
  };
})(typeof window !== "undefined" ? window : this);
