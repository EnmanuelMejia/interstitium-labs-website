# Eval Metrics: Beyond Accuracy - Full Explainer Narration Script (Baseline Rework Wave 3)

**Course:** AI LAB - ENGINEERING AROUND THE MODEL  
**Video:** `bc-3b1b-rw3-ailab-eval.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A fraud model once boasted ninety-nine percent accuracy while catching almost no fraud at all. The trick was arithmetic: fraud is rare, so predicting 'legitimate' for everything is almost always right - and completely useless. The metric congratulated the model for the base rate, the background frequency, while the losses walked past it smiling.

**[2 - Plain-English definition]** In plain English, accuracy is the share of all predictions that are correct. Precision is the share of your positive calls that were truly positive - of the alarms you raised, how many were real. Recall is the share of real positives you actually caught. For imbalanced problems, where one class is rare, precision and recall tell the truth accuracy hides, and their balance, the F1 score, is a truce, not a law - the costs of each error type should set the weights.

**[3 - Where you already use it]** You already think this way about a smoke alarm: one that never rings has perfect quiet and zero recall; one that rings at toast has heroic recall and miserable precision, and you unplug it within a week. You tuned that trade-off by what a miss costs versus what a false alarm costs - exactly the eval conversation.

**[4 - Honest trade-off]** The honest trade-off: there is no metric that forgives you for not knowing your costs. Optimizing recall floods reviewers with false alarms until they stop reading; optimizing precision lets real cases slip silently. Evaluation is a values decision wearing a lab coat, and pretending otherwise just hides who chose.

**[5 - Sticky analogy]** Picture accuracy as a student's overall GPA and precision-recall as the transcript: the GPA says B-plus; the transcript shows the A in gym and the D in the subject they were hired for. Hire from transcripts. Evaluate models from transcripts too.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims applies to our own scoreboards first. Price your errors, then pick your metric. Next, Noah grounds a model in your documents instead of its memory.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` 99 percent accurate, caught nothing
- `[0:08-0:12]` Precision, recall, and the truce
- `[0:12-0:16]` The smoke alarm you unplugged
- `[0:16-0:20]` Metrics are values in a lab coat
- `[0:20-0:23]` Hire from the transcript
- `[0:23-0:26]` Next: retrieval, grounded

## Full script (continuous)

A fraud model once boasted ninety-nine percent accuracy while catching almost no fraud at all. The trick was arithmetic: fraud is rare, so predicting 'legitimate' for everything is almost always right - and completely useless. The metric congratulated the model for the base rate, the background frequency, while the losses walked past it smiling. In plain English, accuracy is the share of all predictions that are correct. Precision is the share of your positive calls that were truly positive - of the alarms you raised, how many were real. Recall is the share of real positives you actually caught. For imbalanced problems, where one class is rare, precision and recall tell the truth accuracy hides, and their balance, the F1 score, is a truce, not a law - the costs of each error type should set the weights. You already think this way about a smoke alarm: one that never rings has perfect quiet and zero recall; one that rings at toast has heroic recall and miserable precision, and you unplug it within a week. You tuned that trade-off by what a miss costs versus what a false alarm costs - exactly the eval conversation. The honest trade-off: there is no metric that forgives you for not knowing your costs. Optimizing recall floods reviewers with false alarms until they stop reading; optimizing precision lets real cases slip silently. Evaluation is a values decision wearing a lab coat, and pretending otherwise just hides who chose. Picture accuracy as a student's overall GPA and precision-recall as the transcript: the GPA says B-plus; the transcript shows the A in gym and the D in the subject they were hired for. Hire from transcripts. Evaluate models from transcripts too. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims applies to our own scoreboards first. Price your errors, then pick your metric. Next, Noah grounds a model in your documents instead of its memory.
