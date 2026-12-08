# 3-way mapping — Scalable oversight: AI control and weak-to-strong generalization (Greenblatt et al. 2023 · Burns et al. 2023)

**Seed:** `scalable-oversight-ai-control-weak-to-strong` — Greenblatt et al. arXiv:2312.06942 (2023-12-12, v5 2024-07-23) + Burns et al. arXiv:2312.09390 (2023-12-14); all verified live 2026-11-02

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — this is the framework layer beneath IL-23's safety arc. Deceptive alignment (2026-10-29), scheming (2026-10-30), reward hacking (2026-11-01), and this run's sabotage seed all describe what oversight must withstand; this seed describes the two canonical oversight methods themselves. The module fragment (below) is written for IL-23.
- **IL-17 · AI Agents** — Greenblatt et al.'s protocol catalogue (trusted monitoring, deferral, trusted editing, untrusted monitoring with anti-collusion measures, shutdown on audit) is a direct supplement to IL-17's material on deploying agents built from models more capable than their reviewers, including the rule that a deployment names its control protocol.
- **IL-31 · Frontier security & evaluation** — control evaluations as a methodology (blue-team protocol versus red-team attack policy, safety and usefulness measured separately under honest and adversarial conditions) supplement IL-31's evaluation methodology, and Benton et al.'s sabotage suite — folded in this run's companion seed — explicitly builds on this framework.
- **IL-16 · Machine Learning & AI Engineering** — weak-to-strong generalization and the PGR metric supplement IL-16's treatment of supervision, finetuning, and reward modeling; the reward-modeling weakness (PGR typically ~10%) is the quantitative companion to IL-16's RLHF coverage.
- **IL-12 · AI Engineering** — the product-facing lessons: weaker-judge evaluations (human or model) should be reported with a gap analysis rather than a bare score, and agent pipelines should state safety as a measured usefulness/safety trade-off in a named testbed.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The pairing is the content. Taught alone, weak-to-strong generalization reads as optimism about supervision scaling; taught alone, AI control reads as pessimism requiring adversarial design everywhere. Taught together — same week, same asymmetry, opposite trust assumptions — they give learners the elicitation/constraint distinction that governs when each method applies, which is the judgment both papers' authors exercise and neither paper states alone. Fragment written at `module-scalable-oversight.json` (`id: "frontier-seed-scalable-oversight"`, `as_of: "2026-11-02"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name AI control, control evaluations, weak-to-strong generalization, or scalable oversight as mapped objectives as of 2026-11-02. Naming a specific certification as mapped would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). The gap was foundational and structural: after the 2026-10-29 to 2026-11-01 runs folded the behavior layer (deception, scheming, monitorability, reward gaming) and the measurement layer (expert-ceiling benchmarks), the oversight-method layer named by those very papers — control evaluations, cited as the sabotage suite's framework, and weak supervision, the premise underneath every weaker-judge evaluation — remained unfolded at its primary sources. Both papers were verified at their arXiv abstract pages and full texts this run, with no irregularities. Routing note: generic AI-governance or compliance content remains with the distill pipeline; this seed is the frontier-research treatment — two empirical methods papers — and the queue records it as such.
