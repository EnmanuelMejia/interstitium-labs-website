# Seed summary — Mechanistic interpretability: sparse autoencoders and circuit tracing

**Slug:** `mechanistic-interpretability-saes-circuits`
**Sources (all verified live, retrieved 2026-10-24):**
- https://arxiv.org/abs/2309.08600 — Cunningham, Ewart, Riggs, Huben & Sharkey, "Sparse Autoencoders Find Highly Interpretable Features in Language Models" (submitted 2023-09-15, v3 revised 2023-10-04). Content verified: abstract read in full.
- https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html — Templeton, Conerly et al. (Anthropic), "Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet" (2024). Content verified: introduction, method, SAE training details, key results, and the full Limitations section read.
- https://arxiv.org/abs/2406.04093 — Gao et al. (OpenAI), "Scaling and evaluating sparse autoencoders" (submitted 2024-06-06). Content verified: abstract read in full.
- https://www.anthropic.com/research/tracing-thoughts-language-model — Anthropic, "Tracing the thoughts of a large language model" (published 2025-03-27). Content verified: summary of the two companion papers (circuit tracing / attribution graphs, and "On the Biology of a Large Language Model") and the case-study tour read.
**Disposition:** CONSUMED — processed 2026-10-24. Backlog item #1 (mechanistic interpretability state-of-field).
**HTTP verification (2026-10-24):** all four URLs above returned HTTP 200 on direct fetch (the Anthropic page returned 202 to a bare curl client and full real content to the browser fetch — recorded as verified by content read).

## What it is

Mechanistic interpretability is the research program of reverse-engineering what a neural network computes internally — not just what it outputs. This seed covers the program's current workhorse method, **sparse autoencoders (SAEs)**, its scaling to production frontier models in 2024, and the 2025 step from isolated features to traced **circuits**. (All fast-moving claims below carry `as_of: 2026-10-24`.)

## The problem: polysemanticity and superposition

Individual neurons in a language model typically fire in many semantically unrelated contexts — a property called **polysemanticity** — so "read the neurons" does not explain the model. The leading explanation is **superposition**: a network represents more distinct concepts ("features") than it has dimensions, by assigning each feature to a direction in activation space and letting many near-orthogonal directions share the same neurons. A feature is therefore a *direction*, not a neuron, and recovering the directions is a dictionary-learning problem. Cunningham et al. (2023) showed SAEs trained to reconstruct a model's internal activations through a sparse bottleneck recover directions that are measurably more interpretable and monosemantic than those from alternative decomposition methods, and that the recovered features can pinpoint — more precisely than earlier decompositions — which internal components are causally responsible for a model's behavior on the indirect-object-identification task.

## The method: what an SAE is

An SAE has two learned linear maps. The **encoder** projects an activation vector into a much wider space followed by a nonlinearity; its units are the candidate features. The **decoder** reconstructs the original activation as a weighted sum of feature directions. Training minimizes reconstruction error plus a sparsity penalty on feature activations, so that any single input is explained by a small active subset of a very large feature pool. The trained SAE is an approximate, unsupervised decomposition of the model's activations — no labels for what the features "should" be are ever supplied.

## Scaling to a production model (Anthropic, 2024)

Anthropic trained SAEs on the middle-layer residual-stream activations of **Claude 3 Sonnet** (the March 4, 2024 production version, a finetuned model), at three dictionary sizes: roughly **1M, 4M, and 34M features**. Verified details from the paper:

- On average **fewer than 300 features were active per token**, and reconstruction explained **at least 65% of activation variance**.
- Dead features (never active over a 10-million-token sample) rose sharply with dictionary size: about **2% for the 1M SAE, 35% for the 4M, and 65% for the 34M** — a concrete cost of naive scaling.
- SAE training itself follows usable **scaling laws**: loss falls approximately as a power law in compute, which let the team choose feature counts, training steps, and learning rates for the large runs in advance rather than by trial and error.
- The recovered features are **abstract**: the same feature responds to a concept across languages, across text and images, and across concrete instances and abstract discussion (for example, a feature spanning vulnerable code and discussion of code vulnerabilities). Features exist for famous people, places, code type signatures, and — flagged by the authors as preliminary and easy to over-read — safety-relevant concepts such as deception, sycophancy, bias, and dangerous content.
- **Features are causal, not just correlational**: artificially clamping a feature's activation steers the model's behavior in the predicted direction, which is the standard test that a decomposition has found something the model actually uses.

