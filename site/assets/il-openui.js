/* Interstitium Labs — OpenUI bridge (il-openui.js). QUEUE #141,
   bleeding-edge incorporation program (decompile-20261202-openui.md).

   Wires the OpenUI generative-UI renderer (thesysdev/openui, MIT —
   adopted as an open-source dependency, never presented as our build)
   into the flagship AI chat surface. Model replies stay plain text by
   default; a reply segment fenced as ```openui is OpenUI Lang 1.0 and
   renders through the vendored @openuidev/browser-bundle into real
   components (cards, callouts, tables, charts, follow-ups).

   Design rails:
   - LAZY: the bundle (~3.2 MB JS / ~397 KB CSS, self-hosted under
     /assets/vendor/openui/ — the flagship CSP is script-src 'self',
     so no CDN tag and no CSP change) loads only when the first
     OpenUI block appears. Ordinary pages and replies pay nothing.
   - SAFE FALLBACK: if the bundle is missing or fails, the Lang source
     renders as plain code text through the caller's formatter. Reply
     content is never lost and plain replies render exactly as before.
   - SUBSET BY PROMPT: the browser bundle's public contract exposes
     the full openuiChatLibrary only, so the flagship's approved
     component subset (COMPONENT_MAP / PROMPT_SUBSET below) is
     enforced by the system-prompt fragment in systemPrompt(), not by
     the renderer. The full generated prompt (lang-core) lands
     server-side in a follow-on increment.

   Exposes window.ILOpenUI. Vanilla JS, zero dependencies of its own,
   ES5-compatible (the vendored bundle itself is modern JS). */
