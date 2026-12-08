# 3-way mapping — Switch Transformers: sparse mixture of experts (Fedus, Zoph & Shazeer)

**Seed:** `switch-transformer-moe-fedus` — Fedus, Zoph & Shazeer arXiv:2101.03961 (2021, v3 2022); all verified live 2026-11-14

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the simplified-MoE paper that IL-23's open-weight releases seed (total-vs-active accounting for Llama/Qwen/DeepSeek/Kimi/gpt-oss-class models), scaling-laws seed (dense axes), and post-training seed all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — conditional computation as an architecture method: top-1 routing, expert capacity and token dropping, the f·P load-balancing loss, and parameter count as a fourth scaling axis distinct from size/data/compute.
- **IL-12 · AI Engineering** — serving and training economics: FLOPs per token set by dense dimensions plus one expert while memory/communication are set by total parameters; selective precision and expert dropout as operating techniques; distillation preserving ~30% of the sparse gain as the deployment fallback the paper actually measures.
- **IL-31 · AI Safety & Evaluation** — indirect: the paper's upstream-vs-downstream honesty (perplexity gains incompletely translating, reported in its own trillion-parameter section) as an evaluation-reading reference only — this paper makes no safety claim and none is taught from it.
- **IL-17 · Agents & Automation** — indirect: sparse expert layers as the substrate later large agent models inherit; no agent method is taught from this paper.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper defines the MoE vocabulary — expert, router, capacity factor, dropped tokens, load-balancing loss, total vs active parameters — that the open-weight and scaling seeds use without explanation, and it is complete as teaching material: a simplified method, its stability engineering, step- and time-basis scaling studies, downstream/distillation/multilingual evaluations, and a trillion-parameter design with its limits stated. Fragment written at `module-switch-moe.json` (`id: "frontier-seed-switch-moe"`, `as_of: "2026-11-14"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name Switch Transformers, Fedus et al., or mixture of experts as mapped objectives as of 2026-11-14. Naming a specific certification would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier foundations research, complementing — not duplicating — the 2026-11-09 scaling-laws seed (dense Kaplan/Hoffmann axes; this seed is the sparse fourth axis), the 2026-10-27 open-weight releases seed (2025 MoE releases accounted total-vs-active; this seed folds the 2021 paper that defines that accounting), and the 2026-11-11 Transformer seed (the dense FFN this paper replaces with a sparse layer). All claims rest on the paper's own arXiv record and full text (v3, read via the ar5iv rendering), read this run. Secondary coverage was used as pointers only and is adopted nowhere.
