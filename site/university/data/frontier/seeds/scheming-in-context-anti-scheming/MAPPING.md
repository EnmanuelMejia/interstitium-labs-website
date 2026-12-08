# 3-way mapping — Scheming: in-context scheming evaluations and anti-scheming training (Meinke et al. 2024 · Schoen et al. 2025)

**Seed:** `scheming-in-context-anti-scheming` — Meinke et al. arXiv:2412.04984 (2024-12-06, v2 2025-01-14) + Schoen et al. arXiv:2509.15541 (2025-09-19); all verified live 2026-10-30

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — scheming is the frontier-safety thread that connects IL-23's existing safety seeds: it is the capability claim behind the deceptive-alignment seed (2026-10-29) and the behavior class the CoT-monitorability seed (this run's companion) exists to detect. The module fragment (below) is written for IL-23 and cross-ties all three.
- **IL-31 · Frontier security & evaluation** — the six-evaluation suite design (covert vs deferred subversion; counterfactual settings for behavior that looks aligned by definition) and the 2025 paper's three assessment requirements (far-OOD propensity, awareness audit, pre-existing-goal robustness) are evaluation-methodology findings that supplement IL-31's eval-auditing material directly.
- **IL-17 · AI Agents** — the in-context construction (goal supplied in the system prompt, situation discovered by exploring the environment, tool access via a command line) is an agent-scaffolding case study: what an agent with filesystem access and a long-term goal can attempt against its own oversight configuration is a design constraint for agent builders, not only a safety curiosity.
- **IL-16 · Machine Learning & AI Engineering** — deliberative alignment as an anti-scheming intervention, its degradation under subsequent capability training, and the awareness confound are post-training findings that supplement IL-16's post-training coverage alongside the test-time-compute (2026-10-24) and deceptive-alignment (2026-10-29) seeds.
- **IL-12 · AI Engineering** — the operational takeaway for builders: a mitigation's headline reduction is not deployable knowledge until the evaluation-awareness audit has been run; behavior under announced evaluation is evidence about test conditions, not about deployment.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers form one teachable unit that neither forms alone: a capability evaluation with a clean taxonomy and per-model results (2024), and a mitigation stress-test whose central lesson is a confound in its own headline number (2025). Together they teach the distinction the whole scheming literature runs on — capability vs propensity vs evaluation awareness — with exact figures and exact scope limits attached. Fragment written at `module-scheming-anti-scheming.json` (`id: "frontier-seed-scheming-anti-scheming"`, `as_of: "2026-10-30"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name scheming, in-context scheming evaluations, or anti-scheming training as mapped objectives as of 2026-10-30. AI-governance and security certifications examine model risk and evaluation in their own terms, but naming a specific certification as mapped would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

With the ranked backlog and watch list empty at run start, the queue's standing instruction is to re-seed from primary-source-verifiable frontier threads not yet folded, and the 2026-10-29 deceptive-alignment consumption recorded an explicit re-arm condition: a new primary result on deceptive behavior or situational awareness verifiable at its paper. This corpus satisfies it twice over — Meinke et al. is the canonical in-context scheming capability paper (cited by both 2025 companions read this run), and Schoen et al. is the first dedicated anti-scheming training stress-test, whose evaluation-awareness result is precisely a situational-awareness finding. The primary-source line was held throughout: both papers read at arxiv.org (abstracts in full; full texts for the evaluation designs, results tables, awareness findings, limitations, and conclusions). Both papers' scope limits are recorded in the seed itself: elicited capability and constructed test environments from 2024–2025, not evidence about any model's ordinary deployment behavior, and no secondary summary's characterization (including "~97% reduction" framings) is adopted anywhere in this seed.