(function () {
  'use strict';

  var g = window;
  if (g.ILOpenUI) return;

  var VERSION = '0.2.4';
  var BUNDLE_URL = '/assets/vendor/openui/openui-bundle.min.js';
  var STYLES_URL = '/assets/vendor/openui/openui-styles.css';
  var LOAD_TIMEOUT_MS = 20000;

  /* Flagship furniture -> OpenUI chat-library components. This is the
     registered map for the estate: generation is steered to these
     equivalents of furniture the flagship already has. */
  var COMPONENT_MAP = [
    { furniture: 'Chat reply body (paragraphs, headings, lists)',
      openui: ['TextContent', 'MarkDownRenderer', 'ListBlock', 'ListItem'] },
    { furniture: 'Follow-up nudges (noah-ai.js renderNudges)',
      openui: ['FollowUpBlock', 'FollowUpItem'] },
    { furniture: 'Notices and coach callouts',
      openui: ['Callout', 'TextCallout'] },
    { furniture: 'Content cards (course cards, cinematic cards)',
      openui: ['Card', 'CardHeader', 'OverviewCardBlock', 'OverviewCardItem',
               'SnippetCardBlock', 'SnippetCardItem'] },
    { furniture: 'Data tables (pricing, comparisons)',
      openui: ['Table', 'Col'] },
    { furniture: 'Charts (progress, analytics)',
      openui: ['BarChart', 'LineChart', 'Series', 'PieChart', 'Slice'] },
    { furniture: 'Sequences (curriculum steps, sprint steps)',
      openui: ['Steps', 'StepsItem'] },
    { furniture: 'Sections in long answers',
      openui: ['SectionBlock', 'SectionItem'] }
  ];

  /* The minimal generation subset for chat replies (prompt-enforced). */
  var PROMPT_SUBSET = ['Card', 'CardHeader', 'TextContent', 'Callout',
    'TextCallout', 'ListBlock', 'ListItem', 'FollowUpBlock', 'FollowUpItem',
    'Table', 'Col', 'BarChart', 'LineChart', 'Series', 'PieChart', 'Slice',
    'Steps', 'StepsItem', 'Separator'];

  var loadPromise = null;

  function load() {
    if (g.__OpenUI) return Promise.resolve(g.__OpenUI);
    if (loadPromise) return loadPromise;
    loadPromise = new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) { settled = true; reject(new Error('OpenUI bundle load timed out')); }
      }, LOAD_TIMEOUT_MS);
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = STYLES_URL;
      document.head.appendChild(link);
      var script = document.createElement('script');
      script.src = BUNDLE_URL;
      script.onload = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (g.__OpenUI) resolve(g.__OpenUI);
        else reject(new Error('OpenUI bundle loaded without window.__OpenUI'));
      };
      script.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error('OpenUI bundle failed to load: ' + BUNDLE_URL));
      };
      document.head.appendChild(script);
    });
    /* A failed load may be retried by a later OpenUI block. */
    loadPromise.catch(function () { loadPromise = null; });
    return loadPromise;
  }

  /* Split a reply into ordered text / openui segments on ```openui
     fences. Unclosed fence: the remainder is treated as an openui
     segment (streaming replies can end mid-block). */
  function extractBlocks(text) {
    var segments = [];
    var rest = String(text == null ? '' : text);
    var fence = /```openui[^\n]*\n/;
    var match;
    while ((match = fence.exec(rest))) {
      if (match.index > 0) segments.push({ type: 'text', value: rest.slice(0, match.index) });
      var body = rest.slice(match.index + match[0].length);
      var close = body.indexOf('```');
      if (close === -1) {
        segments.push({ type: 'openui', value: body });
        rest = '';
      } else {
        segments.push({ type: 'openui', value: body.slice(0, close) });
        rest = body.slice(close + 3);
      }
    }
    if (rest) segments.push({ type: 'text', value: rest });
    return segments;
  }

  function hasOpenUI(text) {
    return typeof text === 'string' && text.indexOf('```openui') !== -1;
  }

  /* Render one OpenUI Lang program into el. Resolves true on render,
     false on any failure (caller falls back to plain rendering). */
  function render(el, langText) {
    if (!el) return Promise.resolve(false);
    return load().then(function (api) {
      try {
        var root = el.__ilOpenuiRoot;
        if (!root) {
          root = api.createRoot(el);
          el.__ilOpenuiRoot = root;
        }
        root.render(api.React.createElement(api.Renderer, {
          response: String(langText == null ? '' : langText),
          library: api.openuiChatLibrary
        }));
        return true;
      } catch (e) {
        return false;
      }
    }).catch(function () { return false; });
  }

  function renderFallback(host, langText) {
    var pre = document.createElement('pre');
    var code = document.createElement('code');
    code.textContent = String(langText == null ? '' : langText);
    pre.appendChild(code);
    host.appendChild(pre);
  }

  /* Mixed rendering used by noah-ai.js renderReply: text segments go
     through the existing DOM-only plain formatter (unchanged behavior);
     openui segments render as components, with a code-text fallback. */
  function renderMixed(host, value, plainRenderer) {
    if (!host || !host.replaceChildren) return;
    host.replaceChildren();
    extractBlocks(value).forEach(function (segment) {
      if (!segment.value || (segment.type === 'text' && !segment.value.trim())) return;
      var box = document.createElement('div');
      host.appendChild(box);
      if (segment.type === 'text') {
        plainRenderer(box, segment.value);
      } else {
        box.className = 'il-openui-block';
        render(box, segment.value).then(function (ok) {
          if (!ok) renderFallback(box, segment.value);
        });
      }
    });
  }

  /* Interim system-prompt fragment for the flagship chat subset.
     Follow-on: replace with the lang-core generated prompt for this
     subset, added server-side to /api/ai/chat in _worker.js. */
  function systemPrompt() {
    return [
      'RICH REPLIES (OpenUI Lang 1.0): When a structured layout serves the',
      'learner better than prose — comparisons, steps, key facts, follow-up',
      'choices — include ONE fenced block in your reply:',
      '',
      '```openui',
      'root = Card([header, body])',
      '```',
      '',
      'Rules: the block is line-oriented OpenUI Lang; every line is',
      '`name = Component(args)`; the root assignment must be named `root`',
      'and be a Card. Use ONLY these components: ' + PROMPT_SUBSET.join(', ') + '.',
      'Text goes in TextContent("...") with markdown allowed inside the',
      'string. FollowUpItem entries suggest next questions. Keep prose',
      'outside the block short; when in doubt, answer in plain text only.'
    ].join('\n');
  }

  g.ILOpenUI = {
    version: VERSION,
    bundleUrl: BUNDLE_URL,
    stylesUrl: STYLES_URL,
    componentMap: COMPONENT_MAP,
    promptSubset: PROMPT_SUBSET,
    hasOpenUI: hasOpenUI,
    extractBlocks: extractBlocks,
    load: load,
    render: render,
    renderMixed: renderMixed,
    systemPrompt: systemPrompt,
    ready: function () { return !!g.__OpenUI; }
  };
})();
