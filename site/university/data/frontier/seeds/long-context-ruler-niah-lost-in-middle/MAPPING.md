# 3-way mapping — Long-context frontier: NIAH, Lost in the Middle, RULER

**Seed:** `long-context-ruler-niah-lost-in-middle` — Kamradt's Needle In A Haystack (2023), Liu et al. "Lost in the Middle" (arXiv:2307.03172, 2023), Hsieh et al. RULER (arXiv:2404.06654, 2024) + official repositories, verified live 2026-10-26

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — claimed-vs-effective context length is core frontier literacy. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — RULER's synthetic-benchmark design (controllable length/complexity, minimal parametric-knowledge reliance) and the position-bias protocol supplement IL-16's benchmark-validity material, complementing the agentic-benchmarks seed rather than duplicating it (that seed covers agent task benchmarks; this one covers context-length measurement specifically).
- **IL-12 · AI Engineering** — effective context length is a production input: chunking, retrieval augmentation, and prompt-layout decisions (what goes at the edges vs. the middle) all price in the gap between claimed and usable context.
- **IL-17 · Agentic AI Engineering** — agents live or die on long-horizon context use; variable-tracking (multi-hop tracing) failure is the benchmark analogue of an agent losing a binding across a long trace.
- **IL-31 · AI Red-Teaming & Safety Evals** — the claimed→effective conversion (threshold anchored at short context, swept across task categories) is an evaluation-audit technique for vendor context claims. (IL-31 is an Interstitium course, not an external certification — see (c).)

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The three sources form a complete, teachable arc — probe, bias study, benchmark suite — each with a defined protocol and stated findings, all from primary sources. Together they teach a reusable skill (auditing any context-length claim) that no single source teaches alone. Fragment written at `module-long-context-ruler.json` (`id: "frontier-seed-long-context-ruler"`, `as_of: "2026-10-26"`, ready to append). The fragment deliberately teaches the paper-era findings as dated history and excludes the RULER repository's later author-submitted scores, which are not paper results.

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name NIAH, RULER, or Lost in the Middle as mapped objectives as of 2026-10-26. IL-17 and IL-31 are this estate's own courses, not vendor certifications; presenting them under (c) would mislabel course mappings as certification mappings. Naming an external certification would be invented alignment — rejected under the honesty rules.

## Why

Long-context claims are the fastest-decaying numbers in vendor marketing, and backlog item #2 existed precisely to give IL-23 a dated, primary-source anchor for them. Every performance characterisation here traces to the 2023–2024 papers or the official repositories, fetched and content-read this run; current 1M-context claims were deliberately not adopted because no primary evaluation for them was read. The seed does not overlap the X-CBT pipeline (no cybersecurity content) or the recursive-distill pipeline (no course/textbook folding).
