# 3-way mapping — Deep Residual Learning: ResNet (He et al.)

**Seed:** `residual-learning-resnet-he` — He, Zhang, Ren & Sun arXiv:1512.03385 (2015); all verified live 2026-11-15

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the residual-learning paper that IL-23's ViT seed (ResNet/BiT baselines), CLIP seed (ResNet encoders), and diffusion seed (convolutional backbones) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — architecture method: the degradation problem as an optimisation (not overfitting) failure, the residual reformulation F(x) + x, identity vs projection shortcuts, and bottleneck blocks as a FLOPs-economics device.
- **IL-12 · AI Engineering** — depth as a priced budget: Table 1's FLOPs ladder (1.8B at 18 layers to 11.3B at 152, still below VGG-19) and the controlled plain-vs-residual comparison discipline when evaluating an architecture change.
- **IL-31 · AI Safety & Evaluation** — indirect: the constructed-solution argument and the train-error-first diagnosis (degradation visible in training error rules out overfitting) as an evaluation-reading reference only — this paper makes no safety claim and none is taught from it.
- **IL-17 · Agents & Automation** — indirect: residual backbones as the perception substrate later vision systems inherit; no agent method is taught from this paper.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper defines the residual vocabulary — degradation, residual function, shortcut connection, bottleneck block — that the ViT, CLIP, and diffusion seeds use without explanation, and it is complete as teaching material: a precisely stated optimisation failure, a one-line reformulation, controlled same-parameter comparisons, a depth ladder on two datasets, a transfer test, and its own boundary case (the 1,202-layer network). Fragment written at `module-resnet.json` (`id: "frontier-seed-resnet"`, `as_of: "2026-11-15"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name ResNet, He et al., or residual learning as mapped objectives as of 2026-11-15. Naming a specific certification would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier foundations research, complementing — not duplicating — the 2026-11-14 ViT seed (whose headline table is a comparison against ResNet-family baselines; this seed folds the paper those baselines come from), the 2026-11-12 CLIP seed (which folds ResNet encoders as one of its two vision towers), and the 2026-11-11 Transformer seed (the other great depth-enabling architecture; the Transformer block's own residual connections are a separate paper's design and are not re-taught here). All claims rest on the paper's own arXiv record and full text (read via the ar5iv rendering), read this run. Secondary coverage was used as pointers only and is adopted nowhere.
