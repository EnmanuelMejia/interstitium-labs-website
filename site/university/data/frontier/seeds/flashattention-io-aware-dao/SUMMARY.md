# Seed summary — FlashAttention: IO-aware exact attention (Dao et al.)

**Slug:** `flashattention-io-aware-dao`
**Sources (all verified live, retrieved 2026-11-15; every URL below was content-read this run unless marked otherwise):**
- https://arxiv.org/abs/2205.14135 — Dao, Fu, Ermon, Rudra & Ré, "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness" (submitted 2022-05-27, v2 revised 2022-06-23). Abstract verified. Content-read via browser fetch. HTTP 200 on curl check.
- https://arxiv.org/html/2205.14135v2 — Dao et al. full text read (introduction §1 incl. Figure 1 caption, background §2, algorithm and IO analysis §3 incl. Figure 2 and Theorems 1–2, block-sparse extension §3.3, experiments §4 incl. Tables 1–6 and Figure 3, limitations §5). Content-read via browser fetch. HTTP 200 on curl check.
- https://github.com/HazyResearch/flash-attention — the code home named in the paper's introduction. HTTP 200 on curl check; existence only — no claim in this seed rests on repo content beyond that naming.

**Disposition:** CONSUMED — processed 2026-11-15. Re-seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start): IL-23's Transformer seed prices attention by FLOPs and sequence-length path lengths, its long-context seed measures what context lengths models can actually use, and its inference-economics seed prices the serving stack — but no seed folds the paper that showed attention's real cost driver is memory movement, not arithmetic. This seed folds that paper, read at its own arXiv record.

**As-of dating:** `as_of: 2026-11-15` for this seed's verification. All results are the paper's own, for its named models, baselines, and hardware (2022, v2; A100 GPUs); no successor kernel, current framework default, or production practice is characterised anywhere in this seed.

## What this seed is

