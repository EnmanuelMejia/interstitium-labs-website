# 3-way mapping — Diffusion models (DDPM · Latent Diffusion)

**Seed:** `diffusion-models-ddpm-latent-diffusion` — Ho, Jain & Abbeel arXiv:2006.11239 (2020, v2) + Rombach et al. arXiv:2112.10752 (2021, v2 2022); all verified live 2026-11-08

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the diffusion model family itself (forward/reverse construction, noise prediction, latent-space move, cross-attention conditioning) that IL-23's AI-for-science seed (AlphaFold 3's diffusion module) and embodied seed (diffusion policy heads) use as components but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-16 · Machine Learning & AI Engineering** — the generative-modelling line beside the discriminative and representation material: variational bounds as training objectives, the objective-weighting lesson (exact bound → better likelihood, simplified bound → better samples), and two-stage perceptual/semantic compression as a representation-design pattern.
- **IL-12 · AI Engineering** — serving economics of iterative generation: sampling cost is sequential network evaluations, so step count, space (pixel vs latent), and compression factor belong in every cost/quality report; a frozen first-stage encoder fronting a generative backbone as a reusable-stack pattern.
- **IL-17 · Autonomous Agents & Multi-Agent Systems** — indirect, limit reference only: diffusion as the action-distribution machinery inside the embodied seed's policies is a pointer back to this seed for the underlying model family; no agent claim rests on these two papers.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers are a matched pair: the first proves a fixed noising process can be learned backwards to generate high-quality samples and finds the noise-prediction parameterisation that makes it work; the second relocates the identical process into a learned latent space and adds the conditioning interface that made it a general-purpose generator. Taught together they give IL-23's learners the vocabulary — forward/reverse process, noise schedule, simplified objective, latent diffusion, cross-attention conditioning, guidance — that frontier generative systems are described in without explanation. Fragment written at `module-diffusion-models.json` (`id: "frontier-seed-diffusion-models"`, `as_of: "2026-11-08"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name DDPM or Latent Diffusion as mapped objectives as of 2026-11-08. Naming a specific certification would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17 and IL-23 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier generative-modelling research, complementing — not duplicating — the 2026-10-26 AI-for-science seed (diffusion as a component of a structure-prediction system) and the 2026-11-07 embodied seed (diffusion as a policy head): neither folds the diffusion family itself. All claims rest on the two papers' own arXiv records and full texts, read this run; secondary coverage encountered in research was used as pointers only and is adopted nowhere.
