# 3-way mapping — Retrieval-augmented generation (Karpukhin et al. DPR · Lewis et al. RAG)

**Seed:** `retrieval-augmented-generation-rag-dpr` — Karpukhin et al. arXiv:2004.04906 (2020) + Lewis et al. arXiv:2005.11401 (2020); all verified live 2026-11-10

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — the retrieval-augmented generation family (dual-encoder dense retrieval; parametric vs non-parametric memory; latent-document marginalisation; index hot-swapping) that IL-23's long-context seed (context use), agentic-benchmarks seed (retrieval-using agents), and prompt-injection seed (retrieved text as untrusted input) all presuppose but no prior seed folds. The module fragment (below) is written for IL-23.
- **IL-12 · AI Engineering** — the builder's retrieval stack decisions: retriever evaluation by top-k accuracy before end-to-end scoring, in-batch-negative training economics, index build/rebuild cost accounting (DPR's 8.8h embedding + 8.5h index vs Lucene's ~30 minutes), and the index as the update path for changing knowledge.
- **IL-16 · Machine Learning & AI Engineering** — metric learning for retrieval: dual encoders, decomposable similarity (dot product / MIPS / FAISS), negative-sampling design (random vs BM25-hard vs in-batch gold), and latent-variable training (marginal log-likelihood over retrieved documents).
- **IL-17 · Agents & Automation** — indirect, foundation reference only: retrieval as the agent's external-memory access pattern (the action side of that pattern is folded in the companion ReAct/Toolformer seed, 2026-11-10).
- **IL-31 · AI Safety & Evaluation** — indirect, limit reference only: provenance as inspectability (not faithfulness), and the hot-swap result as the standing warning that index control is knowledge control.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two papers are a matched pair: DPR establishes that retrieval can be learned geometry with a simple, sample-efficient recipe, and RAG shows what that retriever becomes when a generator treats its output as latent memory — including the field's canonical demonstration that a model's world knowledge can be updated by swapping an index. Taught together they give IL-23's learners the vocabulary — dual encoder, in-batch negatives, non-parametric memory, RAG-Sequence/RAG-Token, hot-swapping — that every retrieval system description since uses without explanation. Fragment written at `module-rag-dpr.json` (`id: "frontier-seed-rag-dpr"`, `as_of: "2026-11-10"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives verified this run name dense passage retrieval, RAG, Karpukhin et al., or Lewis et al. as mapped objectives as of 2026-11-10. Naming a specific certification would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-16, IL-17, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

Seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start; re-seed from primary-source-verifiable frontier threads not already owned by the X-CBT or distill pipelines). This is frontier knowledge-architecture research, complementing — not duplicating — the 2026-10-26 long-context seed (which evaluates supplied context inside a window, not learned retrieval into generation), the 2026-10-25 agentic-benchmarks seed (which measures agents that use retrieval among other tools), and the 2026-10-28 prompt-injection seed (which treats retrieved/tool-returned text as an attack surface — the risk counterpart to this seed's capability account). All claims rest on the two papers' own arXiv records and full texts, read this run; secondary coverage encountered in research was used as pointers only and is adopted nowhere.
