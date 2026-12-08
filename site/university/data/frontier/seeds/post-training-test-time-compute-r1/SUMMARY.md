# Seed summary — Post-training scaling and test-time compute: RL on verifiable rewards and DeepSeek-R1

**Slug:** `post-training-test-time-compute-r1`
**Sources (all verified live, retrieved 2026-10-24):**
- https://arxiv.org/abs/2408.03314 — Snell, Lee, Xu & Kumar, "Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters" (submitted 2024-08-06). Content verified: abstract read in full.
- https://arxiv.org/abs/2501.12948 — DeepSeek-AI, "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning" (submitted 2025-01-22; v2 revised 2026-01-04 per the arXiv listing). Content verified: abstract read in full; HTML full text read for the introduction, evaluation summary, GRPO/reward design, distillation conclusions, and the Conclusion/Limitations section (Section 5).
- https://arxiv.org/html/2501.12948v1 — the paper's HTML version (v1), read for the sections above.
- https://github.com/deepseek-ai/DeepSeek-R1 — the project's official repository (citation block confirms the arXiv identifier and title). Content verified: repository page fetched; citation read.
**Disposition:** CONSUMED — processed 2026-10-24. Backlog item #2 (post-training scaling & test-time compute).
**HTTP verification (2026-10-24):** all four URLs returned HTTP 200 on direct fetch.
**Bibliographic note:** a secondary index (SciRate, retrieved 2026-10-24) records a journal reference for this paper in *Nature*, volume 645, pages 633–638 (2025), DOI 10.1038/s41586-025-09422-z. Recorded as an index's claim, not re-verified against the journal page in this pass.

## What it is

Two linked shifts in how frontier capability is produced. First, **test-time compute** — spending more computation at inference (longer reasoning, search, verification) — was shown to scale predictably and, allocated well, to beat simply using a bigger model. Second, **post-training by reinforcement learning on verifiable rewards** turned that inference-time behavior into something trainable: DeepSeek-R1 showed reasoning emerging from pure RL and released the result as open weights with a full technical report. (All benchmark figures below are as reported by the papers, `as_of: 2026-10-24`.)

## Test-time compute, measured (Snell et al., 2024)

Snell et al. asked a precise question: given a fixed, non-trivial inference budget, how much can a model improve on a challenging prompt — and how should that budget be spent? They studied two mechanisms:

1. **Search against a verifier** — generate candidate solutions and select among them using a dense, process-based verifier reward model (a PRM, which scores intermediate reasoning steps, used with beam search rather than only final-answer selection).
2. **Adaptive revision** — update the model's distribution over responses at test time, i.e. let the model revise its own earlier attempts conditioned on the prompt and its prior output.

The central finding is that **which mechanism wins depends on prompt difficulty** — there is no single best way to spend test-time compute. Allocating the budget adaptively per prompt (a "compute-optimal" strategy) improved the efficiency of test-time compute scaling by **more than 4× compared to a best-of-N baseline**. And in a FLOPs-matched comparison, on problems where a smaller base model already succeeds at a non-trivial rate, test-time compute let the smaller model **outperform a model 14× larger**. The implication the authors draw: pretraining-vs-inference is a trade-off to be optimized per deployment, not a fixed recipe.

## Pure RL produces reasoning: DeepSeek-R1-Zero (2025)

DeepSeek-AI applied RL directly to the **DeepSeek-V3-Base** model with **no supervised fine-tuning step first** — the configuration the field had assumed would not work. Design choices verified in the paper:

- **Algorithm:** Group Relative Policy Optimization (GRPO), which drops the separate critic model and estimates the baseline from the scores of a sampled group of outputs per question.
- **Rewards are rule-based, not learned:** an accuracy reward (the final answer is checked by rule — e.g. a boxed math answer, or a compiler against predefined test cases for code) plus a format reward for placing reasoning inside designated think/answer tags. The authors explicitly avoided neural outcome/process reward models for R1-Zero because they observed such models suffer reward hacking at large RL scale and complicate the pipeline.
- **Emergence:** through RL the model developed self-verification, reflection, and long chain-of-thought behavior on its own; the paper describes an "aha moment" in training as part of this self-evolution process.
- **Headline result (paper v1):** AIME 2024 pass@1 rose from **15.6% to 71.0%** over RL training, and with majority voting reached **86.7%**, which the authors report as matching OpenAI-o1-0912.
- **Known defects:** poor readability and language mixing — the failure modes that motivated the production recipe below.

