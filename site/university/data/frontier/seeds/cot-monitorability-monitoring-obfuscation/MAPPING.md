# 3-way mapping — Chain-of-thought monitorability: monitoring reasoning models and the obfuscation risk (Baker et al. 2025 · Korbak et al. 2025)

**Seed:** `cot-monitorability-monitoring-obfuscation` — Baker et al. arXiv:2503.11926 (2025-03-14) + Korbak et al. arXiv:2507.11473 (2025-07-15, v2 2025-12-07); all verified live 2026-10-30

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — CoT monitorability is the oversight assumption underneath IL-23's scheming seed (consumed this same run) and deceptive-alignment seed (2026-10-29): both rest on legible reasoning as evidence. The module fragment (below) is written for IL-23 and closes that arc explicitly.
- **IL-31 · Frontier security & evaluation** — the monitor-as-evaluator design (zero-shot prompted monitor, recall/precision against a ground-truth detector, action-only baseline) is a concrete evaluation-instrument case study, and the four fragility mechanisms are a checklist for auditing any oversight claim IL-31 teaches.
- **IL-17 · AI Agents** — for agent builders: a CoT monitor over full trajectories is a deployable oversight pattern today (weaker monitor, stronger agent), and the obfuscation result constrains how that pattern may be used in training loops for agents the builder also trains.
- **IL-16 · Machine Learning & AI Engineering** — the monitorability tax and the RL-pressure mechanisms (outcome-based drift, process supervision, indirect pressure) are post-training findings that supplement IL-16 alongside the post-training/test-time-compute seed (2026-10-24); they qualify that seed's scaling story with a legibility cost.
- **IL-12 · AI Engineering** — the product-facing tradeoffs: showing reasoning to users, penalizing reasoning length for cost, and training against monitors are ordinary product decisions with a named safety price; IL-12's builders need the price list.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The empirical paper and the position paper form one teachable unit: a measured existence proof with its own failure demonstration (95% vs 60% recall; obfuscation under pressure), and the field-level synthesis that names the property, its four fragility mechanisms, and the developer obligations that follow. Neither is complete alone — the experiment without the framework invites overgeneralizing one training run; the position without the experiment is ungrounded advocacy. Fragment written at `module-cot-monitorability.json` (`id: "frontier-seed-cot-monitorability"`, `as_of: "2026-10-30"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name chain-of-thought monitorability, CoT monitoring, or obfuscated reward hacking as mapped objectives as of 2026-10-30. Naming a specific certification as mapped would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run as the designated companion to the scheming corpus, under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not yet folded). The pairing is not decorative: Schoen et al. (2025) state in their own limitations that their anti-scheming method depends on interpretable CoT and degrades as models depart from legible English reasoning, citing Korbak et al. — so the monitorability corpus is the scheming corpus's own named dependency, verified at the two primary sources both 2025 papers build on (Baker et al. is likewise cited throughout Korbak et al.). No duplication: the mechanistic-interpretability seed covers activation-level evidence, not reasoning-trace oversight; the post-training seed covers test-time compute economics, not legibility under optimization pressure. One verification irregularity is recorded rather than smoothed over: the Korbak et al. HTML full text returned 404 to a bare curl check while its abstract page returned HTTP 200 and the full text was content-read twice via browser fetch — the same class of check-method discrepancy this pipeline recorded for the RAND pages on 2026-10-29.
