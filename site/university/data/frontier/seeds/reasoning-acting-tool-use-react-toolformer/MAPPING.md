# 3-way mapping — Reasoning, acting, and learned tool use (Yao et al. ReAct · Schick et al. Toolformer)

**Seed:** `reasoning-acting-tool-use-react-toolformer` — Yao et al. arXiv:2210.03629 (2022) + Schick et al. arXiv:2302.04761 (2023); all verified live 2026-11-10 (verification rests on browser content reads; bare-curl batches were inconsistent this run, recorded in SUMMARY.md)

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the reason+act origin (interleaved thought/action/observation trajectories; the augmented action space) and the learned-tool-use origin (self-annotated API calls filtered by loss reduction) that IL-23's CoT-prompting seed (reasoning without acting), agentic-benchmarks seed (agents measured in environments), and prompt-injection seed (tool interaction as risk surface) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-17 · Agents & Automation** — the agent loop itself: thoughts as working memory (goal decomposition, progress tracking, exception handling), sparse reasoning in long trajectories, thought editing as a control surface, and the prompted-vs-trained agency trade-off as the course's foundational design choice.
- **IL-12 · AI Engineering** — tool integration practice: text-in/text-out API contracts, when a call is worth its cost (Toolformer's loss-reduction filter as the measurable version of that question), one-call limits and trigger thresholds as decoding policy, and failure-family selection (hallucination vs reasoning loops vs bad retrieval).
- **IL-31 · AI Safety & Evaluation** — indirect, instrument reference only: trajectory interpretability as the precondition for monitoring (the property the CoT-monitorability and SHADE-Arena seeds build on), plus both papers' stated risk/limitation sections as scope discipline.
- **IL-16 · Machine Learning & AI Engineering** — indirect, method reference only: self-supervised data generation with a loss-based filter, and fine-tuning-vs-prompting scaling behaviour (ReAct's 3,000-example fine-tuning reversal).

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers are a matched pair: ReAct establishes that a frozen model, prompted to interleave reasoning traces with actions and observations, gains grounding, interpretability, and decision-making performance that neither reasoning-only nor acting-only prompting reaches; Toolformer establishes that the same capability can be trained into a much smaller model self-supervised, by keeping only the tool calls that reduce the model's own loss. Taught together they give IL-23's learners the vocabulary — thought/action/observation, augmented action space, linearised API call, loss-filtered self-annotation — that every agent framework description since uses without explanation. Fragment written at `module-react-toolformer.json` (`id: "frontier-seed-react-toolformer"`, `as_of: "2026-11-10"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name ReAct, Toolformer, Yao et al., or Schick et al. as mapped objectives as of 2026-11-10. Naming a specific certification would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier agent-method research, complementing — not duplicating — the 2026-11-09 CoT-prompting seed (elicited reasoning with no environment), the 2026-10-25 agentic-benchmarks seed (measurement of agents, not the reason+act method), the 2026-10-28 prompt-injection seed (the risk counterpart: tool-returned text as attack surface), and the companion 2026-11-10 RAG/DPR seed (retrieval as memory — ReAct's Wikipedia actions and Toolformer's search/QA tools are the action side of that same external-knowledge pattern). All claims rest on the two papers' own arXiv records and full texts plus the ReAct project site, read this run; secondary coverage encountered in research was used as pointers only and is adopted nowhere.
