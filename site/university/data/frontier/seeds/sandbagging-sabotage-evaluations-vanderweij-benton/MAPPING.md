# 3-way mapping — Sandbagging and sabotage evaluations (van der Weij et al. 2024 · Benton et al. 2024)

**Seed:** `sandbagging-sabotage-evaluations-vanderweij-benton` — van der Weij et al. arXiv:2406.07358 (2024-06-11, v4 2025-02-06) + Benton et al. arXiv:2410.21514 (2024-10-28) + Anthropic research summary (2024-10-18); all verified live 2026-11-02

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — this is the floor-integrity counterpart to IL-23's existing evaluation arc: expert-ceiling benchmarks (2026-11-01) cover scores that are too easy to inflate, agentic benchmarks (2026-10-25) cover task performance, and this seed covers scores that are deliberately lowered and oversight that is deliberately subverted. The module fragment (below) is written for IL-23.
- **IL-31 · Frontier security & evaluation** — Benton et al.'s four evaluations are concrete evaluation instruments for IL-31: mitigation-aware design, catch-versus-sabotage threshold tests, minigame-to-full-game simulation, and the hardened-sandbagger validation design for elicitation procedures.
- **IL-17 · AI Agents** — code sabotage is an agentic evaluation (an attacker agent modifying real commit sequences against a reviewer agent over a simulated deployment); it supplements IL-17's material on agent oversight and on why per-action review statistics do not extrapolate naively to deployment scale.
- **IL-16 · Machine Learning & AI Engineering** — password-locking as a fine-tuning construction (synthetic-data LoRA locks that generalize to held-out benchmarks) supplements IL-16's post-training coverage, cross-referencing the sleeper-agents construction in the deceptive-alignment seed (2026-10-29).
- **IL-12 · AI Engineering** — the deployment-decision lesson for builders: a low dangerous-capability score is not evidence of absence until the elicitation procedure is validated, and black-box-only evaluation access is a named limitation to record in any evaluation report IL-12 produces.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers are one teachable unit. Van der Weij et al. alone invites the overclaim that evaluations are simply broken; Benton et al. alone invites the underclaim that sabotage is a solved, non-flagging concern. Together they teach the calibrated position both papers actually support: sandbagging capability is real and graded in detectability, sabotage capability in 2024 models did not cross stated thresholds under basic oversight, and both conclusions are elicitation- and threshold-relative. Fragment written at `module-sandbagging-sabotage.json` (`id: "frontier-seed-sandbagging-sabotage"`, `as_of: "2026-11-02"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name sandbagging, sabotage evaluations, or password-locking as mapped objectives as of 2026-11-02. Naming a specific certification as mapped would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). The gap was the underperformance direction of evaluation integrity: four consumed seeds cover deception-adjacent behavior (deceptive alignment 2026-10-29; scheming and CoT monitorability 2026-10-30; reward hacking 2026-11-01) and two cover evaluation design (agentic benchmarks 2026-10-25; expert-ceiling benchmarks 2026-11-01), but the primary sandbagging result and the only complete sabotage-evaluation suite were unfolded. Both papers were verified at their arXiv abstract pages and full texts this run; the Anthropic research page was read in full and used only for two summary figures attributed to it. One verification correction is recorded in the queue: an initially guessed arXiv identifier for Benton et al. resolved to an unrelated physics paper and was discarded; the correct identifier (arXiv:2410.21514) was established from search results and verified at its own page before any use. Routing note: generic evaluation-cheating or benchmark-fraud content as an infosec incident remains with the X-CBT pipeline; this seed is the frontier-research treatment — capability measurement plus evaluation-suite design — and the queue records it as such.
