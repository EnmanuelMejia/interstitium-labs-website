# 3-way mapping — In-context learning at scale: GPT-3 (Brown et al.)

**Seed:** `in-context-learning-gpt3-brown` — Brown et al. arXiv:2005.14165 (2020, v4 2020); all verified live 2026-11-11

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the in-context-learning founding paper that IL-23's chain-of-thought seed (elicitation inside the context), post-training seed (the weight-updating alternative), scaling-laws seed (the loss-curve companion), and agentic-benchmarks seed (few-shot agent evaluation) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-17 · Agents & Automation** — in-context specification as the agent's tasking mechanism: instructions and demonstrations in context, no weight updates, K bounded by the context window — the substrate every scaffolding pattern in IL-17 writes into.
- **IL-12 · AI Engineering** — the specification-route decision (fine-tune vs few-shot prompt) with its stated trade-offs, the eight-model size ladder as a capacity-planning artefact, and dev-set vs test-set reporting discipline.
- **IL-31 · AI Safety & Evaluation** — the contamination study and disclosure as an evaluation-integrity instrument: overlap search, a disclosed filtering bug, drop-or-asterisk handling, and a limitations section that names weak task families (comparison tasks at chance) beside headline scores.
- **IL-16 · Machine Learning & AI Engineering** — indirect: meta-learning / in-context learning as a forward-pass phenomenon, and the data-mixture design (quality-weighted sampling over size-proportional sampling, fuzzy deduplication) as pretraining practice.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The paper defines the vocabulary — in-context learning, zero/one/few-shot by demonstration count, meta-learning as the inner/outer-loop framing — that the rest of IL-23 uses without explanation, and it models the evaluation honesty the course teaches: an eight-size ladder instead of a single model, weak families reported at full volume, and contamination treated as part of the result. Fragment written at `module-in-context-learning-gpt3.json` (`id: "frontier-seed-in-context-learning-gpt3"`, `as_of: "2026-11-11"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name GPT-3, Brown et al., or in-context learning as mapped objectives as of 2026-11-11. Naming a specific certification would require verifying that credential's published objectives against this source, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier capability research, complementing — not duplicating — the 2026-11-09 chain-of-thought seed (prompting methods that operate on top of in-context learning), the 2026-11-09 scaling-laws seed (Kaplan et al. is this paper's reference [57] and supplies its training-allocation logic; this seed folds the downstream in-context results, not the loss fits), and the 2026-10-24 post-training seed (the gradient-update route this paper deliberately does not take). All claims rest on the paper's own arXiv record and full text, read this run; an in-source arithmetic discrepancy (80.2% §3.9.1 prose vs 80.4% Table 3.9) and the Table 2.2 weights summing to 101% as printed are recorded in the seed, not smoothed. The §3.9.4 news-generation results table was not read this run, so that result is carried only in the abstract's qualitative form. Secondary coverage was used as pointers only and is adopted nowhere.
