# 3-way mapping — Scaling laws (Kaplan et al. · Hoffmann et al. / Chinchilla)

**Seed:** `scaling-laws-kaplan-chinchilla` — Kaplan et al. arXiv:2001.08361 (2020) + Hoffmann et al. arXiv:2203.15556 (2022); all verified live 2026-11-09 (one URL — the Hoffmann full text — verified by browser content read after a bare-curl 404, recorded in SUMMARY.md)

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the scaling-law family (power-law loss in N/D/C; the compute-optimal frontier; the Kaplan→Hoffmann allocation reversal) that IL-23's Epoch corpus seed (forecasting, data wall), inference-economics seed (cost curves), and open-weight seed (MoE scale accounting) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — the empirical-fit discipline: power-law fitting over orders of magnitude, the parametric loss decomposition L̂ = E + A/N^α + B/D^β, IsoFLOP profiling, and schedule-matching as a fit-validity condition.
- **IL-12 · AI Engineering** — the builder's allocation decision: parameters versus tokens under a fixed training budget, training-optimal versus deployment-optimal (inference volume) accounting, and data acquisition as a budget line beside accelerator count.
- **IL-31 · AI Safety & Evaluation** — indirect, method reference only: exponent claims as auditable artefacts (fit range, protocol, validation run) — the standing check to apply when a capability forecast cites a scaling exponent.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers are a matched pair: the first establishes that language-model loss is a smooth power law in parameters, data, and compute and derives an allocation rule; the second shows the rule's data side was wrong by roughly a factor of two in exponent, diagnoses why (fixed schedule, small-model fit range), and validates the corrected frontier with a real frontier-scale run. Taught together they give IL-23's learners the vocabulary — power law, bottleneck, compute-optimal frontier, IsoFLOP, tokens-per-parameter — that every frontier training announcement since uses without explanation. Fragment written at `module-scaling-laws.json` (`id: "frontier-seed-scaling-laws"`, `as_of: "2026-11-09"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name Kaplan scaling laws, Hoffmann et al., or Chinchilla as mapped objectives as of 2026-11-09. Naming a specific certification would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier training research, complementing — not duplicating — the 2026-10-07 Epoch seed (forecasting built on scaling behaviour), the 2026-10-28 inference-economics seed (price curves descending from these fits), and the 2026-10-27 open-weight seed (release-time scale accounting): none folds the scaling-law fits themselves or the allocation reversal. All claims rest on the two papers' own arXiv records and full texts, read this run; secondary coverage encountered in research was used as pointers only and is adopted nowhere.
