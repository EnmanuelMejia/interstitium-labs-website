# 3-way mapping — Bidirectional encoder pre-training: BERT (Devlin et al.)

**Seed:** `bidirectional-encoder-bert-devlin` — Devlin et al. arXiv:1810.04805 (2018, v2 2019); all verified live 2026-11-13

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the encoder-only pre-training paper that IL-23's retrieval seed (DPR's dual encoders are BERT models), in-context-learning seed (the decoder-only contrast), Transformer seed (the encoder half of the architecture), and LoRA seed (full fine-tuning as the baseline LoRA replaces) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — self-supervised pre-training objectives as a training method: masked language modelling with its 15% rate and 80/10/10 schedule, next sentence prediction, and the ablation method (task removal and the left-to-right control) that prices each objective.
- **IL-12 · AI Engineering** — the pretrain-then-fine-tune operating pattern: one pre-trained checkpoint, one added output layer per task, fine-tuning cost (at most 1 hour on a single Cloud TPU) against pre-training cost (4 days on 16–64 TPU chips), and the [CLS]/token output split for classification versus token-level services.
- **IL-31 · AI Safety & Evaluation** — indirect: the paper's controlled-comparison discipline (rebuilding the rival inside one's own regime, listing residual differences in an appendix) as an evaluation-integrity reference only — this paper makes no safety claim and none is taught from it.
- **IL-17 · Agents & Automation** — indirect: packed-pair encoding with bidirectional cross-attention as the representation substrate retrieval/agent stacks inherit; no agent method is taught from this paper.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper defines the vocabulary — bidirectional pre-training, masked LM, [CLS] aggregation, pretrain-then-fine-tune — that the retrieval, adaptation, and evaluation seeds all use without explanation, and it is unusually complete as teaching material: a method, an eleven-task evaluation, and ablations that price bidirectionality, NSP, model size, and the transfer approach separately. Fragment written at `module-bert.json` (`id: "frontier-seed-bert"`, `as_of: "2026-11-13"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name BERT, Devlin et al., or masked language modelling as mapped objectives as of 2026-11-13. Naming a specific certification would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier foundations research, complementing — not duplicating — the 2026-11-11 Transformer seed (the architecture; this seed is one pre-training regime built on its encoder), the 2026-11-11 in-context-learning seed (GPT-3's decoder-only, no-gradient-update setting; this seed is the encoder-only, full-fine-tuning counterpart), and the 2026-11-10 retrieval seed (which uses BERT encoders as components; this seed folds the paper that defines them). All claims rest on the paper's own arXiv record and full text (v2), read this run. Secondary coverage was used as pointers only and is adopted nowhere.
