# Seed summary — Deep Residual Learning: ResNet (He et al.)

**Slug:** `residual-learning-resnet-he`
**Sources (all verified live, retrieved 2026-11-15; every URL below was content-read this run unless marked otherwise):**
- https://arxiv.org/abs/1512.03385 — He, Zhang, Ren & Sun, "Deep Residual Learning for Image Recognition" (submitted 2015-12-10; Microsoft Research). Abstract verified. Content-read via browser fetch. HTTP 200 on curl check.
- https://ar5iv.labs.arxiv.org/html/1512.03385 — He et al. full text read (introduction §1, related work §2, method §3 incl. Figures 1–3 captions and Table 1, implementation §3.4, ImageNet experiments §4.1 incl. Tables 2–5, CIFAR-10 and analysis §4.2 incl. Table 6 and Figure 7, detection §4.3 incl. Tables 7–8). Content-read via browser fetch (ar5iv rendering of the arXiv paper). HTTP 200 on curl check.

**Disposition:** CONSUMED — processed 2026-11-15. Re-seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start): IL-23's ViT seed reports its headline comparison against ResNet baselines (BiT-L), its CLIP seed folds ResNet vision encoders, and its diffusion seed folds U-Net-style convolutional backbones — but no seed folds the paper that made very deep convolutional networks trainable. This seed folds that paper, read at its own arXiv record.

**As-of dating:** `as_of: 2026-11-15` for this seed's verification. All results are the paper's own, for its named models, datasets, and settings (2015); no current vision model, successor architecture, or production practice is characterised anywhere in this seed.

## What this seed is

Before this paper, stacking more layers onto a convolutional network eventually made it worse — not on test data alone, but on training data, which rules out overfitting as the explanation. He et al. name that failure the degradation problem and answer it with a reformulation: instead of asking a small stack of layers to fit a desired mapping directly, ask it to fit the difference between that mapping and its own input, and add the input back unchanged through a shortcut connection. With that change, networks of 50, 101, and 152 layers train cleanly on ImageNet, a 110-layer network trains on CIFAR-10, and even a 1,202-layer network optimises without difficulty — while its plain counterparts degrade.

## 1. The degradation problem (§§1, 4.1)

- **The constructed-solution argument.** Take a trained shallower network and build a deeper one by copying its layers and setting every added layer to the identity. The deeper network therefore has a solution whose training error is no worse, by construction. Plain networks in practice do the opposite: the 34-layer plain network has higher training error than the 18-layer plain network throughout training (Figure 4), and on CIFAR-10 the 56-layer plain network likewise trails the 20-layer one (Figure 1).
- **Not vanishing gradients, on the paper's evidence.** The plain networks use batch normalisation, the forward signals keep non-zero variance, and the backward gradients show healthy norms — yet degradation persists, and training three times longer does not remove it. The paper conjectures exponentially low convergence rates for deep plain solvers and leaves the underlying reason open.
- **The identity hypothesis.** If an identity mapping is close to optimal for an added block, a solver should find it more easily by driving a residual toward zero than by constructing an identity out of stacked nonlinear layers. Learned residual responses are in fact generally small (§4.2, Figure 7), and deeper ResNets modify the signal less per layer — the paper's internal evidence for that preconditioning story.

## 2. Method (§3)

- **Residual block.** For input x and desired underlying mapping H(x), the stacked layers fit F(x) := H(x) − x, and the block outputs y = F(x, {W_i}) + x. The addition is element-wise, performed channel by channel for convolutional feature maps; the second nonlinearity is applied after the addition.
- **Identity shortcuts.** The shortcut itself carries no parameters and negligible compute (one element-wise addition), which is what makes the plain-vs-residual comparisons in the paper controlled: same depth, width, parameter count, and cost. A single-layer F shows no advantage, so blocks use two or three layers.
- **Dimension changes.** Where input and output dimensions differ, the paper tests three options: (A) identity with zero-padding, (B) a 1×1 projection only where dimensions increase, (C) projections everywhere. All three beat the plain network by a wide margin; B is slightly better than A, C marginally better than B — so projections are used only for dimension matching (option B in the deep models), never as the mechanism itself.
- **Architectures (Table 1).** VGG-inspired plain baselines: mostly 3×3 filters, filters doubled when the feature-map size halves, downsampling by stride-2 convolution, global average pooling and a 1,000-way softmax. The 34-layer baseline costs 3.6 billion FLOPs — 18% of VGG-19's 19.6 billion. For 50 layers and above, each two-layer block becomes a three-layer bottleneck block (1×1 reduce, 3×3, 1×1 restore); identity shortcuts matter doubly there, because a projection shortcut would double the bottleneck block's time complexity and model size. FLOPs by depth: 18-layer 1.8B, 34-layer 3.6B, 50-layer 3.8B, 101-layer 7.6B, 152-layer 11.3B — the 152-layer network is still cheaper than VGG-16/19 (15.3B / 19.6B).
- **Training (§3.4).** Batch normalisation after each convolution and before activation, He-style initialisation, SGD with batch 256, initial learning rate 0.1 divided by 10 on plateau, weight decay 0.0001, momentum 0.9, no dropout, up to 60×10⁴ iterations; 10-crop testing for comparisons.

