# Seed summary — Vision Transformer: ViT (Dosovitskiy et al.)

**Slug:** `vision-transformer-vit-dosovitskiy`
**Sources (all verified live, retrieved 2026-11-14; every URL below was content-read this run unless marked otherwise):**
- https://arxiv.org/abs/2010.11929 — Dosovitskiy et al., "An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale" (submitted 2020-10-22, v2 revised 2021-06-03; Google Research, Brain Team). Abstract verified. Content-read via browser fetch. HTTP 200 on curl check.
- https://arxiv.org/html/2010.11929v2 — Dosovitskiy et al. full text read (introduction §1, related work §2, method §3 incl. Figure 1 caption and Table 1, experiments §4 incl. Tables 2 and scaling/data-requirement sections, inspection §4.5, self-supervision §4.6, conclusion §5). Content-read via browser fetch. HTTP 200 on curl check.
- https://github.com/google-research/vision_transformer — code and pre-trained-model home named in the paper's abstract footnote. HTTP 200 on curl check; existence only — no claim in this seed rests on repo content beyond that naming.

**Disposition:** CONSUMED — processed 2026-11-14. Re-seeded and consumed this run under the queue's standing re-seed instruction (backlog and watch list empty at run start): IL-23's CLIP seed folds a vision encoder that can be a ViT, its embodied seed folds vision-language-action models whose vision side is Transformer-based, and its Transformer seed folds the encoder architecture in language — but no seed folds the paper that first applied a pure, standard Transformer encoder directly to images. This seed folds that paper, read at its own arXiv record.

**As-of dating:** `as_of: 2026-11-14` for this seed's verification. All results are the paper's own, for its named models, datasets, and settings (2020–2021, v2); no current vision model, successor architecture, or production practice is characterised anywhere in this seed.

## What this seed is

Before ViT, attention in vision was used alongside convolutional networks or to replace selected convolutional components while keeping the overall CNN structure. Dosovitskiy et al. test whether that reliance is necessary: split an image into fixed-size patches, linearly embed the flattened patches, add position embeddings and a learnable classification token, and feed the sequence to a standard Transformer encoder — with the fewest possible modifications from the NLP original. Trained only on mid-sized data such as ImageNet without strong regularisation, the model trails comparable ResNets by a few points, which the paper attributes to missing CNN inductive biases (translation equivariance, locality). Pre-trained on larger corpora (ImageNet-21k, 14M images; JFT-300M, 303M images) and fine-tuned to downstream tasks, it approaches or beats the state of the art while requiring substantially less pre-training compute than the CNN baselines it is compared with.

## 1. Method (§3)

- **Patch sequence.** An image H×W×C is reshaped into N = HW/P² flattened patches of size P×P. Each patch is mapped by a trainable linear projection E to a constant latent size D; the outputs are the patch embeddings. Sequence length therefore falls with the square of patch size, so smaller patches are computationally more expensive.
- **Classification token and positions.** Following BERT's [class] token, a learnable embedding is prepended; its encoder output state is the image representation y, read by a classification head (an MLP with one hidden layer at pre-training, a single linear layer at fine-tuning). Standard learnable 1D position embeddings are added; the paper reports no significant gain from more advanced 2D-aware variants (Appendix D.4).
- **Encoder.** Alternating multihead self-attention and MLP blocks, LayerNorm before every block and residual connections after, MLP with two layers and GELU. The hybrid variant instead forms the sequence from CNN feature maps — at patch size 1, by flattening a feature map's spatial dimensions.
- **Inductive bias, stated plainly.** ViT carries much less image-specific bias than a CNN: only the MLP layers are local and translation-equivariant, self-attention is global, and 2D structure enters sparingly — at patch extraction and, at fine-tuning, when position embeddings are 2D-interpolated for higher-resolution images. At initialisation the position embeddings carry no 2D information; spatial relations must be learned.
- **Fine-tuning at higher resolution.** The pre-trained head is removed and a zero-initialised D×K layer attached. Keeping patch size fixed at higher resolution lengthens the sequence; pre-trained position embeddings are 2D-interpolated by their original image location. The paper identifies this adjustment and patch extraction as the only manually injected 2D bias.
- **Model variants (Table 1, configurations based on BERT).** ViT-Base: 12 layers, hidden 768, MLP 3072, 12 heads, 86M parameters. ViT-Large: 24 / 1024 / 4096 / 16, 307M. ViT-Huge: 32 / 1280 / 5120 / 16, 632M. Notation ViT-L/16 means Large with 16×16 patches. Training uses Adam (β1=0.9, β2=0.999), batch 4096, weight decay 0.1; fine-tuning uses SGD with momentum, batch 512.

## 2. Headline results (§4.2, Table 2) — the paper's own figures

Pre-training corpora: ImageNet (1.3M images, 1k classes), ImageNet-21k (14M, 21k classes), JFT-300M (303M, 18k classes), de-duplicated against downstream test sets. Downstream: ImageNet and ImageNet-ReaL, CIFAR-10/100, Oxford-IIIT Pets, Oxford Flowers-102, and the 19-task VTAB suite (1,000 training examples per task; Natural / Specialized / Structured groups). Accuracies are means over three fine-tuning runs.

