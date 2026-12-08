# 3-way mapping — Chain-of-thought prompting (Wei et al. · Kojima et al.)

**Seed:** `chain-of-thought-prompting-wei-kojima` — Wei et al. arXiv:2201.11903 (2022, v6 2023) + Kojima et al. arXiv:2205.11916 (2022, v4 2023); all verified live 2026-11-09

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the elicitation origin of the chain of thought (few-shot exemplars, then a zero-shot trigger) that IL-23's test-time-compute seed (trained reasoning) and CoT-monitorability seed (traces as oversight surface) both presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-17 · AI Agents & Automation** — agent scaffolding's root technique: intermediate steps generated before the answer as a working-memory and decomposition device, with the paper-era scale condition (~100B-class models) stated as a limit on naive transfer to small models.
- **IL-12 · AI Engineering** — the builder's elicitation practice: exemplar construction and robustness, trigger-wording as a measured variable, two-stage answer extraction plus deterministic cleansing as an evaluation contract, and elicitation method reported beside every reasoning score.
- **IL-31 · AI Safety & Evaluation** — the faithfulness caveat as an evaluation input: a fluent chain is an interpretable window, not a verified explanation (both papers' own limits; correct answers with incorrect chains measured in Wei et al.'s error analysis), feeding directly into the monitorability seed's instruments.
- **IL-16 · Machine Learning & AI Engineering** — indirect, reference only: chain-of-thought gains as an emergence-with-scale datum alongside the scaling-laws seed consumed this same run.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers are a matched pair: the first establishes that intermediate reasoning steps, demonstrated in eight exemplars, unlock multi-step reasoning in sufficiently large models and isolates why (decomposition, not verbosity, via three ablations); the second shows the demonstrations were not the essential part — one task-agnostic sentence elicits the same behaviour zero-shot, at a measured cost against the few-shot ceiling. Taught together they give IL-23's learners the vocabulary — elicitation, chain of thought, emergence threshold, answer extraction — that every reasoning-model description since uses without explanation. Fragment written at `module-cot-prompting.json` (`id: "frontier-seed-cot-prompting"`, `as_of: "2026-11-09"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name chain-of-thought prompting, Wei et al., or Kojima et al. as mapped objectives as of 2026-11-09. Naming a specific certification would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier elicitation research, complementing — not duplicating — the 2026-10-24 post-training seed (reasoning as a trained behaviour under RL), the 2026-10-30 CoT-monitorability seed (traces as an oversight instrument and its fragility), and the 2026-11-02 scalable-oversight seed: none folds the prompting origin of the chain of thought itself. All claims rest on the two papers' own arXiv records and full texts, read this run; secondary coverage encountered in research was used as pointers only and is adopted nowhere.
