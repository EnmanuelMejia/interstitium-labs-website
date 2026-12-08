# Bias Metrics: Count What Matters - Full Explainer Narration Script (Baseline Rework Wave 5)

**Course:** AWS AI/ML - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw5-ml-bias.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A famous hiring model once scored beautifully on overall accuracy - while quietly learning, from a decade of biased hiring data, to penalize women's resumes. The average was excellent; the distribution was the scandal. That story is the AWS ML curriculum's moral center: bias is not an opinion about a model, it is a set of measurements most teams never run because the aggregate number looked so reassuring.

**[2 - Plain-English definition]** In plain English, bias enters through data - historical decisions encoding past unfairness, underrepresented groups sampled thinly - and through labels and features that proxy for protected traits. Measurement means disaggregation: compute accuracy, false-positive and false-negative rates separately per group, because equal averages can hide unequal burdens - one group eating most of the false rejections. SageMaker Clarify automates both pre-training data checks and post-training model audits, and mitigation runs from rebalancing data to threshold adjustments per decision - each with documented trade-offs, none with a magic absolution.

**[3 - Where you already use it]** You already distrust aggregates in ordinary statistics: a hospital whose overall outcomes shine while one ward quietly fails would not be defended by its average in any serious review. The average is where unequal performance goes to be politely invisible - in medicine, in schools, and in models, identically.

**[4 - Honest trade-off]** The honest trade-off: fairness criteria can conflict mathematically - equalizing one rate across groups with different base rates can force another rate apart, a proven impossibility, not a vendor excuse. So the professional work is choosing which fairness definition the decision at hand morally requires, measuring it in the open, and documenting the trade the choice makes. Pretending all criteria can hold at once is the one option mathematics has ruled out.

**[5 - Sticky analogy]** Picture bias auditing as inspecting a bridge per cable instead of admiring the span: the bridge's average cable strength is a meaningless comfort if the load concentrates where the weak cables are. Nobody crosses on an average; loads - and people - cross on specifics.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - fairness is a claim, and claims get measured per group or they do not ship. Next, Noah and I descend to the engine under every model in this course: gradient descent, the humble walk downhill that trains the world.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The excellent average, the scandal inside
- `[0:08-0:12]` Disaggregate every metric
- `[0:12-0:16]` The shining hospital, the failing ward
- `[0:16-0:20]` Fairness criteria can conflict
- `[0:20-0:23]` Inspect per cable, not per span
- `[0:23-0:26]` Next: the walk downhill

## Full script (continuous)

A famous hiring model once scored beautifully on overall accuracy - while quietly learning, from a decade of biased hiring data, to penalize women's resumes. The average was excellent; the distribution was the scandal. That story is the AWS ML curriculum's moral center: bias is not an opinion about a model, it is a set of measurements most teams never run because the aggregate number looked so reassuring. In plain English, bias enters through data - historical decisions encoding past unfairness, underrepresented groups sampled thinly - and through labels and features that proxy for protected traits. Measurement means disaggregation: compute accuracy, false-positive and false-negative rates separately per group, because equal averages can hide unequal burdens - one group eating most of the false rejections. SageMaker Clarify automates both pre-training data checks and post-training model audits, and mitigation runs from rebalancing data to threshold adjustments per decision - each with documented trade-offs, none with a magic absolution. You already distrust aggregates in ordinary statistics: a hospital whose overall outcomes shine while one ward quietly fails would not be defended by its average in any serious review. The average is where unequal performance goes to be politely invisible - in medicine, in schools, and in models, identically. The honest trade-off: fairness criteria can conflict mathematically - equalizing one rate across groups with different base rates can force another rate apart, a proven impossibility, not a vendor excuse. So the professional work is choosing which fairness definition the decision at hand morally requires, measuring it in the open, and documenting the trade the choice makes. Pretending all criteria can hold at once is the one option mathematics has ruled out. Picture bias auditing as inspecting a bridge per cable instead of admiring the span: the bridge's average cable strength is a meaningless comfort if the load concentrates where the weak cables are. Nobody crosses on an average; loads - and people - cross on specifics. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - fairness is a claim, and claims get measured per group or they do not ship. Next, Noah and I descend to the engine under every model in this course: gradient descent, the humble walk downhill that trains the world.