- **Best model (ViT-H/14, JFT-300M):** ImageNet 88.55±0.04, ImageNet-ReaL 90.72±0.05, CIFAR-100 94.55±0.04, VTAB 77.63±0.23, CIFAR-10 99.50, Pets 97.56 — at 2.5k TPUv3-core-days of pre-training.
- **ViT-L/16 (JFT-300M):** ImageNet 87.76, ReaL 90.54, CIFAR-100 93.90, VTAB 76.28 — at 0.68k core-days, outperforming BiT-L (ResNet152x4, same JFT pre-training: ImageNet 87.54, VTAB 76.29) on all reported tasks at a fraction of BiT-L's 9.9k core-days. Noisy Student (EfficientNet-L2) is listed at 88.4/88.5 on ImageNet at 12.3k core-days.
- **ViT-L/16 (public ImageNet-21k):** ImageNet 85.30, ReaL 88.62, CIFAR-100 93.25, VTAB 72.72 — at 0.23k core-days; the paper notes this run could be trained on a standard 8-core cloud TPUv3 in approximately 30 days.
- **VTAB decomposition (Figure 2):** ViT-H/14 outperforms the compared methods on Natural and Structured tasks; on Specialized tasks the top two models are similar. The paper cautions that pre-training efficiency may reflect schedule, optimiser, and weight decay as well as architecture, and supplies the controlled study in §4.4 for that reason.

## 3. Data requirements and scaling (§§4.3–4.4)

- **Small data favours the CNN bias.** Pre-trained on ImageNet alone, ViT-Large underperforms ViT-Base despite moderate regularisation; at ImageNet-21k their performances are similar; only at JFT-300M does the larger model show its full benefit. In subset experiments (9M / 30M / 90M / full JFT-300M, few-shot linear accuracy, early stopping), ViT overfits more than compute-comparable ResNets on smaller subsets — e.g. ViT-B/32 performs much worse than ResNet50 on the 9M subset and better on 90M+ subsets. The paper's reading: convolutional bias helps on smaller data; at larger scale, learning the patterns directly is sufficient and can be beneficial.
- **Controlled scaling study (§4.4, transfer from JFT-300M).** Across 7 ResNets, 6 ViTs, and 5 hybrids, ViT dominates ResNet on the performance/compute trade-off, using approximately 2–4× less compute for the same performance averaged over five datasets. Hybrids slightly outperform pure ViT at small budgets and the gap vanishes for larger models. Within the range tried, ViT does not saturate.

## 4. Inspection and self-supervision (§§4.5–4.6)

- **Embedding and positions.** Top principal components of the patch-embedding filters resemble plausible basis functions for fine structure within a patch. Learned position embeddings encode distance and row–column structure — closer patches have more similar embeddings — which the paper offers as the explanation for why hand-crafted 2D-aware embeddings do not help.
- **Attention distance.** Some heads attend across most of the image already in the lowest layers, while others stay consistently local in low layers (less pronounced in hybrids, suggesting a role similar to early convolutions); attention distance grows with depth, and the model attends to semantically relevant regions for classification (Figure 6).
- **Self-supervision (§4.6).** A preliminary masked-patch-prediction experiment, mimicking BERT's masked language modelling, lifts the smaller ViT-B/16 to 79.9% on ImageNet — about 2 points above training from scratch and still about 4 points behind supervised pre-training. Contrastive pre-training is explicitly left to future work.

## The honesty box: what this paper does NOT show

- The evaluation is image classification only. Detection, segmentation, and other vision tasks are named in the conclusion as remaining challenges, not results; no such result is taught from this seed.
- The best figures depend on the in-house JFT-300M corpus, which is not public. The public-corpus result is the ImageNet-21k row, carried alongside the JFT rows above, not replaced by them.
- Self-supervised pre-training is a preliminary experiment with a stated gap to supervised pre-training; it is not a demonstration that self-supervision closes that gap.
- No post-2021 vision system, training recipe, or leaderboard standing is characterised. The comparisons are to the paper's named contemporaries (BiT, Noisy Student) under its own protocol.

## The synthesis: scale substitutes for built-in structure

1. **Patches are the tokenisation.** The entire transfer from NLP is one move — treat a flattened patch as a word — plus a classification token borrowed from BERT and learned 1D positions. Everything else is the standard encoder, used almost out of the box, which is why scalable NLP implementations carry over. (This seed's synthesis of §3.)
2. **Inductive bias is a small-data subsidy.** The same missing biases that cost a few points on ImageNet alone stop mattering — and then become an advantage — as pre-training data grows by orders of magnitude; the data-requirement experiments, not the headline table, carry that claim. (This seed's synthesis of §4.3.)
3. **Compute accounting is part of the result.** The headline comparison is accuracy at a stated pre-training cost (2.5k / 0.68k / 0.23k vs 9.9k / 12.3k core-days), and the controlled study prices the architecture at 2–4× less compute for equal transfer performance. A score without its core-days is half the paper's claim. (This seed's synthesis of §§4.2, 4.4.)
4. **Learned positions replace designed geometry.** That 1D learned embeddings recover distance and row–column structure from data is the paper's internal evidence that the 2D prior can be learned rather than built in — at sufficient scale. (This seed's synthesis of §4.5.)

## Fair-use note

This summary restates one public research paper in original prose, with every source linked and dated. The paper's defined terms (Vision Transformer / ViT in its stated sense) and its reported counts and scores are data. The paper's text is not reproduced beyond short defined terms. Direct quotation across this seed's outputs is kept well under 50 words for the work.
