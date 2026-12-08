# 3-way mapping — FlashAttention: IO-aware exact attention (Dao et al.)

**Seed:** `flashattention-io-aware-dao` — Dao, Fu, Ermon, Rudra & Ré arXiv:2205.14135 (2022, v2); all verified live 2026-11-15

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the IO-aware attention paper that IL-23's Transformer seed (FLOP/path-length pricing of attention), long-context seed (claimed vs effective context), and inference-economics seed (serving cost curves) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — systems method: memory-bound vs compute-bound analysis, tiling with incremental softmax, recomputation as selective checkpointing, and IO complexity Θ(N²d²M⁻¹) beside the standard Θ(Nd + N²).
- **IL-12 · AI Engineering** — training and serving economics: why wall-clock speed follows HBM accesses rather than FLOPs (75.2 vs 66.6 GFLOPs yet 7.3 vs 41.7 ms), linear memory as the enabler of longer context at fixed budget, and the hand-written-kernel engineering cost the paper states.
- **IL-31 · AI Safety & Evaluation** — indirect: the exact-vs-approximate discipline (FlashAttention changes no model output; its block-sparse extension does, and is labelled approximate) as an evaluation-reading reference only — this paper makes no safety claim and none is taught from it.
- **IL-17 · Agents & Automation** — indirect: linear-memory attention as the substrate that makes long agent contexts affordable; no agent method is taught from this paper.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper defines the IO-aware vocabulary — HBM vs SRAM, arithmetic intensity, tiling, incremental softmax, recomputation, IO complexity — that the long-context and inference-economics seeds use without explanation, and it is complete as teaching material: a hardware diagnosis, an exact algorithm with a complexity theorem and lower bound, a controlled FLOPs-vs-bytes demonstration, training/quality/benchmark evaluations, and stated engineering limits. Fragment written at `module-flashattention.json` (`id: "frontier-seed-flashattention"`, `as_of: "2026-11-15"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name FlashAttention, Dao et al., or IO-aware attention as mapped objectives as of 2026-11-15. Naming a specific certification would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier systems research, complementing — not duplicating — the 2026-11-11 Transformer seed (which folds the attention mechanism and its Table 1 complexity accounting; this seed folds the paper that re-prices that mechanism in memory movement), the 2026-10-26 long-context seed (which measures effective context behaviour; this seed folds the memory result that makes long contexts affordable), and the 2026-10-28 inference-economics seed (which tracks price-per-result curves; this seed is one of the kernel-level causes underneath them). All claims rest on the paper's own arXiv record and full text (v2), read this run. Secondary coverage was used as pointers only and is adopted nowhere.
