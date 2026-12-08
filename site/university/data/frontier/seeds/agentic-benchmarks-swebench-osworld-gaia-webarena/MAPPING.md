# 3-way mapping — Agentic benchmarks: SWE-bench, OSWorld, GAIA, WebArena

**Seed:** `agentic-benchmarks-swebench-osworld-gaia-webarena` — the four canonical agent-capability benchmarks (Jimenez et al. 2023; Xie et al. 2024; Mialon et al. 2023; Zhou et al. 2023), verified live 2026-10-25

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — what frontier agent capability actually measures is core frontier material. The module fragment (below) is written for IL-23.
- **IL-17 · Agentic AI Engineering** — benchmark literacy is an engineering requirement for anyone building agents: environment design, execution-based scoring, and failure modes (GUI grounding, failure recovery) map directly onto IL-17's agent-design material. Recommend this seed as the evaluation reference for IL-17.
- **IL-12 · AI Engineering** — SWE-bench's % Resolved discipline (a patch counts only when its tests pass) is the practical template for evaluating coding assistants in production tooling.
- **IL-31 · AI Red-Teaming & Safety Evals** — the four-axis reading method (realism vs. reproducibility, scoring rule, human baseline, decay/contamination) is an evaluation-audit technique; recommend as a supplement to IL-31's eval-methods material. (IL-31 is an Interstitium course, not an external certification — see (c).)
- **IL-16 · Machine Learning & AI Engineering** — GAIA's held-out design and contamination discussion supplement IL-16's benchmark-validity material, complementing the METR seed's time-horizon metric rather than duplicating it.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

Each benchmark is teachable end-to-end from primary sources: a defined environment, a counted task set, an explicit scoring rule, a human baseline (in three of four), a paper-era headline result, and author-declared limitations. Together they support a reusable skill — reading any new agentic benchmark critically — that no single paper teaches alone. Fragment written at `module-agentic-benchmarks.json` (`id: "frontier-seed-agentic-benchmarks"`, `as_of: "2026-10-25"`, ready to append). The fragment deliberately teaches the paper-era numbers *as dated history* and the design axes as the durable content; current leaderboard standings are excluded because no leaderboard carrying scores was read this run.

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name SWE-bench, OSWorld, GAIA, or WebArena as mapped objectives as of 2026-10-25. IL-17 and IL-31 are this estate's own courses, not vendor certifications; presenting them under (c) would mislabel course mappings as certification mappings. Naming an external certification would be invented alignment — rejected under the honesty rules.

## Why

Agent capability is the fastest-moving frontier claim in the field, and these four benchmarks are its primary measurement instruments — all documented in primary sources (four arXiv papers, three official sites, three official repositories) fetched and HTTP-verified this run. The seed complements the METR seed (external autonomy measurement: time horizons and RE-Bench) with the task-level benchmark layer METR's work presupposes, without duplicating it. It does not overlap the X-CBT pipeline (no cybersecurity content) or the recursive-distill pipeline (no course/textbook folding).