## The production recipe: DeepSeek-R1

DeepSeek-R1 keeps the RL core and wraps it in a multi-stage pipeline: (1) fine-tune the base model on a small set of **thousands of cold-start examples** (long, readable chain-of-thought); (2) reasoning-oriented RL as in R1-Zero; (3) near convergence, generate new SFT data by **rejection sampling** from the RL checkpoint, mixed with supervised data from DeepSeek-V3 for writing, factual QA, and self-cognition, and retrain the base model on it; (4) a further RL stage over prompts from all scenarios. Results reported in the paper (v1 evaluation summary; `as_of: 2026-10-24`):

- **AIME 2024:** 79.8% pass@1 — reported as slightly above OpenAI-o1-1217.
- **MATH-500:** 97.3% — reported as on par with OpenAI-o1-1217.
- **Codeforces:** 2,029 Elo — reported as above 96.3% of human participants.
- **Knowledge:** MMLU 90.8%, MMLU-Pro 84.0%, GPQA Diamond 71.5% — above DeepSeek-V3, slightly below o1-1217 on those three per the authors.
- The authors' summary claim is performance **comparable to OpenAI-o1-1217** on reasoning tasks, from an open-weight release.

## Distillation: the small-model lesson

The team generated **800K training samples** from R1 and fine-tuned six dense models — **1.5B, 7B, 8B, 14B, 32B, 70B** — built on Qwen2.5 and Llama3 bases, releasing all of them openly. Reported results include DeepSeek-R1-Distill-Qwen-32B at **72.6% on AIME 2024, 94.3% on MATH-500, and 57.2% on LiveCodeBench**. The paper's stated conclusion is two-sided: distilling a stronger teacher's reasoning patterns into a small model **outperforms running large-scale RL on the small model itself**, which demands enormous compute and may still not reach the distilled result. For practitioners this is the actionable lesson: inherit reasoning patterns first; RL-from-scratch on small models is the expensive route.

## What did not work, per the authors

- **Process reward models:** effective for reranking or guided search, but once a model-based PRM is in the RL loop it invites reward hacking, and retraining it adds overhead the authors judge not worth it.
- **Monte Carlo Tree Search:** can improve inference-time performance with a pretrained value model, but iteratively boosting the model through self-search remained, in their words' substance, an unsolved challenge in this work.
- **R1's own gaps (Section 5):** weaker than DeepSeek-V3 at function calling, multi-turn dialogue, complex role-play, and JSON output; language mixing outside Chinese/English; sensitivity to prompts, with few-shot prompting consistently *degrading* performance (the authors recommend zero-shot with an explicit output format); and limited gains on software-engineering benchmarks because long evaluation times constrained RL there.

## Why this seed matters as a pair

Snell et al. supply the *inference-side* law — difficulty-adaptive allocation of test-time compute — and DeepSeek-R1 supplies the *training-side* demonstration that the behavior test-time compute exploits (long, self-correcting reasoning) can be produced by RL on verifiable rewards without human reasoning demonstrations, then transferred to small models by distillation. Together they define the post-training era's core loop: verifiable reward → RL → emergent long reasoning → distillation → cheap deployment, with test-time budget as a controllable dial at serving time.

## Fair-use note

This summary restates the published methods, numbers, and conclusions of the sources in original prose, with every source linked and dated. No source prose is reproduced at length; direct quotation across this seed's outputs is kept well under 50 words per work. Benchmark figures are the papers' own reported results (stated evaluation settings in the papers), not independent replications, and are as-of dated 2026-10-24.
