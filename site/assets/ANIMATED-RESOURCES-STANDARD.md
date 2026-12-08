# Animated Resources Standard — inline animated explainers, sitewide

**Status:** Binding sitewide standard · Set by user order 2026-10-13 00:17–00:19 EDT
**Signature treatments (two, canonical):**
**A — Tracer Tour**, defined by `~/workspace/civilization-v2/KIRK-REFERENCE-DECOMPOSITION.md`;
**B — Process Build**, defined by `~/workspace/civilization-v2/KV-PROCESS-BUILD-DECOMPOSITION.md`
(user's own screen recordings, 2026-10-13 00:23–00:24 EDT) — they supersede all earlier motion assumptions.
**Component:** `il-anim` — `/assets/il-anim/il-anim.js` + `/assets/il-anim/il-anim.css`
**Generator:** `~/workspace/maintenance/animated-resources/gen_animated.py`
**Mirror of this document:** `~/workspace/goals/interstitium-labs-learning-university-build/files/ANIMATED-RESOURCES-STANDARD.md`

---

## 1. What an animated resource is

An animated resource uses exactly one of two canonical treatments, assigned by content type:

| Content | Treatment |
|---|---|
| Dense overviews — explainer sheets, cheat-sheets, comparison tables, architecture maps | **A — Tracer Tour** (§1.1) |
| Mechanisms & workflows — algorithms, protocols, pipelines, request lifecycles, auth flows, handshakes, anything with steps, state, and flow | **B — Process Build** (§1.2) |

Both share the floor: real technical content with real values, single-accent restraint,
hairline precision, silent comprehension, short loops, inline embed, reduced-motion fallback.

### 1.1 Treatment A — Tracer Tour

**One dense explainer SHEET + one luminous TRACER tour.**

1. **The sheet** — a single poster-grade page carrying a complete topic at full density:
   masthead (kicker, big title, subtitle, a stat strip of real numbers), **numbered sections**
   (I, II, III …), and — as the content warrants — equation blocks, tables, code blocks, and
   figure blocks. Nothing is summarized away; the whole concept is on the page.
2. **The tracer** — an SVG layer over the sheet whose strokes **draw themselves in reading
   order**: underlines sweep under headings, rounded boxes grow around sections, circles ring
   key blocks, highlight washes flood a section, and connector paths leap between related
   regions. Strokes accumulate, dwelling ~1 s per region; at the end of the tour the layer
   fades, resets, and the tour restarts. **Loop ≈ 20–30 s. The page never moves — light does
   the teaching.** Silent, inline, endlessly re-watchable.

### 1.2 Treatment B — Process Build

**One minimal diagram that ASSEMBLES AND RUNS a mechanism, step by step.** Reference: the
"How KV caching works" piece decomposed in `KV-PROCESS-BUILD-DECOMPOSITION.md` (~10 s loop).
Binding rules:

- **Progressive build:** elements appear in causal order; nothing is on screen before its moment.
- **Persistent state:** structures that accumulate (a cache, a queue, a ledger) stay visible and
  grow; the viewer watches *state* change, not scenes change.
- **Spotlight dimming:** the active step renders full-strength; completed/dormant elements fade
  to pale gray but remain as context.
- **Resolving numbers:** quantitative readouts animate to **real values** taken from the source's
  own worked material (e.g. attention weights that sum to 100) — numbers are content, never decoration.
- **One accent color** carries all "live" meaning; hairline connectors show flow without arrow
  clutter; clean sans typography. On dark surfaces the ground adapts, the rules do not.
- **The subtitle line teaches the invariant** and may swap mid-loop as the invariant sharpens.
- **The loop = one more iteration** of the mechanism (next token, next request, next packet):
  repetition is semantically meaningful. ~10 s per iteration, iteration counter visible.
- Under the stage, a compact explainer strip (definition + invariant, from the source) and the
  standard interactive CHECK (§2) keep the teaching floor identical to Treatment A.

### References
- **Depth floor** — the KirkDBorne handbook post (https://x.com/KirkDBorne/status/2109404214657245667):
  a complete 48-page technical handbook presented inline at full density. The bar is substance,
  not decoration: no looping logos, no 3-frame teasers, no motion around an empty summary.
- **Treatment A** — the "LLM Explained" video decomposed in `KIRK-REFERENCE-DECOMPOSITION.md`:
  annotation-as-animation over a dense poster, sequenced by the content's own reading order.
- **Treatment B** — the "How KV caching works" video decomposed in
  `KV-PROCESS-BUILD-DECOMPOSITION.md`: a diagram that builds, runs, and iterates.
- **Discipline** — the Mika standard (`~/workspace/civilization-v2/MIKA-STANDARD.md`): hairline
  precision, all-caps letter-spaced micro-labels, restrained palette, calm pacing, real data only.

## 2. The detail floor (a resource that misses any of these does not ship)

| Requirement | Floor |
|---|---|
| Numbered sections per sheet | **≥ 6**, arc: I DEFINE → II MECHANISM → III MECHANISM → IV WORKED EXAMPLE → V CHECK → VI RECAP |
| Words per content section | **≥ 45 words** (body + points + table cells combined) |
| Total words per sheet | **≥ 350** |
| Worked example | A concrete instance carried through with real values/steps from the source — never a placeholder |
| Check | ≥ 1 interactive check inside its section: real question, ≥ 3 options, one correct answer, written rationale revealed after answering |
| Density blocks | ≥ 2 of {equation, table, code, figure} per sheet, built from real source content |
| Masthead stat strip | ≥ 3 stats, all real (counts/minutes/weights taken from the source document) |
| Recap | Restates the load-bearing points from the source (cards / key points / cheatsheet) — never generic praise |
| Sourcing | Every block traceable to existing site content (course lessons, CBT domains/lessons/cheatsheets/scenarios, topics material). **Original exposition only; no invented facts, numbers, or examples; vendor claims labeled as claims.** |
| Trace tour (A) | Ordered trace targets covering **every section** (see §3), total loop 20–30 s |
| Build steps (B) | **≥ 6** build/run steps in causal order; ≥ 1 persistent store or accumulating state ledger; every readout resolves to a real value from the source; the final step leaves the mechanism's output on screen; per-iteration values supplied where the source works more than one example |
| Explainer strip (B) | Definition + invariant text under the stage, ≥ 120 words from the source, plus the standard CHECK |

## 3. Spec format (one JSON document per sheet)

```json
{
  "id": "topic-ai-ml-applied-ml-workflow",
  "title": "The Applied ML Workflow",
  "subtitle": "…",
  "kicker": "TOPICS · AI & ML — ANIMATED EXPLAINER",
  "sourceNote": "Distilled from IL-16 … as published on this site.",
  "stats": [ { "value": "48", "label": "MODULES IN COURSE" }, … ],
  "sections": [
    { "id": "s1", "numeral": "I", "kind": "define", "heading": "…",
      "blocks": [ { "t": "para", "text": "…" },
                  { "t": "points", "items": ["…"] },
                  { "t": "equation", "text": "u·v = Σ uᵢvᵢ" },
                  { "t": "table", "head": ["Term","Meaning"], "rows": [["…","…"]] },
                  { "t": "code", "text": "…" },
                  { "t": "check", "q": "…", "options": ["…"], "answer": 0, "why": "…" } ] }
  ],
  "trace": [
    { "stroke": "underline", "region": "masthead", "dwell": 900 },
    { "stroke": "box",       "region": "s1", "dwell": 700 },
    { "stroke": "path",      "from": "s1", "to": "s2", "dwell": 300 },
    { "stroke": "underline", "region": "s2", "anchor": "heading", "dwell": 600 },
    { "stroke": "circle",    "region": "s4", "anchor": "first-block", "dwell": 900 },
    { "stroke": "wash",      "region": "s4", "dwell": 800 }
  ]
}
```

- **Trace target fields:** `region` (a section id, or `"masthead"`), `stroke` ∈
  `underline | box | circle | wash | path`, optional `anchor` (`heading` | `first-block`),
  `from`/`to` for paths, `dwell` (ms the completed stroke rests before the next begins).
  Accent is the surface theme accent at runtime; a target may set `"accent": "accent2"` only
  where a surface defines a second token.
- `text` fields may use `**bold**` and line breaks only (rendered safely: HTML escaped first).
- A CBT file holds several resources: `{ "resources": [ <spec>, … ] }` (one per domain).

### Treatment B spec (same envelope, `"treatment": "process"`)

```json
{
  "id": "course-il-12-dot-product-scoring", "treatment": "process",
  "title": "How a Dot Product Scores Similarity", "kicker": "IL-12 · AI ENGINEERING — PROCESS BUILD",
  "invariant": "Alignment is a sum of pairwise products — the score accumulates term by term.",
  "stats": [ { "value": "3", "label": "TERMS" }, … ],
  "diagram": {
    "nodes": [ { "id": "u", "label": "u = [1, 2, 3]", "kind": "chip", "col": 1, "row": 1 },
               { "id": "sum", "label": "Σ pairwise products", "kind": "sum", "col": 2, "row": 1 } ],
    "stores": [ { "id": "terms", "label": "TERM LEDGER", "node": "sum" } ]
  },
  "steps": [
    { "id": "b1", "caption": "Two vectors enter — the raw material of every similarity score.",
      "add": ["u", "v"], "dwell": 1400 },
    { "id": "b2", "caption": "Multiply pairwise: 1×4 = 4 — the first term lands in the ledger.",
      "activate": ["sum"], "append": { "store": "terms", "cell": { "label": "1×4", "value": "4" } },
      "readouts": [ { "label": "RUNNING TOTAL", "value": 4 } ], "dwell": 1600 }
  ],
  "iterations": 1,
  "strip": { "define": "…", "invariant": "…" },
  "check": { "q": "…", "options": ["…"], "answer": 0, "why": "…" }
}
```

- **Step fields:** `caption` (the teaching subtitle for this step), `add` (nodes that appear),
  `activate` (nodes at full strength this step; all others dim), `flow` (`[from,to]` connector
  pulses), `append` (a cell added to a persistent store), `readouts` (label → real value the
  readout resolves to at this step), `dwell` (ms). Values are literal source values — the
  player only animates *toward* them (count/tween), never invents them.
- `iterations` = how many distinct per-iteration value sets the steps encode; the loop counter
  increments each pass and per-iteration readout sets are keyed `"i1"`, `"i2"`, … when > 1.

## 4. Player contract (the component)

- **Rendering:** the sheet renders as a poster: masthead + stat strip, then sections in a
  two-column grid on wide screens (one column on phones); WORKED EXAMPLE and CHECK sections
  may span full width. The tracer SVG overlays the sheet absolutely — **zero layout impact,
  no layout shift** (the sheet's height is its natural content height).
- **Tracer engine:** geometry is measured from the live DOM at runtime (resize-safe:
  recompute on resize, preserving tour progress). Draw-on via stroke-dash animation for
  underline/box/circle/path; opacity fade for wash. Strokes **accumulate** during a tour.
- **Controls:** play/pause; prev/next **trace step** (jump: earlier strokes appear drawn,
  later ones hide); a trace counter (`TRACE 3 / 13`) and a hairline progress bar.
  Answering the check pauses the tour until the reader resumes.
- **Pacing:** per-target draw 600–1200 ms by stroke length, dwells per spec; end-of-tour
  hold ≈ 1.5 s, fade-out ≈ 600 ms, then restart. Total loop 20–30 s.
- **Pausing:** off-screen (IntersectionObserver), hidden tab, and `prefers-reduced-motion`
  (→ no tour at all: all strokes rendered faintly at final state, sheet fully readable).
- **Degradation:** mounts ship with the sheet's sections as readable static HTML; the poster
  grid + tracer replace/upgrade it only after the spec loads and renders. If JS or the fetch
  fails, the static sheet remains — **content is never hostage to the animation**.
- **Lazy:** specs fetch only when the mount approaches the viewport. **Silent:** no audio.
  **Mobile-first:** fluid width, ≥ 44 px touch targets, body type ≥ 15 px, micro-labels 10–11 px.

### Treatment B player rules (in addition)
- Nodes render on a spec'd grid (`col`/`row`); connectors are runtime-measured SVG hairlines
  beneath the nodes. A node is invisible until its `add` step, then persists; non-active nodes
  sit at ~35% opacity (spotlight dimming). Store cells append with a brief accent flash and stay.
- Readouts **resolve**: numeric values tween to the spec'd value over ~600 ms; the state ledger
  (readout label → current value) is always visible once its first value lands.
- The caption line swaps per step (it is the subtitle that teaches the invariant); an
  `ITERATION n` counter sits in the masthead; at loop end the stage holds the final state
  ≈ 1.2 s, then rebuilds for iteration n+1.
- Controls mirror Treatment A (play/pause, prev/next **build step**, counter, progress).
  Reduced motion / no-JS: the **final state of iteration 1** rendered statically (all nodes
  present, ledger at final values) above the step list — the mechanism still reads end-to-end.

## 5. Technical envelope

- Shared assets only: `/assets/il-anim/il-anim.css` + `/assets/il-anim/il-anim.js` (flagship).
  CBT pages load them by absolute URL from `interstitiumlabs.dev` — the pattern the bootcamp
  shell already uses for shared flagship assets.
- Spec locations: topics → `/assets/il-anim/specs/topic-<slug>.json`; courses →
  `/university/data/animated/<courseId>.json`; CBTs → `./animated.json` in each bootcamp dir.
- No frameworks, no build step, no external requests. Per page: one shared CSS + one shared JS
  (cacheable) + one small lazy JSON.
- Accessibility: `role="region"` with an aria-label per resource; controls are real buttons
  with labels; check options are real buttons; focus visible; tracer SVG is `aria-hidden`.

## 6. Per-surface embedding map

| Surface | Embed | Spec source | Phase |
|---|---|---|---|
| 16 themed topics pages | Mount + static fallback before `</main>`; accent = theme `--th-accent` | Flagship module/domain mapped per theme + page hero framing | 1 |
| University course pages (`/university/course?course=…`) | Loader in `course.html` injects the sheet into `#shell-main` when a spec exists for the course id | That course's richest module (notes, worked example, quiz, cards) | 2 |
| CBT / bootcamp pages | "Animated domain explainers" section (one sheet per domain) via hook script; per-CBT `animated.json` | Each domain: summary, key points, lesson concepts/example/pitfalls/try-it, scenario check, cheatsheet recap | 3 |
| Lectures (video) & cine card previews | **Untouched** — sheets complement them: sheets teach inline in the reading flow; lectures are watch surfaces; previews are card surfaces | — | — |

## 7. Generator rules

- `gen_animated.py` builds specs **only** from content already published on the site. It never
  invents an example, number, or question: checks come from published quizzes/scenarios;
  tables from published cards/key points; stats from the source document's own counts.
- Module/domain selection is by measured richness (notes length, worked-example presence,
  quiz/scenario presence, cards) with a penalty for readiness/spine/prereq modules.
- Trace tours are generated with the sheet: underline the masthead title; then per section —
  DEFINE→box, MECHANISM→heading underline, second MECHANISM→circle on its first block,
  WORKED EXAMPLE→wash + circle on its first block, CHECK→box, RECAP→heading underline —
  with a connector `path` between consecutive section anchors. Dwells 300–1200 ms, tuned so
  the full loop lands in 20–30 s.
- The generator **validates every spec against §2** (sections, words, arc, density blocks,
  stats, trace coverage of every section, loop duration) and refuses to write a failing spec;
  failures are reported per surface, never shipped thin.
- Re-running is idempotent; spec ids are stable.
- **Treatment assignment (§1 table) is applied by the generator:** a source unit that is a
  procedure (numbered lab steps, a workflow/pipeline/handshake structure, worked iterations of
  one computation) yields a Process Build — build steps from the procedure's own steps, readouts
  from its own worked values, stores from its accumulating structures; everything else yields a
  Tracer Tour sheet. A unit that cannot supply real readout values does **not** get faked into
  Treatment B — it ships as A or is reported as a floor failure.

## 8. Rollout & verification protocol

Per phase, in order: (1) build specs + embeds locally; (2) screenshot the first surface of the
phase at desktop (1440×900) and phone portrait (390×844) — two frames (early tour / late tour)
to prove the tracer accumulates; (3) only then deploy (flagship canonical config
`~/workspace/apex-audit/.work/flagship-deploy-config-20261008.json`; cert-bootcamps config for
phase 3), serialized — never during another flagship deploy, never against the CBT build lock;
(4) live-verify with curl (spec 200, page 200, player assets 200, `/sanctions-data.js` still
404) plus a live rendered check where the surface allows.

## 9. Fast-follows (recorded, not blocking)

- Per-lesson sheets inside individual CBT lessons and per-module sheets beyond each course's
  flagship module, once phases 1–3 are proven.
- Hand-authored trace choreography for the 16 topics flagships (auto-generated tours ship first).

## 10. Addendum (2026-10-13, standards-rework program) — artifacts are born conforming

Every NEW artifact produced by the artifact system (research pages, briefings, catalogs,
and any page-like deliverable embedded in or linked from his surfaces) is built to this
standard and to the Mika bar (`~/workspace/civilization-v2/MIKA-STANDARD.md`) AT CREATION:
its charts are animated charts (build-up, resolving values, single-accent discipline) where
the data supports it, its inline explainers use Treatment A or B by content type, its
typography/palette/density conform from the first build — conformance is born, not
retrofitted. Existing artifacts are reworked under the standards-rework program's ledger
(`~/workspace/apex-audit/.work/standards-rework/LEDGER.md`, workstream W-ART).

## 11. Addendum (2026-10-19, viz-trend-adoption weekly run) — scroll beats, staged transitions, analysis multiples

Gate record: ADOPTION-LEDGER.md, rows T26-A1/A2/A3 (2026-10-19). These amend §§1–4 for
specs authored after this date; existing specs are reworked via the standards-rework queue
(W-TREND-26) and, for course/CBT content, the step-3d packet
`~/workspace/signals-adoption/incoming/2026-10-19-scroll-beats-small-multiples.md`.

### 11.1 Beat-scrollytelling variant (Treatment A/B extension)
A sheet MAY declare `beats`: an ordered list of {prose anchor, saved view} pairs. When the
reader scrolls a beat into view, the player applies its view in one staged transition
(§11.2); scrolling back reverses it. One idea per beat; the beat's focal series/element is
highlighted and all others sit muted (~35% opacity, per the §4 spotlight rule). Beats never
remove the §4 controls, and the reduced-motion / no-JS rendering remains the final state
of the last beat. Sources: ApexCharts Storyboard
(https://apexcharts.com/docs/storyboard/); Flourish scrollytelling guidance
(https://flourish.studio/blog/scrollytelling-examples/). Improves on the incumbent
time-loop: the reader, not the clock, sets the pace, and each view change is bound to the
paragraph that explains it.

### 11.2 Staged transitions with object constancy
Every chart state change (filter, regroup, rescale, chart-type morph) is a named,
multi-stage transition — e.g. group → rescale → morph — never a single interpolated tween
when an aggregation operation is involved. Data elements keep keyed identity across
states (same key = same element, color, and label before and after). Aggregate operations
(average, median, spread) receive elaborate staging; simple extremes (max/min) may use a
single stage. Source: Heer & Robertson, *Animated Transitions in Statistical Data
Graphics* (http://jheer.org/publications/2007-AnimatedTrans-InfoVis.pdf) and the staged
aggregate-transitions study
(https://www.readkong.com/page/designing-animated-transitions-to-convey-aggregate-1859835).
Generator rule (§7 addition): a spec whose trace includes a state change MUST name its
stages in the spec; the validator refuses a state change with no stage list.

### 11.3 Analysis small-multiple strip
Where a sheet's CHECK requires comparing trends or values across states, the sheet ALSO
renders its key frames side-by-side as a small-multiple strip (same scales, same accent,
hairline discipline) beneath the animated stage. The animation remains the presentation
default; the strip is the analysis surface — it is an addition, not a static replacement,
and does not weaken the NOTHING STATIC rule. Source: Robertson et al., *Effectiveness of
Animation in Trend Visualization*
(https://faculty.cc.gatech.edu/~stasko/papers/infovis08-anim.pdf); mobile replication
(https://arxiv.org/pdf/1907.03919).

## 12. Addendum (2026-10-26, viz-trend-adoption weekly run) — uncertainty as frequency: HOPs + quantile dotplots

Gate record: ADOPTION-LEDGER.md, rows T27-A1/A2 (2026-10-26). These amend §§1–4 for specs
authored after this date; existing specs are reworked via the standards-rework queue
(W-TREND-27) and, for course/CBT content, the step-3d packet
`~/workspace/signals-adoption/incoming/2026-10-26-uncertainty-frequency-framing.md`.

### 12.1 Hypothetical Outcome Plots (animated uncertainty)
Where a sheet's source carries a genuinely uncertain quantity WITH a stated distribution,
interval, or spread, the animated stage MAY render it as a hypothetical outcome plot: the
loop cycles discrete draws from that stated distribution, one draw per frame, with every
encoding (scales, labels, accent) held constant across frames — the viewer reads frequency
(how often the value lands high vs low), not a single resolved point. This EXTENDS, and does
not replace, Treatment B's resolving readouts, which remain correct for deterministic
mechanisms. Spec fields: the spec MUST name the distribution source (the published values it
draws from), the draw count, and the frame dwell; the validator refuses a HOP with no stated
distribution — inventing a spread to decorate a point value is a §7 honesty violation.
Sources: Hullman, Resnick & Adar (2015); Kale, Nguyen, Kay & Hullman, *Hypothetical Outcome
Plots Help Untrained Observers Judge Trends in Ambiguous Data*, IEEE TVCG (InfoVis 2019),
https://idl.uw.edu/papers/hops-trends; Mu Collective project summary,
https://mucollective.northwestern.edu/projects. Improves on the incumbent point+interval
summary, which invites deterministic construal error (the interval edge read as fact).

### 12.2 Quantile dotplot companion (static / analysis / fallback)
The same stated distribution ALSO renders as a quantile dotplot — default 20 dots, each dot
= 5% of the probability mass, stacked by value — in the §11.3 analysis strip and as the
reduced-motion / no-JS rendering of the §12.1 stage (replacing a density or error-bar summary
in those positions). Probability questions become counting questions. Source: Kay et al.
(2016), quantile dotplots; Mu Collective (above): lower uncertainty-estimation error and
higher decision quality than intervals/densities in experiments.

## 13. Addendum (2026-11-02, viz-trend-adoption weekly run) — countable unit charts + variable-font title emphasis

Gate record: ADOPTION-LEDGER.md, rows T28-A1/C1 (2026-11-02). These amend §§1–4 for specs
authored after this date; existing specs are reworked via the standards-rework queue
(W-TREND-28) and, for course/CBT content, the step-3d packet
`~/workspace/signals-adoption/incoming/2026-11-02-unit-charts-countable-quantities.md`.

### 13.1 Unit charts for countable quantities (frequency framing for counts, not distributions)
Where a sheet's source states a countable quantity (people, dollars, incidents, items) and
the count itself is the teaching point, the animated stage MAY render it as a unit chart:
one glyph per stated unit, glyphs building up in the source's stated order/grouping, with
the unit value named in the spec and on the sheet ("1 square = $1 billion"). This EXTENDS
§12's frequency framing from probability mass to counts; it does not replace Treatment B
resolving readouts for mechanisms or §12.1/§12.2 for distributions. Rules: (i) the glyph
count MUST equal the source's stated total divided by the stated unit value — the validator
refuses a mismatch; (ii) NO partial glyphs (choose a unit value that divides cleanly or
restate the total honestly); (iii) a legend/scale line is mandatory on the sheet, not in a
tooltip; (iv) above ~100 glyphs the unit value scales up (1 glyph = 10 / 100 / $1B), never
the glyph count. Sources: DataViz Weekly, "New Visual Data Storytelling Worth a Look"
(2026-02-06) — Washington Post scroll-driven unit chart (one square = $1 billion of tariff
revenue) and Minnesota Star Tribune dotted flow map (one dot = one person),
https://www.anychart.com/blog/2026/02/06/visual-data-storytelling/; Storytelling with Data,
"learning about unit charts" (legend/scale is critical; avoid partial symbols),
https://www.storytellingwithdata.com/blog/2021/8/24/learnings-about-unit-charts. Improves
on the incumbent aggregate readout, which resolves to a total the reader must take on
trust: the unit form makes the total countable and auditable on the sheet itself.

### 13.2 Variable-font axis emphasis for cinematic card / lecture titles
Where the rendering surface supports variable fonts, a cinematic card's or lecture's title
emphasis SHOULD be produced by interpolating a real font axis (weight first; width/slant
only where the font exposes them) on the single title text layer, instead of swapping to a
second font file or faking emphasis with scale/transform (which distorts glyph shapes).
Rules: (i) axis range and duration are spec fields; emphasis lands on the title's hook word
only, never the whole title; (ii) the static/reduced-motion rendering is the title at its
final axis value; (iii) surfaces/renderers without variable-font support keep the incumbent
treatment — this is an enhancement tier, not a requirement; (iv) no product is adopted
(§4 of the signals standard): the technique is implemented with the estate's own fonts and
renderers. Source: After Effects 26.0 (shipped 2026-01-21) animates up to eight variable
font axes per text layer — the occasion and the capability proof, not an adoption; survey
in "Motion Graphics Trends for 2026: What the Sources Show" (verified 2026-10-16),
https://artofstyleframe.com/blog/motion-graphics-trends-2026-sources/. Studio retention
claims circulating with this technique (35%/60%) are UNVERIFIED and form no part of the
gate rationale. Improves on the incumbent: true weight change without a second font file
or geometric distortion, checkable in the rendered title's glyph shapes.

## 14. Addendum (2026-11-09, viz-trend-adoption weekly run) — progressive near-history + predict-then-reveal checks

Gate record: ADOPTION-LEDGER.md, rows T29-A1/A2 (2026-11-09). These amend §§1–4 for specs
authored after this date; existing specs are reworked via the standards-rework queue
(W-TREND-29) and, for course/CBT content, the step-3d packet
`~/workspace/signals-adoption/incoming/2026-11-09-predict-then-reveal-checks.md`.

### 14.1 Progressive charts keep a near-history trail (live/progressive data only)
Where a chart's data genuinely arrives or updates progressively — live dashboards,
streaming readouts, staged loads — the current value MUST NOT silently replace its
intermediate values: each mark keeps a near-history trail, the recent intermediate values
rendered at reduced opacity behind the current value, fading with age, so the reader can
see whether the value has converged or is still swinging. Intermediate values are computed
on partial data and can mislead exactly because the incumbent form hides that they ever
differed from the final value. Spec fields: trail length (number of retained intermediates)
and fade step are named in the spec; the final/current value keeps Treatment B readout
discipline (resolves to the real number, single accent). Scope rail: this applies ONLY to
genuinely progressive data — a static or fully-loaded dataset gets no trail, and inventing
intermediate values to decorate one is a §7 honesty violation. Source: CMU Data Interaction
Group, "Studying Early Decision Making with Progressive Bar Charts",
https://dig.cmu.edu/publications/2022-dancing-bars.html — its near-history design performed
comparably to confidence-interval designs, and qualitative feedback preferred designs with
history; the study's headline accuracy figure is design-independent and forms no part of
the rationale.

### 14.2 Predict-then-reveal checks (the estimate comes before the reveal)
Where a sheet's CHECK turns on a single checkable value, quadrant, or ranking, the sheet
MAY declare a `predict` stage BEFORE the animated build/reveal: the learner records an
estimate on the sheet, the build then reveals the real value with BOTH marks rendered —
the learner's estimate and the real value, keyed per §11.2 — and the check items that
follow can reference the gap between them. This inverts the incumbent order (tour first,
check after), in which the check can only measure recall of what was just shown and no
baseline exists. Rules: (i) the estimate is recorded on-sheet only and is never transmitted;
(ii) the reveal stage MUST name both marks in its stage list — a predict stage whose reveal
shows only the real value fails validation; (iii) sheets without a single checkable
value/quadrant/ranking do not get a predict stage; (iv) post-reveal check items and scoring
are unchanged. Sources: DataViz Weekly, Oct 2026 editions — Moody's cyber-risk data story
(quiz rounds answered inside the quadrant itself),
https://www.anychart.com/blog/2026/10/23/charts-and-maps-that-stuck-with-us/; Washington
Post battlegrounds voter profile (opens with a three-question quiz),
https://medium.com/data-visualization-weekly/visualizing-data-weekly-5ba45b18d9c1.
Improves on the incumbent: the sheet gains a per-learner pre/post measurement (estimate vs
real) that a post-only check structurally cannot produce.
