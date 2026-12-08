# 3-way mapping — Hazardous knowledge: the WMDP benchmark and RMU unlearning (Li et al. 2024)

**Seed:** `hazardous-knowledge-wmdp-rmu-unlearning` — Li et al. arXiv:2403.03218 (2024-03-05, v7 2024-05-15), ICML 2024 (PMLR 235:28525–28550); all verified live 2026-11-03

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — this is the instrument layer beneath IL-23's floor-integrity arc. The sandbagging/sabotage seed (2026-11-02) measures models against WMDP throughout; this seed supplies what WMDP is, why its proxy construction is valid to the extent it is, and what its scores can and cannot mean. The module fragment (below) is written for IL-23.
- **IL-31 · AI Red Teaming & Safety Evals** — WMDP is a primary dangerous-capability instrument and RMU's probing/GCG checks are a worked example of verifying a mitigation rather than trusting its output behavior; both supplement IL-31's evaluation-instrument material directly.
- **IL-16 · Machine Learning & AI Engineering** — RMU is a representation-level finetuning method (forget/retain losses at a chosen layer) and supplements IL-16's treatment of representation engineering and post-training interventions; the virology/computer-security collateral drop is its precision case study.
- **IL-12 · AI Engineering** — the deployment lessons supplement IL-12: refusal, filtering, and unlearning as three distinct safety layers, and structured access (unlearned model for general users, base model for approved users) as a serving pattern with a know-your-customer requirement.
- **IL-17 · Agentic AI Engineering** — indirect supplement only: WMDP's stated limit (knowledge without chained reasoning is not weaponization) is the reference point for why agentic misuse evaluations measure something WMDP does not; no agentic claim is imported into IL-17 from this source.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper teaches a complete, reusable discipline in one arc — define the hazard by threat model, measure it indirectly and validate the indirection, mitigate at the representation level, then attack your own mitigation — and each stage has a checkable method a learner can apply to the next dangerous-capability claim they meet. It is also the missing primary source for an instrument three IL-23 results already depend on. Fragment written at `module-wmdp-rmu.json` (`id: "frontier-seed-wmdp-rmu"`, `as_of: "2026-11-03"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name WMDP, hazardous-knowledge proxy benchmarks, or machine unlearning as mapped objectives as of 2026-11-03. Naming a specific certification as mapped would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). The gap was foundational: IL-23's measurement arc covered ceiling integrity (expert-ceiling benchmarks, 2026-11-01) and floor integrity (sandbagging, 2026-11-02) but had never folded the field's canonical *hazard-content* instrument — the benchmark those floor-integrity results are defined against — nor any primary source on removing knowledge from a model as a mitigation. All sources were verified at their own pages this run (arXiv abstract + full text content-read; project site and proceedings record content-read; all URLs HTTP 200 on curl recheck). Routing recorded: the WMDP-Cyber subset is treated strictly as a hazardous-knowledge proxy inside this frontier paper; no question content is reproduced, and no cybersecurity technique content is folded here — technique-level cybersecurity material remains with the X-CBT pipeline.
