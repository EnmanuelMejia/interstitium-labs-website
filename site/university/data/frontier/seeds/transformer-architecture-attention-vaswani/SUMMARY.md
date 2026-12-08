# Seed summary — The Transformer architecture: attention without recurrence or convolution (Vaswani et al.)

**Slug:** `transformer-architecture-attention-vaswani`
**Sources (all verified live, retrieved 2026-11-11; every URL below was content-read this run unless marked otherwise):**
- https://arxiv.org/abs/1706.03762 — Vaswani et al., "Attention Is All You Need" (submitted 2017-06-12, v7 revised 2023-08-02; eight authors). Abstract verified. Content-read via browser fetch.
- https://arxiv.org/html/1706.03762v7 — Vaswani et al. full text read (introduction, background §2, model architecture §3 incl. Figures 1–2 captions, why-self-attention §4 incl. Table 1, training §5, results §6 incl. Tables 2–4, conclusion §7, attention visualisations appendix). Content-read via browser fetch.
- https://github.com/tensorflow/tensor2tensor — the code home named in the paper's conclusion ("The code we used to train and evaluate our models is available at" that URL). Existence as the paper's named code home only; no claim in this seed rests on repo content beyond that naming.

**Disposition:** CONSUMED — processed 2026-11-11. Re-seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start): every prior IL-23 seed presupposes the Transformer — the scaling-laws, post-training, mechanistic-interpretability, diffusion-adjacent, retrieval, and agent seeds all describe models built from stacked attention — but no seed teaches the architecture paper itself: what scaled dot-product and multi-head attention are, why recurrence was removed, and what that removal costs. This seed folds that founding paper, read at its own arXiv record.

**As-of dating:** `as_of: 2026-11-11` for this seed's verification. All results are the paper's own, for its named models, WMT 2014 datasets, and hardware (2017); no current model, variant architecture, or production system is characterised anywhere in this seed, and no post-paper attention variant (sparse, linear, flash, grouped-query, or otherwise) is described.

**In-source discrepancy, recorded not smoothed:** the abstract and Table 2 give the big model's WMT 2014 English-to-French BLEU as 41.8, while the §6.1 prose gives 41.0 for the same model and task. This seed carries the Table 2 / abstract figure (41.8) in its results table and records the prose divergence here; the two figures are never averaged.

## What this seed is

Before this paper, the strongest sequence-transduction models were encoder–decoder networks built from recurrent or convolutional layers, with attention added as a connector between encoder and decoder. Vaswani et al. remove the recurrence and the convolutions entirely and keep only attention, plus position-wise feed-forward layers, residual connections, and layer normalisation. The claim taught here is architectural, not mystical: a constant-length path between any two positions, and computation that parallelises across positions, bought at quadratic cost in sequence length — with the paper's own tables pricing both sides.

## 1. The architecture (§3)

