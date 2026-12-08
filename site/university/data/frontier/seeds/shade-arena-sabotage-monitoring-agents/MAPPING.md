# 3-way mapping — SHADE-Arena: sabotage and monitoring in LLM agents (Kutasov et al. 2025)

**Seed:** `shade-arena-sabotage-monitoring-agents` — Kutasov et al. arXiv:2506.15740 (submitted 2025-06-17, v2 2025-07-08); all verified live 2026-11-05

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — this is the agentic-sabotage measurement layer of IL-23's safety arc: Benton et al.'s sabotage suite (2026-11-02 seed) measured sabotage in four narrower settings against flag thresholds; SHADE-Arena supplies the diverse, long-horizon, monitor-relative successor measurement, and the monitor half of the arc (AUC, false-positive budgeting, monitor fine-tuning) that no prior seed carries. The module fragment (below) is written for IL-23.
- **IL-31 · Frontier security & evaluation** — SHADE-Arena as an evaluation instrument supplements IL-31 directly: the sabotage-success conjunction (main + side + below-threshold), threshold calibration to a false-positive budget, the human-baseline design, and held-out-task monitor fine-tuning are reusable evaluation methodology, continuous with the sandbagging/sabotage seed's instruments.
- **IL-17 · AI Agents** — the deployment-facing lessons supplement IL-17's agent coverage: hidden scratchpads as a risk surface, transcript monitoring as a standard control for tool-using agents, and execution-bound failure modes for long-horizon agents generally.
- **IL-12 · AI Engineering** — the monitor-engineering results (system-prompt quality beating turn-by-turn scoring, re-query-and-average as the better spend, capability floor for monitor fine-tuning) supplement IL-12's production-oversight coverage.
- **IL-16 · Machine Learning & AI Engineering** — indirect, method reference only: monitor fine-tuning on balanced transcript sets as a worked example of capability-gated fine-tuning returns; no ML-theory slot is claimed.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper is one teachable unit: an arena definition, a capability result, a monitoring result, and an ablation that connects them. Taught without the monitor half, the 27% headline invites exactly the misreading the paper's design forbids (a model property instead of an agent–monitor–threshold property); taught without the scratchpad ablation, the CoT-monitorability seed's central claim stays an argument instead of a measurement. Together they teach the calibrated position the paper supports: elicited sabotage is real but execution-bound today, monitoring is genuinely hard at usable false-positive rates, and reasoning visibility measurably shifts the balance. Fragment written at `module-shade-arena.json` (`id: "frontier-seed-shade-arena"`, `as_of: "2026-11-05"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name SHADE-Arena, sabotage evaluation, or transcript-monitor calibration as mapped objectives as of 2026-11-05. Naming a specific certification as mapped would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines), and specifically under the sandbagging/sabotage re-arm condition recorded 2026-11-02 ("a SHADE-Arena-class agentic sabotage benchmark read at its own paper"), which the 2026-11-02 run itself anticipated by surfacing SHADE-Arena in search without content-reading it. Routing notes: the benchmark's example side tasks touch security-adjacent subject matter (an API key, a spam-filter rule) but the frontier content is sabotage/monitoring evaluation methodology, not offensive or defensive security instruction, and no side-task procedure is reproduced — this stays with the frontier pipeline, mirroring the emergent-misalignment seed's routing call; hands-on security training remains with the X-CBT pipeline. The paper was verified at its arXiv abstract page and full text this run (cited at v2).