Standard attention is usually described by its arithmetic: quadratic time and memory in sequence length. Dao et al. argue that description misses the binding constraint. On a modern GPU the fast memory (on-chip SRAM, about 19 TB/s on the paper's A100 example) is roughly an order of magnitude faster than the large memory (HBM, 1.5–2.0 TB/s) but orders of magnitude smaller — and the standard implementation spends its time moving the large N×N attention matrix between the two. FlashAttention computes the *same, exact* attention while keeping that matrix out of HBM entirely: tile the computation so blocks fit in SRAM, maintain the softmax incrementally, and recompute the attention matrix on-chip in the backward pass instead of storing it. The result is fewer FLOPs' worth of nothing — it actually does *more* arithmetic — yet runs several times faster, with memory linear in sequence length.

## 1. The IO-aware diagnosis (§§1–2)

- **Memory-bound vs compute-bound.** Operations split by arithmetic intensity (operations per byte moved): large matrix multiplies are compute-bound; most other operations — elementwise, and reductions such as softmax and normalisation — are memory-bound. As compute has outpaced memory speed, more of a Transformer's runtime is set by HBM accesses, not FLOPs.
- **Where standard attention spends.** The standard implementation (Algorithm 0) materialises S = QKᵀ and P = softmax(S) to HBM in separate steps — O(N²) memory and Θ(Nd + N²) HBM accesses — and masking/dropout applied to those matrices add further passes. Approximate-attention methods that cut FLOPs to linear or near-linear often show no wall-clock speedup, which the paper attributes to exactly this ignored IO overhead.
- **Why fusion alone is not enough.** Kernel fusion avoids re-reading inputs for chained elementwise operations, but training must still save intermediates for the backward pass, which forces the N×N matrices back to HBM. Any real fix has to solve the forward softmax and the backward storage problem together.

## 2. Method (§3)

- **Tiling with incremental softmax.** Q, K, V are split into blocks sized to SRAM. Softmax is decomposed block-wise using its running statistics — the row maximum m(x) and the unnormalised sum ℓ(x) — rescaling earlier partial results whenever a new block raises the maximum. Keeping just (m, ℓ) per row makes the full softmax recoverable one block at a time, exactly.
- **Recomputation for the backward pass.** Instead of storing S and P, the forward pass stores only the output O and the statistics (m, ℓ) — O(N) extra memory (Theorem 1: exact output, O(N²d) FLOPs, O(N) additional memory). The backward pass recomputes S and P block-wise in SRAM from Q, K, V. It is a form of selective gradient checkpointing that, unusually, is *faster* than storing, because the recomputation costs less than the HBM traffic it replaces.
- **One fused kernel.** Tiling lets the whole operation — both matrix multiplies, softmax, and optionally masking and dropout — run as a single CUDA kernel: load once from HBM, compute on-chip, write the result back once.
- **IO complexity (§3.2).** Standard attention needs Θ(Nd + N²) HBM accesses; FlashAttention needs Θ(N²d²M⁻¹), where d is head dimension and M is SRAM size (Theorem 2). For typical d (64–128) and M (around 100 KB), d² is far smaller than M, so accesses fall severalfold — up to 9× fewer in the paper's analysis. A lower bound (Proposition 3) shows no exact-attention algorithm can asymptotically beat that count across all SRAM sizes in the stated range.
- **The Figure 2 demonstration.** On GPT-2 medium (sequence 1,024, head dim 64, 16 heads, batch 64, A100), FlashAttention uses *more* arithmetic than standard attention (75.2 vs 66.6 GFLOPs, the recomputation cost) but moves far less data (4.4 vs 40.3 GB of HBM reads/writes) and runs far faster (7.3 vs 41.7 ms forward+backward). Runtime also falls as block size grows and HBM accesses drop, until arithmetic becomes the bottleneck — the paper's direct evidence that HBM access, not FLOPs, was setting the time.
- **Block-sparse extension (§3.3).** Skipping zero blocks of a block-structured sparsity mask cuts the IO complexity by a factor proportional to the sparsity s (Proposition 4). This extension *is* approximate — it is the paper's proof that IO-awareness is what lets a sparsity method finally convert its FLOP savings into wall-clock speed (2–4× faster than FlashAttention itself, scaling to 64K).

## 3. Headline results — the paper's own figures (§4)

All on A100 hardware under the paper's settings; speedups are against the named baselines, not universal constants.

- **BERT-large training.** 17.4 ± 1.4 minutes to the MLPerf target accuracy vs NVIDIA's MLPerf 1.1 record implementation at 20.0 ± 1.5 minutes (8×A100, averaged over 10 runs) — 15% faster end-to-end at sequence length 512.
- **GPT-2 training (Table 2).** Same perplexity as both baselines (the model definition is unchanged): GPT-2 small trains in 2.7 days vs 9.5 (HuggingFace) and 4.7 (Megatron-LM); GPT-2 medium in 6.9 days vs 21.0 and 11.5 — up to 3× over HuggingFace and about 1.7–1.8× over Megatron-LM in the paper's summary figures. The attention computation itself is up to 7.6× faster than the PyTorch implementation on GPT-2 (Figure 1).
- **Long-range arena (Table 3).** FlashAttention averages 59.8 across the five reported LRA tasks vs the standard Transformer's 59.3, at 2.4× the speed; block-sparse reaches 59.6 at 2.8×. The paper cautions that LRA accuracy is known to be highly tuning-dependent and that its reproduced baselines already beat the originally reported ones.
- **Longer context buys quality (§4.2).** GPT-2 small with 4K context under FlashAttention (perplexity 17.5, 3.6 days) is still about 30% faster than Megatron-LM's 1K-context run (18.2, 4.7 days) while scoring 0.7 perplexity better. On long-document classification, longer sequences lift micro-F1 from 52.8 (512) to 57.1 (16K) on MIMIC-III and from 72.2 (512) to a peak of 80.7 (8K) on ECtHR — the paper's prose summary states the combined gain as 6.4 points.
- **Path-X / Path-256 (Table 6).** At sequence length 16K, FlashAttention reaches 61.4% on Path-X — the first Transformer above chance there, where every tabulated baseline either ran out of memory or stayed at chance. Block-sparse FlashAttention reaches 63.1% on Path-256 at 64K.
- **Attention benchmarks (§4.3, Figure 3).** Runtime still grows quadratically with sequence length, but FlashAttention is up to 3× faster than the standard implementation across common lengths and faster than the approximate methods up to roughly 512–1K, where some approximate methods begin to cross over. Memory grows linearly and is up to 20× smaller than exact-attention baselines; every baseline except Linformer runs out of memory before 64K on the 40 GB A100, and FlashAttention remains 2× more memory-efficient than Linformer.

## The honesty box: what this paper does NOT show

- FlashAttention does not change attention's quadratic *compute* scaling: FLOPs remain O(N²d), and runtime in the paper's own benchmarks still grows quadratically. What becomes linear is the memory footprint, and what falls is the HBM-access count — conflating those is the most common misreading of this paper.
- The exactness claim covers FlashAttention itself. Block-sparse FlashAttention is an approximate method and is labelled as such in the paper; its results are not exact-attention results.
- Every speedup is relative to a named 2022 baseline on A100 hardware (PyTorch, HuggingFace, Megatron-LM, the MLPerf 1.1 record). No figure here is a claim about any current framework, kernel, or GPU.
- The method's stated cost is engineering: each new attention variant needs a hand-written CUDA kernel, and kernels may not transfer across GPU architectures (§5). The paper presents high-level compilation to IO-aware kernels as future work, not a result.
- No successor version of the algorithm is described anywhere in this seed; only the v2 paper was read.

## The synthesis: count bytes moved, not just operations

1. **The bottleneck moved, and the accounting must move with it.** When compute outruns memory bandwidth, an algorithm's FLOP count stops predicting its runtime. This paper's first contribution is diagnostic — re-pricing attention in HBM accesses — and every result follows from that re-pricing. (This seed's synthesis of §§1–2.)
2. **Exactness is preserved by algebra, not approximation.** The incremental-softmax statistics (m, ℓ) are what let tiling avoid the N×N matrix without changing the function computed; the contrast with the approximate methods the paper critiques is that nothing about the model changes — same perplexity, same curves. (This seed's synthesis of §3.1.)
3. **Recomputation can be a speedup, not a tax.** Checkpointing folklore says recompute trades time for memory. Here recomputation *saves* time, because the resource being spent (on-chip arithmetic) is the abundant one and the resource saved (HBM traffic) is the scarce one. Which side of that trade you are on is a hardware fact, not a slogan. (This seed's synthesis of §§3.1, 3.2, Figure 2.)
4. **Efficiency converts into capability at fixed budget.** The quality results — 4K-context GPT-2, 16K document classification, Path-X — are not separate contributions; they are what the saved time and memory purchase when spent on sequence length instead of speed. (This seed's synthesis of §4.2.)

## Fair-use note

This summary restates one public research paper in original prose, with every source linked and dated. The paper's defined terms (FlashAttention in its stated sense) and its reported counts and scores are data. The paper's text is not reproduced beyond short defined terms. Direct quotation across this seed's outputs is kept well under 50 words for the work.