## The parallel scaling result (OpenAI, 2024)

Gao et al. addressed the two practical obstacles to large SAEs — tuning the reconstruction-vs-sparsity trade-off, and dead latents — by using **k-sparse autoencoders**, which control sparsity directly by keeping only the top-k activations. With additional modifications they obtained few dead latents even at their largest scale, found clean scaling laws in autoencoder size and sparsity, and proposed new feature-quality metrics (recovery of hypothesized features, explainability of activation patterns, sparsity of downstream effects) that generally improve with size. As a scale demonstration they trained a **16-million-latent autoencoder on GPT-4 activations over 40 billion tokens**, and released training code, autoencoders for open-source models, and a visualizer.

## From features to circuits (Anthropic, 2025)

Features alone do not show how a model *computes* an answer. In March 2025 Anthropic published a pair of papers extending the program: a **circuit-tracing** method that links features into attribution graphs — partial computational graphs from input to output, built by substituting interpretable components for the model's internals — and an application study ("biology") of **Claude 3.5 Haiku** across ten behaviors. Findings reported on Anthropic's research summary page (verified 2026-10-24):

- **Shared conceptual space across languages**: the same core features for concepts such as smallness/oppositeness activate across English, French, and Chinese, with the shared proportion more than doubling from a smaller model to Haiku — evidence the model can learn in one language and apply in another.
- **Planning ahead**: in rhyming poetry the model activates candidate rhyming end-words *before* writing the line, and suppressing or injecting a planned-word concept changes the line it produces accordingly.
- **Unfaithful reasoning is detectable**: on problems it cannot actually compute, the model's stated chain of thought sometimes shows motivated reasoning toward a hinted answer, while the traced internal computation shows no evidence of the claimed calculation — a proof of concept for auditing stated reasoning against internal computation.
- **Composition, not recall**: for "the capital of the state containing Dallas," separate features for Dallas-in-Texas and capital-of-Texas combine en route to "Austin," rather than a single memorized association firing.
- **Mental arithmetic** runs on parallel internal paths (an approximate magnitude path and an exact last-digit path) that differ from the standard algorithm the model verbally claims to use.
- **Hallucination as disinhibition**: the traced default is reluctance to speculate; answers emerge when that default is inhibited.

## Self-declared limitations (from the primary sources)

- **No ground-truth objective.** Reconstruction-plus-sparsity is a proxy for interpretability; the sources are explicit that it is unclear how to know the trade-off was made well.
- **Cross-layer superposition.** Features may be smeared across layers; a single-layer (even residual-stream) SAE cannot fully disentangle features partly implemented in later layers.
- **Coverage is far from complete.** Anthropic states it believes it is likely orders of magnitude short of all features, in one layer of one model, and that exhaustive extraction could cost more compute than training the model.
- **Shrinkage and dead features.** The L1 sparsity penalty systematically underestimates non-zero activations; dead-feature rates reach 65% at the 34M scale in the Anthropic run.
- **Circuit tracing is partial and expensive.** Anthropic's 2025 summary states the method captures only a fraction of total computation even on short prompts, may contain tool artifacts, and takes hours of human effort per short prompt — scaling to long reasoning chains is unsolved.

## Fair-use note

This summary restates the published methods, numbers, and conclusions of the four sources in original prose, with every source linked and dated. No source prose is reproduced at length; direct quotation across this seed's outputs is kept well under 50 words per work. Fast-moving claims (which method is state-of-the-art, what scale has been reached) are as-of dated 2026-10-24 and will decay — re-verify against the labs' publication pages before treating them as current.
