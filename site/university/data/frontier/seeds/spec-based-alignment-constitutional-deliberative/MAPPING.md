# 3-way mapping — Spec-based alignment (Constitutional AI · Deliberative Alignment)

**Seed:** `spec-based-alignment-constitutional-deliberative` — Bai et al. arXiv:2212.08073 (2022) + Guan et al. arXiv:2412.16339 (2024, v2 2025); all verified live 2026-11-07

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the spec-based alignment family (specification as label-generator vs specification as reasoning content) that IL-23's post-training and oversight coverage presupposes but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — RLAIF as the preference-data counterpart to the post-training seed's verifiable-reward RL (arXiv:2501.12948 line): where the reward comes from when no automatic verifier exists, and what a preference model distilled from principle-based judgements is. Also the training-side instance of weak-to-strong supervision complementing the 2026-11-02 oversight seed.
- **IL-31 · AI Safety & Evaluation** — adherence measurement as an evaluation discipline: policy-retrieval accuracy (right rule cited, by ideal-response type) alongside outcome benchmarks, and the Pareto framing (jailbreak robustness *and* overrefusal reported together, never one alone) supplement IL-31's instrument coverage.
- **IL-12 · AI Engineering** — the builder's practice: write and version the behavioural specification before the dataset; expect SFT-prior and RL-refinement to contribute differently (deliberative ablations); treat spec-at-inference (system-prompt policy) as the weaker baseline the paper measured, not as equivalent to training the spec in.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers are a matched pair: same intellectual move (an explicit, readable specification replaces implicit label-encoded behaviour), opposite placement of the reasoning (training-data creation vs deployment-time deliberation), each with its own measured adherence results and stated limits. Taught together they give IL-23's learners the vocabulary — constitution, RLAIF, context distillation, spec-aware judge, policy retrieval — that frontier system cards and model specs now use without explanation. Fragment written at `module-spec-based-alignment.json` (`id: "frontier-seed-spec-based-alignment"`, `as_of: "2026-11-07"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name Constitutional AI, RLAIF, or Deliberative Alignment as mapped objectives as of 2026-11-07. Naming a specific certification would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier post-training/alignment research, complementing — not duplicating — the 2026-10-24 post-training seed (capability-side methods) and the 2026-11-02 oversight seed (control and weak supervision as evaluation frameworks): neither folds the spec-based training methods themselves. All claims rest on the two papers' own arXiv records and full texts, read this run; secondary coverage encountered in search was used as pointers only and is adopted nowhere.