- **Overall shape.** An encoder maps an input sequence to continuous representations; an autoregressive decoder generates the output one element at a time, consuming previously generated symbols. Both stacks have N = 6 identical layers in the base model, and every sub-layer and embedding outputs d_model = 512 dimensions so residual connections line up.
- **Encoder layer.** Two sub-layers: multi-head self-attention, then a position-wise feed-forward network. Each sub-layer is wrapped as LayerNorm(x + Sublayer(x)).
- **Decoder layer.** Three sub-layers: masked multi-head self-attention, multi-head attention over the encoder output (queries from the decoder, keys and values from the encoder), then the feed-forward network. Masking sets illegal (future-position) connections to −∞ inside the softmax, and output embeddings are offset by one position, so a prediction at position i depends only on known outputs before i.
- **Scaled dot-product attention (§3.2.1).** Attention(Q, K, V) = softmax(QKᵀ / √d_k)V. Queries and keys have dimension d_k, values d_v. The 1/√d_k scaling is the paper's own fix for a measured failure mode: for large d_k, dot products grow large in magnitude (mean 0, variance d_k under the paper's stated assumptions) and push the softmax into regions with extremely small gradients; without scaling, additive attention outperforms dot-product attention at larger d_k.
- **Multi-head attention (§3.2.2).** Instead of one attention function at full d_model, queries, keys, and values are linearly projected h = 8 times to d_k = d_v = 64 each, attention runs in parallel on each projection, and the head outputs are concatenated and projected once more. The stated purpose is joint attention to information from different representation subspaces at different positions, which a single averaging head inhibits; total cost stays similar to single-head attention at full dimensionality because each head is narrower.
- **Three uses of attention.** Encoder self-attention (every position attends to all positions of the previous encoder layer), masked decoder self-attention (positions up to and including the current one), and encoder–decoder attention (every decoder position attends over all input positions).
- **Position-wise feed-forward network (§3.3).** FFN(x) = max(0, xW₁ + b₁)W₂ + b₂, applied separately and identically at each position — equivalently two convolutions of kernel size 1 — with inner dimension d_ff = 2048 against d_model = 512.
- **Embeddings and output (§3.4).** Learned token embeddings; the same weight matrix is shared between the two embedding layers and the pre-softmax linear transformation, and embedding weights are multiplied by √d_model.
- **Positional encoding (§3.5).** With no recurrence and no convolution, order must be injected: sinusoidal encodings PE(pos, 2i) = sin(pos / 10000^(2i/d_model)) and PE(pos, 2i+1) = cos(pos / 10000^(2i/d_model)) are added to the embeddings, wavelengths forming a geometric progression from 2π to 10000·2π. The stated hypothesis is that a fixed offset k is a linear function of the encoding, making relative positions easy to attend by. Learned positional embeddings were also tried (Table 3 row E) and produced nearly identical results (dev perplexity 4.92, BLEU 25.7 vs base 25.8); the sinusoidal form was chosen because it may extrapolate to longer sequences than those seen in training.

## 2. Why self-attention: the three-way comparison (§4, Table 1)

The paper argues from three desiderata — per-layer complexity, sequential operations (parallelisability), and maximum path length between positions:

| Layer type | Complexity per layer | Sequential operations | Maximum path length |
|---|---|---|---|
| Self-attention | O(n²·d) | O(1) | O(1) |
| Recurrent | O(n·d²) | O(n) | O(n) |
| Convolutional | O(k·n·d²) | O(1) | O(log_k(n)) |
| Self-attention (restricted) | O(r·n·d) | O(1) | O(n/r) |

- Self-attention is faster than recurrence per layer when sequence length n is smaller than representation dimension d — the paper notes this is most often the case for the sentence representations of its setting — and slower in the opposite regime; the quadratic term is the price, stated in the paper's own table.
- A single convolutional layer does not connect all position pairs; doing so needs a stack whose longest paths grow with n, where self-attention's path is constant.
- The paper names the cost of that constant path itself: reduced effective resolution from averaging attention-weighted positions, counteracted (in its design) by multi-head attention.
- A stated side benefit, supported by the appendix visualisations: individual heads appear to take on distinct, sometimes syntax- or semantics-related roles (long-distance verb dependencies; anaphora resolution in two layer-5 heads) — presented in the paper as inspection examples, not as a measured interpretability guarantee.

## 3. Training (§5)

- **Data.** WMT 2014 English–German: about 4.5 million sentence pairs, byte-pair encoding, a shared source–target vocabulary of about 37,000 tokens. English–French: the significantly larger WMT 2014 set of 36M sentences, a 32,000 word-piece vocabulary. Batches are grouped by approximate sequence length, each batch holding roughly 25,000 source and 25,000 target tokens.
- **Hardware and schedule.** One machine with 8 NVIDIA P100 GPUs. Base models: about 0.4 seconds per step, 100,000 steps, 12 hours total. Big models: 1.0 seconds per step, 300,000 steps, 3.5 days.
- **Optimiser.** Adam with β₁ = 0.9, β₂ = 0.98, ε = 10⁻⁹, and a learning-rate schedule that rises linearly for warmup_steps = 4,000 steps then decays proportionally to the inverse square root of the step number.
- **Regularisation.** Residual dropout (P_drop = 0.1 for the base model; the big English–French model also used 0.1 instead of 0.3), dropout on the embedding-plus-positional-encoding sums, and label smoothing ε_ls = 0.1 — which the paper notes hurts perplexity while improving accuracy and BLEU.

## 4. Results (§6)

