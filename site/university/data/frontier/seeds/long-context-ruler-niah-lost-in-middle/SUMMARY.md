# Seed summary — Long-context frontier: NIAH, Lost in the Middle, RULER

**Slug:** `long-context-ruler-niah-lost-in-middle`
**Sources (all verified live, retrieved 2026-10-26; every URL below was content-read this run):**
- https://github.com/gkamradt/needle-in-a-haystack — Greg Kamradt's Needle In A Haystack repository (created 2023-11-11; canonical repo, reached via the original LLMTest_NeedleInAHaystack address). README read in full, including the preserved 2023 original-run history.
- https://arxiv.org/abs/2307.03172 — Liu, Lin, Hewitt, Paranjape, Bevilacqua, Petroni & Liang, "Lost in the Middle: How Language Models Use Long Contexts" (submitted 2023-07-06, v3 2023-11-20). Abstract read in full.
- https://arxiv.org/abs/2404.06654 — Hsieh et al. (NVIDIA), "RULER: What's the Real Context Size of Your Long-Context Language Models?" (submitted 2024-04-09, v3 2024-08-06). Abstract read in full; full-text introduction and task table also read at https://arxiv.org/html/2404.06654v3.
- https://github.com/NVIDIA/RULER — official RULER repository (public, Apache-2.0). README read, including its results table and stated limitations of the paper-era evaluation.
**Disposition:** CONSUMED — processed 2026-10-26. Backlog item #2 (long-context frontier).
**As-of dating:** RULER's findings are paper-era (2024) and describe the 17 models the paper evaluated — `as_of: 2026-10-26` for this seed's verification. The RULER repository README has since accumulated additional author-submitted model results beyond the paper's set; those are repo-state as of 2026-10-26, are **not** paper results, and no score from that extended table is recorded in this seed. No current 1M-context model claim is adopted anywhere in this seed: none was verified at a primary evaluation source this run.

## What this seed is

"Context size" is the most marketed and least standardised number in frontier AI. Three artefacts, in sequence, show how the field learned to measure it honestly: a one-fact retrieval probe (Needle In A Haystack, 2023), a position-bias study showing models under-use the middle of their context (Lost in the Middle, 2023), and a synthetic benchmark suite built to separate a model's *claimed* context length from its *effective* one (RULER, 2024).

## Needle In A Haystack — the probe that started it

Kamradt's test inserts one small fact (the needle) at a controlled depth inside a long distractor text (the haystack, originally Paul Graham essays) and asks the model to retrieve it, sweeping context length × needle depth to produce a grid of successes and failures. The repository preserves the original November 2023 runs against GPT-4-128K (2023-11-08) and Claude 2.1 (2023-11-21) that made the test famous. Its strength is legibility — anyone can read the grid — and its weakness is exactly what RULER later formalised: retrieving one conspicuous fact is a superficial form of long-context understanding. The repository's current version generalises the harness (multi-fact recall, UUID retrieval, and UUID-chain hops), which itself concedes the original test's narrowness.

## Lost in the Middle — position determines whether context is used

Liu et al. tested how models use the context they are given, on multi-document question answering and key-value retrieval, by moving the relevant information through the input. Performance follows a U-shape: highest when the relevant information sits at the beginning or the end of the context, and significantly degraded when it sits in the middle — even for models explicitly built for long context (abstract). Two lessons follow. First, accepting N tokens is not the same as using N tokens uniformly. Second, evaluation protocols for long-context models must vary the *position* of the answer-bearing material, not just the length of the input — a protocol point the authors state as a purpose of the work.

## RULER — claimed length versus effective length

RULER (Hsieh et al., NVIDIA) is a synthetic benchmark with configurable sequence length and task complexity across 13 tasks in four categories:

1. **Retrieval** — the vanilla NIAH test extended along needle type, needle quantity, and distractor hardness: single-needle, multi-key, multi-value, and multi-query variants.
2. **Multi-hop tracing** — variable tracking: following chains of variable re-assignments scattered through noise, a minimal proxy for coreference resolution.
3. **Aggregation** — common-words and frequent-words extraction over long inputs, a proxy for summarisation's need to integrate information spread across the whole context.
4. **Question answering** — short-context QA datasets (SQuAD, HotpotQA per the task table) embedded in growing volumes of distracting documents.

Because the tasks are synthetic, RULER controls length and complexity directly and minimises reliance on what the model memorised in training. The paper evaluated 17 long-context models. Headline findings (paper-era, 2024): despite nearly perfect accuracy on the vanilla NIAH test, almost all models showed large performance drops as context length increased; although every evaluated model claimed a context size of 32K tokens or more, only half could maintain satisfactory performance at 32K — satisfactory defined against a qualitative threshold set by a reference model's short-context score; and almost all models fell below that threshold before reaching their claimed lengths. The paper's case study of a model claiming 200K context found large degradation with length and complexity, including incomplete answers and failures to locate relevant information at large sizes. In short: RULER's unit of account is *effective* length — the length at which a model still performs the task — not the length printed on the model card.

## The synthesis: how to read any long-context claim

1. **Ask which task.** Single-fact retrieval (NIAH) saturates early and proves little; multi-hop tracing, aggregation, and QA-with-distractors degrade much sooner. A claim sourced to NIAH alone is a claim about retrieval, not comprehension.
2. **Ask where the answer sat.** Position bias (Lost in the Middle) means a test that always places key information at the edges overstates usable context.
3. **Convert claimed → effective.** RULER's method: pick a performance threshold anchored at short context, then find the longest length at which the model still clears it across task categories. Report that number, with its date.
4. **Date everything.** Context claims move with every release, and repository leaderboards accumulate author-submitted results of varying provenance (the RULER repo's own README distinguishes its later additions from the paper's evaluation). An undated "supports 1M tokens" is marketing until an evaluation with task, position, and threshold is attached.

## Fair-use note

This summary restates the published designs and findings of the three sources in original prose, with every source linked and dated. No source prose is reproduced at length; direct quotation across this seed's outputs is kept well under 50 words per work. All model-performance characterisations are the papers' 2023–2024 findings; no current model ranking is claimed, because no current primary evaluation was read this run.
