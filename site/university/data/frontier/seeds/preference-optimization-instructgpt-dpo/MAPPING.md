# 3-way mapping — Preference optimization (InstructGPT / RLHF · DPO)

**Seed:** `preference-optimization-instructgpt-dpo` — Ouyang et al. arXiv:2203.02155 (2022) + Rafailov et al. arXiv:2305.18290 (2023, v3 2024); all verified live 2026-11-08

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the preference-optimization family (SFT → reward model → KL-anchored RL, and its direct reparameterisation) that IL-23's post-training seed (verifiable-reward RL), spec-based seed (RLAIF), and reward-hacking seed (formal misspecification) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — the preference-data counterpart to verifiable-reward post-training: Bradley-Terry preference modelling, reward-model training discipline (per-prompt batching against overfitting), the closed-form optimal policy under a KL constraint, and β as the drift-budget parameter.
- **IL-12 · AI Engineering** — the builder's pipeline decision: explicit reward model (inspectable, reusable for Best-of-N ranking, three training systems) versus direct optimization (one classification loss, reward folded into the policy); alignment tax as a regression suite to run after any post-training change; judge reporting (who judged, with what prompt) beside every win rate.
- **IL-31 · AI Safety & Evaluation** — preference-signal auditing as an evaluation input: labeler agreement rates, held-out-labeler generalisation checks, and the stated-preferences-of-a-specific-group caveat as the standing warning against reading preference rates as universal human values.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers are a matched pair: the first builds the complete explicit RLHF pipeline and demonstrates preference alignment beating a 100× scale disadvantage; the second proves the pipeline's RL stage can be replaced by a single classification loss over the same objective, and measures where the simplification holds. Taught together they give IL-23's learners the vocabulary — SFT, reward model, PPO-ptx, alignment tax, Bradley-Terry, implicit reward, β — that every frontier post-training description since uses without explanation. Fragment written at `module-preference-optimization.json` (`id: "frontier-seed-preference-optimization"`, `as_of: "2026-11-08"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name InstructGPT, RLHF, or DPO as mapped objectives as of 2026-11-08. Naming a specific certification would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier post-training research, complementing — not duplicating — the 2026-10-24 post-training seed (capability-side and verifiable-reward methods), the 2026-11-07 spec-based seed (specification-generated preferences), and the 2026-11-01 reward-hacking seed (the failure formalism): none folds the human-preference pipeline itself or its direct simplification. All claims rest on the two papers' own arXiv records and full texts, read this run; secondary coverage encountered in research was used as pointers only and is adopted nowhere.