- **Machine translation (Table 2).** Transformer (base): 27.3 BLEU English–German and 38.1 English–French, at a training cost of 3.3×10¹⁸ FLOPs for English–German — the paper states the base model already surpasses all previously published models and ensembles at a fraction of their training cost. Transformer (big): 28.4 English–German (more than 2 BLEU over the best previously reported models, including ensembles) and 41.8 English–French per the abstract and Table 2 (see the discrepancy note above), trained in 3.5 days on 8 P100 GPUs. Base results use an average of the last 5 checkpoints; big results, the last 20; decoding uses beam size 4 with length penalty α = 0.6.
- **Model variations (Table 3, English–German dev, newstest2013).** Base: 65M parameters, dev perplexity 4.92, BLEU 25.8. Single-head attention is 0.9 BLEU worse than the best head setting; too many heads also degrade quality. Reducing d_k hurts quality. Bigger models are better and dropout is very helpful, in the paper's own summary. The big configuration (N = 6, d_model = 1024, d_ff = 4096, h = 16, P_drop = 0.3, 300K steps) reaches 213M parameters, dev perplexity 4.33, dev BLEU 26.4.
- **Constituency parsing (§6.3, Table 4).** A 4-layer Transformer with d_model = 1024, trained with little task-specific tuning on the Wall Street Journal portion of the Penn Treebank (about 40K training sentences), scores 91.3 F1 (WSJ-only, discriminative) and 92.7 F1 in a semi-supervised setting using roughly 17M additional sentences — outperforming the BerkeleyParser (90.4) even in the WSJ-only setting, and better than all previously reported models in its table except the Recurrent Neural Network Grammar in the generative setting. The paper presents this as a generalisation check, not a parsing state-of-the-art claim.

## The honesty box: what this paper does NOT show

- The evidence is two translation tasks and one parsing task, at 2017 scale (base 65M / big 213M parameters), on sentence-length sequences. Nothing here measures long-document behaviour, other modalities, or any modern model; the conclusion's plans (other modalities, local/restricted attention for large inputs, less sequential generation) are stated intentions, not results.
- The complexity table cuts both ways: self-attention's O(n²·d) per layer is the reason the architecture parallelises, and the reason naive attention is expensive at long sequence lengths. The paper itself restricts its speed claim to the n < d regime.
- Attention-weight visualisations are examples the authors selected for the appendix. They show heads can exhibit interpretable-looking patterns; they do not show attention weights are a faithful explanation of a prediction — that question belongs to later work (and, in IL-23, to the mechanistic-interpretability seed).
- BLEU comparisons are against the literature models listed in the paper's Table 2 under the paper's training-cost estimation method (training time × GPU count × estimated sustained TFLOPS, with the per-GPU values footnoted). They are not a re-measured head-to-head.

## The synthesis: remove the sequence from the computation, keep it in the representation

1. **Recurrence was a scheduling constraint disguised as an architecture.** Processing positions in order forces O(n) sequential operations and O(n) dependency paths. Self-attention connects every pair of positions in O(1) sequential steps and O(1) path length — which is why this architecture, uniquely among its 2017 competitors, could spend the next decade's compute growth efficiently. (This seed's synthesis of Table 1 and §1.)
2. **Order does not disappear; it moves.** A model with no recurrence and no convolution is permutation-blind until position is added back explicitly — sinusoidal encoding here, learned embeddings at near-identical quality in the paper's own ablation. Every later position scheme is a variation on this forced choice.
3. **Width is spent on parallel viewpoints, not one bigger viewpoint.** Multi-head attention's gain comes from separate projections attending in different subspaces at similar total cost; the ablation curve (one head −0.9 BLEU, too many heads also worse) makes head count a measured design variable, not a slogan.
4. **The quadratic term is in the founding table.** O(n²·d) is printed in the paper that introduces the architecture. Long-context cost, and every later attempt to reduce it, is a negotiation with a term the original authors published themselves — the honest starting point for IL-23's long-context seed.

## Fair-use note

This summary restates one public research paper in original prose, with every source linked and dated. The paper's defined terms (Transformer, scaled dot-product attention, multi-head attention), its formulas, and its reported counts and scores are data. The paper's text is not reproduced beyond short defined terms. Direct quotation across this seed's outputs is kept well under 50 words for the work.
