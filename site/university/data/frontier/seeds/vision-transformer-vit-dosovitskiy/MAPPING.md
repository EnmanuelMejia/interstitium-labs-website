# 3-way mapping — Vision Transformer: ViT (Dosovitskiy et al.)

**Seed:** `vision-transformer-vit-dosovitskiy` — Dosovitskiy et al. arXiv:2010.11929 (2020, v2 2021); all verified live 2026-11-14

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the pure-Transformer vision paper that IL-23's CLIP seed (whose image encoder has a ViT variant), embodied seed (vision-language-action models), AI-for-science seed, and Transformer seed all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — architecture transfer as a method: patch tokenisation, constant-latent-size projection, learned position embeddings recovering 2D structure, and the inductive-bias-vs-data-scale trade priced by controlled experiments.
- **IL-12 · AI Engineering** — operating pattern: pre-train at scale, fine-tune at higher resolution with interpolated positions; accuracy reported beside pre-training cost in TPUv3-core-days, and the public-corpus (ImageNet-21k) operating point alongside the in-house-corpus (JFT-300M) one.
- **IL-31 · AI Safety & Evaluation** — indirect: the paper's controlled-comparison discipline (same-data CNN baselines, de-duplication against test sets, mean±sd over three fine-tuning runs, and its own caveat that efficiency may reflect schedule/optimiser) as an evaluation-integrity reference only — this paper makes no safety claim and none is taught from it.
- **IL-17 · Agents & Automation** — indirect: patch-sequence vision encoding as the perception substrate later agent and embodied stacks inherit; no agent method is taught from this paper.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper defines the vocabulary — patch embeddings, the classification token in vision, attention distance, hybrids — that the multimodal and embodied seeds use without explanation, and it is complete as teaching material: a minimal method, a state-of-the-art comparison with compute accounting, data-requirement and scaling studies that price its central trade, and an inspection section. Fragment written at `module-vit.json` (`id: "frontier-seed-vit"`, `as_of: "2026-11-14"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name ViT, Dosovitskiy et al., or vision transformers as mapped objectives as of 2026-11-14. Naming a specific certification would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier foundations research, complementing — not duplicating — the 2026-11-11 Transformer seed (the architecture in language; this seed is its direct application to images), the 2026-11-12 CLIP seed (contrastive image–text training, which uses a ViT variant as one encoder option; this seed folds the ViT paper itself), and the 2026-11-07 embodied seed (which uses vision encoders as components). All claims rest on the paper's own arXiv record and full text (v2), read this run. Secondary coverage was used as pointers only and is adopted nowhere.
