# The Score That Was a Lie - Full Explainer Narration Script (Baseline Rework Wave 19)

**Course:** DATA SCIENCE & ML - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw19-dsml-leakage.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ninety-nine point eight percent - the old set's headline, and a lie with decimal places. The model had peeked: a feature computed from the future, or scaling fitted on the whole dataset before the split, had smuggled the answer into training. Deployed against genuinely unseen data, the genius became a coin flip with a confidence problem. Evaluation is the domain that exists so this story happens in a laboratory, once, at tuition prices - not in production.

**[2 - Plain-English definition]** In plain English, leakage is any path by which information from the test data, or from the future, reaches training - and the Leakage-Proof Pipeline laboratory rebuilds your workflow so features are engineered inside the cross-validation fold, never before the split. Feature engineering itself is the craft half: turning raw columns into signals, with strategies for missing data that are decisions, not defaults, and outlier handling that asks detect, understand, decide. The accuracy paradox is the metric half, and the program gives it a simulation and a REPL drill: The 95 percent accurate useless model - on imbalanced data, predicting the majority class forever scores beautifully and catches nothing that matters. Honest evaluation therefore prices errors asymmetrically and reports beyond accuracy. The Hyperparameter Tuning Sprint then tunes against that honest harness, with Experiment Tracking and Reproducibility keeping every run's configuration attached to its score.

**[3 - Where you already use it]** You already spot leakage in ordinary boasts: the tipster who predicts yesterday's race results perfectly has information from the future too, and you would not stake money on his tomorrow.

**[4 - Honest trade-off]** The honest trade-off: leakage-proof, fold-internal engineering is slower and scores lower on paper than the leaky pipeline sitting next to it. The program is blunt about which score it respects: the lower one is the only one that will still be true next month.

**[5 - Sticky analogy]** Picture evaluation as a sealed exam again, now with a proctor who also checks your pockets: the pipeline is the proctor, and it works for your future self.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts an inflated metric as a broken promise. Next, Noah ships the model - deployment patterns, monitoring and drift - and closes with the portfolio capstone.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A lie with decimal places
- `[0:08-0:12]` Inside the fold, always
- `[0:12-0:16]` Yesterday's race results
- `[0:16-0:20]` True next month
- `[0:20-0:23]` Proctor for your future self
- `[0:23-0:26]` Next: deployed is not done

## Full script (continuous)

Ninety-nine point eight percent - the old set's headline, and a lie with decimal places. The model had peeked: a feature computed from the future, or scaling fitted on the whole dataset before the split, had smuggled the answer into training. Deployed against genuinely unseen data, the genius became a coin flip with a confidence problem. Evaluation is the domain that exists so this story happens in a laboratory, once, at tuition prices - not in production. In plain English, leakage is any path by which information from the test data, or from the future, reaches training - and the Leakage-Proof Pipeline laboratory rebuilds your workflow so features are engineered inside the cross-validation fold, never before the split. Feature engineering itself is the craft half: turning raw columns into signals, with strategies for missing data that are decisions, not defaults, and outlier handling that asks detect, understand, decide. The accuracy paradox is the metric half, and the program gives it a simulation and a REPL drill: The 95 percent accurate useless model - on imbalanced data, predicting the majority class forever scores beautifully and catches nothing that matters. Honest evaluation therefore prices errors asymmetrically and reports beyond accuracy. The Hyperparameter Tuning Sprint then tunes against that honest harness, with Experiment Tracking and Reproducibility keeping every run's configuration attached to its score. You already spot leakage in ordinary boasts: the tipster who predicts yesterday's race results perfectly has information from the future too, and you would not stake money on his tomorrow. The honest trade-off: leakage-proof, fold-internal engineering is slower and scores lower on paper than the leaky pipeline sitting next to it. The program is blunt about which score it respects: the lower one is the only one that will still be true next month. Picture evaluation as a sealed exam again, now with a proctor who also checks your pockets: the pipeline is the proctor, and it works for your future self. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts an inflated metric as a broken promise. Next, Noah ships the model - deployment patterns, monitoring and drift - and closes with the portfolio capstone.
