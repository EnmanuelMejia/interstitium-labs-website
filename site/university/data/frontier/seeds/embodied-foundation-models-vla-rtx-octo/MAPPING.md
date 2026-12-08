# 3-way mapping — Embodied foundation models (RT-2 · Open X-Embodiment / RT-X · Octo)

**Seed:** `embodied-foundation-models-vla-rtx-octo` — Brohan et al. arXiv:2307.15818 (2023) + Open X-Embodiment Collaboration et al. arXiv:2310.08864 (2023, v9 2025) + Octo Model Team arXiv:2405.12213 (2024); all verified live 2026-11-07

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the embodied frontier line (VLA models, cross-embodiment pooling, generalist policies) that IL-23 previously lacked entirely. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — transfer-by-representation (actions as tokens; dataset standardisation as the pooling mechanism) and the capacity-gates-transfer result (RT-1-X underfitting vs RT-2-X emergent-skills gain) supplement IL-16's pretraining and scaling coverage with a physical-domain case.
- **IL-17 · Agentic AI Engineering** — embodied agents as the limiting case of agency: action spaces, control frequency (1–3 Hz at 55B, ~5 Hz at 5B in RT-2), and the no-new-motions boundary are the reference limits against which agent capability claims involving physical action should be read.
- **IL-12 · AI Engineering** — serving tradeoffs for very large policies (cloud-served closed-loop control in RT-2) and Octo's finetuning contract (~100 demonstrations, single consumer GPU, adapter-style extension to new sensors/action spaces) as a worked example of adapting a foundation model to a new deployment.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The three papers form one teachable arc — representation (RT-2), data pooling (RT-X), adaptable openness (Octo) — with measured results and author-stated limits at each step. Without it, IL-23's learners meet "robot foundation model" claims with no primary-source anchor for what was actually demonstrated: manipulation policies on named robots, in trial counts in the low thousands, with semantic transfer but no new-motion learning. Fragment written at `module-vla-rtx-octo.json` (`id: "frontier-seed-vla-rtx-octo"`, `as_of: "2026-11-07"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name vision-language-action models, the Open X-Embodiment dataset, or generalist robot policies as mapped objectives as of 2026-11-07. Naming a specific certification would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17 and IL-23 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier capabilities research — the embodied counterpart to the language/agent capability arc — not course/textbook material for the distill pipeline and not a cybersecurity item for the X-CBT pipeline. All claims rest on the three papers' own arXiv records and full texts, read this run; secondary explainers encountered in search were used as pointers only and are adopted nowhere.
