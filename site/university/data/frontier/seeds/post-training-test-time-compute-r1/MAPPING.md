# 3-way mapping — Post-training scaling and test-time compute (Snell et al. 2024; DeepSeek-R1 2025)

**Seed:** `post-training-test-time-compute-r1` — test-time compute scaling laws and RL-on-verifiable-rewards post-training, anchored on DeepSeek-R1/R1-Zero and its distillation results

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

This is the operating model behind the current generation of reasoning systems; it enriches three existing courses:

- **IL-23 · Frontier Knowledge** — the post-training/test-time shift is the defining capability story of the 2024–2025 frontier. The module fragment (below) is written for IL-23.
- **IL-12 · AI Engineering** — compute-optimal test-time allocation (difficulty-adaptive budgets, verifier-guided search vs revision) is directly a serving/architecture decision: when to pay for a larger model versus more inference. Record as a recommended supplement for IL-12's inference-economics material; it pairs with the Epoch AI seed's cost-curve supplement in the same course.
- **IL-16 · Machine Learning & AI Engineering** — GRPO, rule-based verifiable rewards, cold-start SFT, rejection-sampling SFT, and distillation-vs-RL trade-offs are core modern post-training technique; cite in IL-16's post-training/RLHF material.
- **IL-17 · Agentic AI Engineering** — long self-correcting reasoning traces and verifier-guided search are the substrate agent loops are built on; recommend as background supplement for IL-17's reasoning-agent modules.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

Both halves are teachable protocols, not just news: Snell et al. give a measurable allocation law with a named baseline (best-of-N) and a quantified gain (>4× efficiency; 14× model-size equivalence under stated conditions); DeepSeek-R1 gives a complete, replicable-in-principle recipe (GRPO + rule-based rewards, cold start, rejection-sampling SFT, second RL stage, 800K-sample distillation) with reported benchmarks and an unusually explicit record of what failed (PRMs in the loop, MCTS self-search, few-shot sensitivity). The fragment teaches (1) the two test-time mechanisms and the difficulty-dependence result, (2) R1-Zero's pure-RL design and emergence result, (3) the R1 production pipeline stage by stage, (4) the distillation lesson, and (5) the declared limitations. Fragment written at `module-test-time-compute-r1.json` (`id: "frontier-seed-test-time-r1"`, `as_of: "2026-10-24"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives cover test-time compute scaling or RL post-training recipes as of 2026-10-24. Naming one would be invented alignment — rejected under the honesty rules.

## Why

Post-training is where frontier capability is now largely made, and these two papers are its primary-source anchors: one from a university/lab team measuring inference scaling under controlled conditions, one an open-weight lab publishing the full training recipe, weights, and distilled family. Both are verifiable at arXiv, neither overlaps the X-CBT pipeline (not cybersecurity chatter) nor the recursive-distill pipeline (not course folding), and the open-weight release watch (backlog #7) inherits R1 as its lineage baseline without duplicating this seed — the release-watch item tracks *subsequent* releases, while this seed teaches the method.
