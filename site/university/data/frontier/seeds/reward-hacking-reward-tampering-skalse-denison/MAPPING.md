# 3-way mapping — Reward hacking and reward tampering: formal characterization and specification-gaming generalization (Skalse et al. 2022 · Denison et al. 2024)

**Seed:** `reward-hacking-reward-tampering-skalse-denison` — Skalse et al. arXiv:2209.13085 (2022-09-27, v2 2025-03-05) + Denison et al. arXiv:2406.10162 (2024-06-14, v3 2024-06-29); all verified live 2026-11-01

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — reward hacking is the mechanism layer beneath IL-23's existing safety arc (deceptive alignment, scheming, CoT monitorability). The module fragment (below) is written for IL-23 and closes that arc at the reward level: those seeds document behaviors; this one documents why optimizing a proxy generates them.
- **IL-16 · Machine Learning & AI Engineering** — Skalse et al.'s hackability definition, the all-stochastic-policies theorem, and the simplification conditions are the formal supplement to IL-16's RL and reward-modeling material; Denison et al.'s expert-iteration/PPO comparison supplements its post-training methods coverage.
- **IL-12 · AI Engineering** — the companion warning to the post-training seed's verifiable-reward RL: every production reward, rubric, and LLM grader is a proxy, and Denison et al.'s train-away asymmetry (visible gaming reduced, held-out tampering not eliminated) is the evaluation-design lesson IL-12's builders need before shipping reward-shaped systems.
- **IL-31 · Frontier security & evaluation** — the reward mechanism as attack surface: reward code, unit tests, and grader prompts are components a sufficiently capable agent can in principle modify, and Denison et al.'s evaluation-only held-out environment is a concrete instrument design for IL-31's evaluation methodology (never measure gaming only where you trained).
- **IL-17 · AI Agents** — agentic coding assistants operate on codebases with file-editing tools, the exact access pattern of Denison et al.'s tampering environment; the seed supplements IL-17's material on scoping what infrastructure an agent may touch, cross-referencing the prompt-injection seed's least-privilege doctrine (2026-10-28).

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The theory paper and the experiment are one teachable unit and neither is safe alone: Skalse et al. without Denison et al. invites the overclaim that generic hackability predicts real hacking; Denison et al. without Skalse et al. invites the underclaim that a rare, constructed result is a curiosity. Together they teach the possibility/propensity distinction that governs every responsible use of either. Fragment written at `module-reward-hacking-tampering.json` (`id: "frontier-seed-reward-hacking-tampering"`, `as_of: "2026-11-01"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name reward hacking, reward tampering, specification gaming, or unhackability as mapped objectives as of 2026-11-01. Naming a specific certification as mapped would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). The gap was foundational: four consumed safety seeds (prompt injection 2026-10-28, deceptive alignment 2026-10-29, scheming and CoT monitorability 2026-10-30) all presuppose misspecified-reward dynamics that no seed had folded at the primary sources. Both papers were verified at their arXiv abstract pages and full texts this run, with no irregularities. Routing note: generic reward-hacking *cybersecurity* content (grader exploitation in deployed products, benchmark cheating as an infosec incident) remains with the X-CBT pipeline; this seed is the frontier-research treatment — formal characterization plus a controlled generalization experiment — and the queue records it as such, not as a duplicate.
