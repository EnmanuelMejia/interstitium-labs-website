# Seed summary — Inference economics: the plunging price of thought (Epoch AI 2025–2026 · Gundlach et al.)

**Slug:** `inference-economics-price-of-thought`
**Sources (all verified live, retrieved 2026-10-28; every URL below was content-read this run):**
- https://epoch.ai/publications/the-plunging-price-of-thought — Epoch AI, "The plunging price of thought" (published 2026-09-22, per the page's own metadata). Key takeaways, overview, previous-work, data/method, limitations, and discussion/conclusion sections read.
- https://epoch.ai/data-insights/llm-inference-price-trends — Cottier, Snodin, Owen & Adamczewski (Epoch AI), "LLM inference prices have fallen rapidly but unequally across tasks" (published 2025-03-12; downloadable CSVs updated 2025-11-20). Method note read in full; the 9–900×/yr characterization below is as stated in Epoch AI's own 2026 report's previous-work section.
- https://arxiv.org/abs/2511.23455 — Gundlach, Lynch, Mertens & Thompson, "The Price of Progress: Price Performance and the Future of AI" (submitted 2025-11-28; v2 2026-03-23). Abstract read in full; conclusions read via the full text.
**Disposition:** CONSUMED — processed 2026-10-28. Watch-list item (inference economics: cost-per-token curves and serving-frontier developments), promoted to the ranked backlog and consumed this run because the ranked backlog was empty. This seed *updates* the inference-economics thread of the 2026-10-07 Epoch AI corpus seed with the 2025–2026 price-trend literature; it does not re-process that corpus.
**As-of dating:** `as_of: 2026-10-28` for this seed's verification. Every decline rate below carries its source and its measurement window; the three headline rates measure three different things and are never interchangeable (see the synthesis).

## What this seed is

The price of a fixed amount of AI capability is falling faster than the price of any comparable technology the researchers can measure — but the literature disagrees about the rate by more than an order of magnitude, and both camps are measuring honestly. This seed teaches the disagreement: what each number actually counts, why a *token* price and a *task* price diverged once reasoning models arrived, and why the cost of running the frontier is rising while the cost of yesterday's frontier collapses.

## 1. The 2026 headline: 47% per quarter at fixed performance (Epoch AI)

Epoch AI's September 2026 report replaces price-per-token accounting with cost-per-result accounting:

- **Method.** Five primary benchmarks spanning mathematics, hard sciences, and games of skill — FrontierMath Tiers 1–3, OTIS Mock AIME, GPQA Diamond, Chess Puzzles, and Mystery Game Puzzles. For each model, a transcript-based method (following the federal Center for AI Standards and Innovation) reconstructs the full expense–performance curve — what score the model would reach at each per-question token budget — and the analysis tracks the Pareto *cost frontier*: the cheapest way to attain each performance level from models available at each date. Open-weight models not served by an API were run directly on rented hardware; the authors validated that method against API pricing on five models with discrepancies under 30%.
- **Headline finding.** Since 2023, the cost of achieving a given level of performance has fallen about **47% per quarter, or 13× per year**.
- **The worked example.** OpenAI's o3, released January 31, 2025, was estimated to reach 75% on GPQA Diamond at an average cost of about $0.30 per question. Just under 18 months later, GPT-5.6 Luna matched that score for $0.0004 per question — a **725-fold drop** in under 18 months (Epoch AI's figures, as of the report's 2026-09-22 publication).
- **Rates vary by domain.** Game-based puzzles decline slowest, at 39–43% per quarter (7–10× per year); mathematics fastest, at 50–52% per quarter (16–19× per year).
- **Rates decay as a capability ages.** Averaged across the five benchmarks, cost falls 66% per quarter (75× per year) while a performance level is newly state-of-the-art, and half as fast — 32% per quarter (4.7× per year) — two years later.
- **Historical comparison.** Expressed in log points, Epoch AI finds LLM inference prices falling four times faster than DNA sequencing, six times faster than compute, 18 times faster than lithium-ion batteries, and 54 times faster than electricity (U.S. residential, 1892–1973).
- **The authors' own caveats, kept with the numbers:** possible "benchmaxxing" (training toward known benchmarks); benchmark success is not synonymous with useful work; the frontier figure assumes a user who relentlessly switches to the cheapest model capable of each task, which real users do not do; the window is barely three years of incomplete, noisy data; and reasonable alternative averaging choices move the GPQA estimate across a 42.9–58.0% per-quarter range. The report calls its numbers "reasonable but rough measurements based on the best available data" — that self-assessment is part of the finding.

