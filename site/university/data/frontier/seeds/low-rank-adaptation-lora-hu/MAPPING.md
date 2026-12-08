# 3-way mapping — Low-rank adaptation: LoRA (Hu et al.)

**Seed:** `low-rank-adaptation-lora-hu` — Hu et al. arXiv:2106.09685 (2021, v2 2021); all verified live 2026-11-12

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the parameter-efficient adaptation paper that IL-23's preference-optimization seed (full-model RLHF/DPO pipelines), post-training seed, emergent-misalignment seed (narrow fine-tunes as the induction mechanism), and persona-vectors seed (fine-tuning shifts as measurements) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — low-rank reparameterisation as a training method: the intrinsic-rank hypothesis, the BA decomposition with its initialisation and α/r scaling, and the subspace/amplification analysis of ΔW against W.
- **IL-12 · AI Engineering** — the adaptation operating decision: per-task artefact size (35MB vs 350GB at GPT-3 scale), training VRAM (1.2TB → 350GB) and throughput (+25%), merge-and-switch deployment, and the adapter/prefix trade-off table (latency, sequence length, quality) for method selection.
- **IL-31 · AI Safety & Evaluation** — indirect: cheap, swappable fine-tunes change the cost structure of both adaptation auditing and adaptation misuse; recorded as a limit/cost reference only — this paper makes no safety claim and none is taught from it.
- **IL-17 · Agents & Automation** — indirect: task-switching by swapping merged low-rank modules as a serving pattern for multi-task agents; no agent method is taught from this paper.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper defines the vocabulary — low-rank adaptation, intrinsic rank of the update, mergeable reparameterisation — that modern fine-tuning practice uses without explanation, and it is unusually complete as teaching material: a method, a head-to-head efficiency/quality evaluation at four model scales, and a geometric analysis of what the learned update actually does. Fragment written at `module-lora.json` (`id: "frontier-seed-lora"`, `as_of: "2026-11-12"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name LoRA, Hu et al., or low-rank adaptation as mapped objectives as of 2026-11-12. Naming a specific certification would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier methods research, complementing — not duplicating — the 2026-11-08 preference-optimization seed (what objective the adaptation optimises; this seed is how the adaptation is parameterised), the 2026-10-24 post-training seed (full-model post-training pipelines), and the 2026-11-05 persona-vectors/subliminal seed (which surfaced a LoRA-artifact critique of subliminal learning that was NOT content-read then and is NOT adopted here — this seed folds LoRA's own paper only). All claims rest on the paper's own arXiv record and full text (v2), read this run. Secondary coverage was used as pointers only and is adopted nowhere.
