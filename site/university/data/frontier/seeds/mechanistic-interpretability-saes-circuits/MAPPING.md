# 3-way mapping — Mechanistic interpretability: sparse autoencoders and circuit tracing

**Seed:** `mechanistic-interpretability-saes-circuits` — SAE feature extraction at production scale (Cunningham et al. 2023; Anthropic 2024; Gao et al. 2024) and circuit tracing / attribution graphs (Anthropic 2025)

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

Interpretability is the measurement-and-audit discipline behind several existing courses; this seed enriches them without duplicating their core content:

- **IL-23 · Frontier Knowledge** — the SAE-to-circuits arc is canonical state-of-the-field material for a frontier course. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — superposition, dictionary learning, and the reconstruction–sparsity trade-off are advanced representation-learning material; cite this seed in IL-16's interpretability/representations material as the production-scale worked example.
- **IL-12 · AI Engineering** — feature steering (clamping a feature to change behavior) and dead-feature/shrinkage failure modes are practical lessons for engineers who build on model internals or activation-level tooling.
- **IL-31 · AI Red-Teaming & Safety Evals** — circuit tracing's unfaithful-reasoning detection (stated chain of thought vs traced internal computation) is a concrete audit technique; recommend as a supplement to IL-31's evaluation-methods material. (IL-31 is an Interstitium course, not an external certification — see (c).)

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The method is teachable end-to-end from primary sources: a defined problem (polysemanticity from superposition), a defined instrument (the SAE, with encoder/decoder and sparsity objective), two independent scaling results at production models (Anthropic's 34M-feature Claude 3 Sonnet run; OpenAI's 16M-latent GPT-4 run), a methodological successor (circuit tracing with attribution graphs), and an unusually candid limitations record. The fragment teaches (1) why neurons are the wrong unit, (2) how an SAE is trained and what its numbers mean, (3) what the scaling runs found and cost, (4) what circuit tracing added, and (5) how to read interpretability claims critically. Fragment written at `module-mechanistic-interpretability.json` (`id: "frontier-seed-mech-interp"`, `as_of: "2026-10-24"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives cover mechanistic interpretability methods (SAEs, circuit tracing) as of 2026-10-24. IL-31 is this estate's own course, not a vendor certification, and presenting it under (c) would mislabel a course mapping as a certification mapping. Naming an external certification would be invented alignment — rejected under the honesty rules.

## Why

This is the frontier's main line of work on understanding model internals, documented entirely in primary sources (two arXiv papers, Anthropic's Transformer Circuits publication, and Anthropic's 2025 research summary) with methods, scale numbers, and limitations all stated by the authors themselves. It complements the METR seed (external capability measurement) with the internal-measurement counterpart, and it does not overlap the X-CBT pipeline (no cybersecurity chatter) or the recursive-distill pipeline (no course/textbook folding).