## 2. The 2025 baseline: price per token at fixed benchmark thresholds (Cottier et al., Epoch AI)

The March 2025 Epoch AI analysis that the 2026 report succeeds worked at token level: combine API prices and benchmark scores (from Artificial Analysis and Epoch AI), identify the lowest-priced models matching or exceeding a given benchmark score (thresholds such as GPT-3.5-level or GPT-4-level performance), and fit a log-linear regression to those prices over time. As characterized in the 2026 report's previous-work section, it found price drops of **9× to 900× per year across six benchmarks** — a range so wide it is itself the finding the paper's title names: prices fell rapidly *but unequally* across tasks. Its data files remain maintained (CSVs updated November 20, 2025).

A token-price illustration the 2026 report uses for the pre-reasoning era: GPT-3 scored 43.9 on MMLU at $60 per million tokens, while Meta's open-weight Llama 2-7B (released July 18, 2023) scored 45.3 at $0.20 per million tokens — a compound decline of about 31× per year. The report notes the comparison is plausible precisely because neither model is a reasoning model, so their token consumption per task is comparable. That condition is exactly what reasoning models broke.

## 3. The decomposition: 5–10× per year, ~3× of it algorithmic (Gundlach et al.)

Gundlach, Lynch, Mertens & Thompson (MIT FutureTech; arXiv:2511.23455, November 2025, revised March 2026) built what they describe as the largest dataset of current and historical benchmark-running prices to date, from Artificial Analysis price snapshots and Epoch AI benchmark data, spanning knowledge/reasoning (GPQA Diamond), mathematics (AIME), and software engineering (SWE-bench Verified):

- **Overall trend:** the price for a given level of benchmark performance fell around **5× to 10× per year** for frontier models — closer to 10× than to the 1,000× upper-bound figures in the earlier literature, with larger declines (almost 32× per year, per their conclusions) at higher performance levels and much smaller ones (~1.7× per year) for the least performant models.
- **Decomposition:** the reductions come from economic forces, hardware efficiency improvements, and algorithmic efficiency improvements together. Isolating open models to control for competition effects and dividing out hardware price declines, they estimate **algorithmic efficiency progress at around 3× per year**.
- **The counter-current:** at the same time, the price of *running frontier models* is **rising between 3× and 18× per year**, because frontier runs use bigger models and far larger reasoning budgets. Benchmarking itself has not gotten cheaper: the authors note the price to run SWE-bench Verified for some models now runs into the thousands of dollars.
- **Their recommendation:** evaluators should publish and take into account the price and resource cost of evaluations as an essential part of measuring real-world progress.

## The synthesis: three rates, three different questions

1. **13×/yr (Epoch 2026)** answers: *what does a fixed benchmark score cost this quarter, bought as cheaply as the market allows, counting the tokens actually consumed?* It is a market-frontier, cost-per-result number.
2. **5–10×/yr (Gundlach et al.)** answers the same question with a benchmark-level regression over a broader historical price dataset — and then decomposes it. **~3×/yr** answers a narrower question still: *how much of the decline is the algorithms themselves*, after competition and hardware are stripped out. Quoting 13× as "algorithmic progress" or 3× as "the price trend" are both category errors.
3. **Token price ≠ task price.** The 2025 token-level method (9–900×/yr) and the 2026 cost-per-result method diverge because reasoning models trade cheap tokens for many more tokens per answer. Any pre-2025 per-token trend extended past the reasoning era without a token-consumption adjustment is measuring the wrong unit.
4. **Fixed performance gets cheaper; the frontier gets more expensive — simultaneously.** Yesterday's capability collapses in price (725-fold in the GPQA example) while the cost of running today's best model rises 3–18× per year. Budgeting, procurement, and agent design all live in the gap between those two curves: workloads pinned to a fixed quality bar ride the first curve; workloads that always chase the frontier ride the second.
5. **Date and method or it didn't happen.** Every rate in this seed is window-bound (2023–2026), benchmark-bound, and method-bound, and the primary sources say so themselves. The durable skill is reading which question a quoted rate answers before using it.

## Fair-use note

This summary restates two Epoch AI publications (CC-BY, credited) and one arXiv paper in original prose, with every source linked and dated. No source prose is reproduced at length; direct quotation across this seed's outputs is kept well under 50 words per work (benchmark names, model names, and figures are facts, not prose).
