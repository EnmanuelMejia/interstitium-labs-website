# 3-way mapping — Massive multitask evaluation: MMLU (Hendrycks et al.)

**Seed:** `massive-multitask-mmlu-hendrycks` — Hendrycks et al. arXiv:2009.03300 (2020, v3 2021); all verified live 2026-11-13

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the multitask benchmark that IL-23's scaling-laws seed (Chinchilla validated by an MMLU score), in-context-learning seed (GPT-3's multitask measurement), and expert-ceiling seed (whose premise is this test's later saturation) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-31 · AI Safety & Evaluation** — benchmark design as an evaluation instrument: zero/few-shot-only protocol, per-subject failure mapping, calibration reported beside accuracy, and the entropy-based exact-memorisation contamination check.
- **IL-16 · Machine Learning & AI Engineering** — evaluation methodology: split discipline (5-per-subject dev / validation / test), the fine-tuning-vs-scale comparison (UnifiedQA transfer against few-shot GPT-3), and format-sensitivity as a measured property of an evaluation.
- **IL-12 · AI Engineering** — evaluation selection practice: what a breadth benchmark can and cannot certify (no subject at expert level; lopsided profiles; miscalibration), and why a single aggregate score must not be read as competence.
- **IL-17 · Agents & Automation** — indirect: the knows-about vs knows-how (declarative vs procedural) distinction as a limit reference for knowledge-grounded agents only; no agent method is taught from this paper.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper defines the multitask-evaluation vocabulary — zero/few-shot probing of pre-trained knowledge, per-subject breadth reporting, calibration error — that the rest of IL-23's measurement arc uses without explanation, and it is complete as teaching material: a construction, a fixed protocol, results at four model scales plus a transfer baseline, and its own contamination, calibration, and intervention analyses. Fragment written at `module-mmlu.json` (`id: "frontier-seed-mmlu"`, `as_of: "2026-11-13"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name MMLU, Hendrycks et al., or multitask language understanding as mapped objectives as of 2026-11-13. The test borrows questions styled on real examinations (GRE, USMLE, professional licensing practice material), but resemblance to an examination's practice questions is not alignment with a certification's published objectives, and none is claimed. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier evaluation research, complementing — not duplicating — the 2026-11-01 expert-ceiling seed (GPQA/FrontierMath/HLE, the ceiling benchmarks built after this test; this seed is the breadth benchmark whose saturation motivates them), the 2026-10-25 agentic-benchmarks seed (task-performance environments; this seed is static knowledge probing), and the 2026-11-09 scaling-laws seed (which cites this test's score as a validation point; this seed folds the test itself). All claims rest on the paper's own arXiv record and full text (v3), read this run. No post-paper leaderboard score was read or recorded. Secondary coverage was used as pointers only and is adopted nowhere.