## 3. Headline results — the paper's own figures

ImageNet 2012: 1.28M training images, 50k validation, 100k test, 1,000 classes; top-1 / top-5 error.

- **Degradation reversed (Table 2, 10-crop).** Top-1 error: plain-18 27.94 vs ResNet-18 27.88; plain-34 28.54 vs ResNet-34 25.03. The deeper plain network is worse than its shallower twin; the deeper ResNet is better than its shallower twin by 2.8 points and beats its plain counterpart by 3.5 points. At 18 layers the two families are comparably accurate, but the ResNet converges faster.
- **Depth pays (Tables 3–4).** Single-model validation top-1 / top-5 (Table 4, multi-scale): ResNet-50 20.74 / 5.25, ResNet-101 19.87 / 4.60, ResNet-152 19.38 / 4.49 — the 152-layer single model beats all previous ensemble results the paper tabulates. Table 3 (10-crop): ResNet-152 at 21.43 / 5.71.
- **Ensemble and competition (Table 5, abstract).** An ensemble of six models of different depths (two of them 152-layer at submission time) reaches 3.57% top-5 error on the ImageNet test set, winning ILSVRC 2015 classification; residual networks also underlie the paper's first-place entries in ImageNet detection and localisation and COCO detection and segmentation.
- **CIFAR-10 (§4.2, Table 6).** 50k train / 10k test, 10 classes, 6n+2-layer family with identity shortcuts throughout (option A, so plain and residual twins match exactly). Test error falls with depth — 20 layers 8.75, 32 layers 7.51, 44 layers 7.17, 56 layers 6.97, 110 layers 6.43 (best of five runs; 1.7M parameters) — then the 1,202-layer network (19.4M parameters) trains to under 0.1% training error yet tests worse, at 7.93: optimisation solved, generalisation not.
- **Detection transfer (§4.3, Tables 7–8).** Swapping VGG-16 for ResNet-101 inside the same Faster R-CNN implementation — so the gain is attributable to the representation alone — lifts PASCAL VOC 2007 mAP from 73.2 to 76.4 (07+12 training) and COCO mAP@[.5,.95] from 21.2 to 27.2, a 6.0-point gain the paper reports as a 28% relative improvement.

## The honesty box: what this paper does NOT show

- The 1,202-layer result is an optimisation demonstration, not a recommendation: its test error is worse than the 110-layer model's, and the paper attributes that to overfitting on a small dataset with no strong regularisation applied.
- Degradation's root cause is not established. The paper rules out vanishing gradients on its batch-normalised evidence and offers a convergence-rate conjecture; it explicitly leaves the reason for future study.
- Every comparison is against the paper's named 2015 contemporaries (VGG, GoogLeNet, PReLU-net, BN-Inception, Highway, FitNet) under its own protocol. No later architecture, training recipe, or leaderboard standing is characterised.
- The shortcut idea itself has antecedents the paper credits — highway networks with learned gates are the concurrent contrast: gated, parameterised, and never closed in the residual formulation, where identity shortcuts are parameter-free and always pass information through.

## The synthesis: make the default answer "change nothing"

1. **Reformulation, not capacity.** Nothing is added that a plain network lacks in principle — the identity solution already exists in its solution space. The contribution is making that solution easy for the solver to reach, by expressing each block's job as a correction to its input. (This seed's synthesis of §§1, 3.1.)
2. **The control is the argument.** Because identity shortcuts add no parameters, the plain/residual pairs differ only in formulation; the reversal of the depth trend between Table 2's two columns is therefore evidence about optimisation, not about model size. (This seed's synthesis of §§3.2, 4.1.)
3. **Depth becomes a budget you can spend.** Once degradation is removed, accuracy rises monotonically across 34 → 50 → 101 → 152 layers at FLOPs still below the shallower VGG family — the paper prices depth in FLOPs (Table 1) precisely so that trade can be read. (This seed's synthesis of §§3.3, 4.1.)
4. **Optimisation and generalisation separate at the extreme.** The 1,202-layer network is the paper's own boundary marker: residual learning removes the training obstacle, and what remains — test error rising while training error vanishes — is a different problem, named as overfitting. (This seed's synthesis of §4.2.)

## Fair-use note

This summary restates one public research paper in original prose, with every source linked and dated. The paper's defined terms (residual learning / ResNet in its stated sense) and its reported counts and scores are data. The paper's text is not reproduced beyond short defined terms. Direct quotation across this seed's outputs is kept well under 50 words for the work.
