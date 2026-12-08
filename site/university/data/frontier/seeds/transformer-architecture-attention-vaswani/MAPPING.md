# 3-way mapping — The Transformer architecture (Vaswani et al.)

**Seed:** `transformer-architecture-attention-vaswani` — Vaswani et al. arXiv:1706.03762 (2017, v7 2023); all verified live 2026-11-11

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the architecture founding paper that every prior IL-23 seed presupposes: scaling laws fit Transformer training runs, post-training and preference optimization modify Transformer policies, mechanistic interpretability dissects attention heads and residual streams, retrieval and agent systems are Transformer models with external memory and tools. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — the architecture core itself: scaled dot-product and multi-head attention, encoder/decoder stacks, residual + layer-norm sub-layer wrapping, position-wise feed-forward layers, positional encoding, and the Table 1 complexity / sequential-operations / path-length comparison against recurrent and convolutional layers.
- **IL-12 · AI Engineering** — architecture cost accounting as an engineering habit: per-layer complexity beside every design claim, training-cost reporting in FLOPs with the estimation method stated, checkpoint averaging and beam-search decoding settings as part of a result's reproducibility record.
- **IL-17 · Agents & Automation** — indirect, foundation reference only: the decoder's autoregressive, masked generation is the action-generation mechanism agent scaffolding later wraps; no agent method is folded here.
- **IL-31 · AI Safety & Evaluation** — indirect, limit reference only: the appendix attention visualisations as the standing caution that attention patterns are inspection examples, not faithfulness evidence.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

This is the single most presupposed paper in IL-23: its vocabulary — query/key/value, multi-head attention, residual stream shape, positional encoding, autoregressive masking — is used without definition in nearly every other seed. Taught on its own terms it gives learners the founding trade (constant dependency path and parallel computation for quadratic sequence cost), the exact base and big configurations, and the paper's own ablation discipline. Fragment written at `module-transformer-architecture.json` (`id: "frontier-seed-transformer-architecture"`, `as_of: "2026-11-11"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name the Transformer paper, Vaswani et al., or scaled dot-product attention as mapped objectives as of 2026-11-11. Naming a specific certification would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier architecture research, complementing — not duplicating — the 2026-11-09 scaling-laws seed (which fits loss curves over Transformer training without teaching the architecture), the 2026-10-24 mechanistic-interpretability seed (which analyses trained Transformers' internals), and the 2026-11-10 RAG/ReAct seeds (which use Transformer generators and reasoners as components). All claims rest on the paper's own arXiv record and full text, read this run; an in-source BLEU discrepancy (41.8 abstract/Table 2 vs 41.0 §6.1 prose for English–French big) is recorded in the seed, not smoothed. Secondary coverage was used as pointers only and is adopted nowhere.
