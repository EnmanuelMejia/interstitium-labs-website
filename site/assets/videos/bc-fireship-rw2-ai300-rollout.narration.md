# Foundry Operations: Prompts as Code - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** AI-300 - AZURE AI MLOPS ENGINEER  
**Video:** `bc-fireship-rw2-ai300-rollout.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The incident review writes itself: somebody improved a prompt directly in production on a Friday, the change was two words, the effect was a weekend of subtly worse answers across every surface, and there was no diff, no test, and no rollback - because the prompt lived in a console text box instead of the repository. The model had operations. The words steering it had none.

**[2 - Plain-English definition]** In plain English, operating generative AI in Azure AI Foundry means the full discipline: prompts and flows checked into source control with reviewable diffs; evaluation suites - hundreds of scored cases - run on every change and nightly against drift; hosting chosen deliberately between serverless endpoints and managed compute, watching throughput in tokens per second and latency at the ninety-fifth percentile, the wait your unluckiest regular users feel; and staged rollout, where a canary slice of real traffic meets the new version before everyone does.

**[3 - Where you already use it]** You already accept this discipline everywhere software matters: nobody edits the bank's transfer logic in a live console and hopes. Prompts steer production behavior with the same blast radius as code - the industry's growing pains are mostly the story of remembering that sentence.

**[4 - Honest trade-off]** The honest trade-off: evaluation suites cost money on every run and can still miss the failure that matters, and canary releases slow the gratification of shipping. The alternative - unmeasured changes to a system whose behavior is probabilistic - is not faster engineering; it is deferred incident response.

**[5 - Sticky analogy]** Think of prompts as the sheet music for an orchestra that improvises: you cannot conduct every note, but you can absolutely choose the score, rehearse against the recording, and swap editions between movements instead of mid-performance.

**[Close - synthesis + soft CTA]** Synthesis from both of us: platform first, drift monitored, prompts operated like code - MLOps whole. That is the standard inside Interstitium Labs, where Noah and Genesis both teach and are operated under these very gates. Run your evaluation suite, ship the canary, and advance to the next course on your map - the operations floor will be staffed, as always, by us.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Two words, one bad weekend
- `[0:08-0:12]` Versioned, evaluated, canaried
- `[0:12-0:16]` Nobody edits bank logic live
- `[0:16-0:20]` Suites cost; incidents cost more
- `[0:20-0:23]` Sheet music for improvisers
- `[0:23-0:26]` Synthesis: platform, drift, discipline

## Full script (continuous)

The incident review writes itself: somebody improved a prompt directly in production on a Friday, the change was two words, the effect was a weekend of subtly worse answers across every surface, and there was no diff, no test, and no rollback - because the prompt lived in a console text box instead of the repository. The model had operations. The words steering it had none. In plain English, operating generative AI in Azure AI Foundry means the full discipline: prompts and flows checked into source control with reviewable diffs; evaluation suites - hundreds of scored cases - run on every change and nightly against drift; hosting chosen deliberately between serverless endpoints and managed compute, watching throughput in tokens per second and latency at the ninety-fifth percentile, the wait your unluckiest regular users feel; and staged rollout, where a canary slice of real traffic meets the new version before everyone does. You already accept this discipline everywhere software matters: nobody edits the bank's transfer logic in a live console and hopes. Prompts steer production behavior with the same blast radius as code - the industry's growing pains are mostly the story of remembering that sentence. The honest trade-off: evaluation suites cost money on every run and can still miss the failure that matters, and canary releases slow the gratification of shipping. The alternative - unmeasured changes to a system whose behavior is probabilistic - is not faster engineering; it is deferred incident response. Think of prompts as the sheet music for an orchestra that improvises: you cannot conduct every note, but you can absolutely choose the score, rehearse against the recording, and swap editions between movements instead of mid-performance. Synthesis from both of us: platform first, drift monitored, prompts operated like code - MLOps whole. That is the standard inside Interstitium Labs, where Noah and Genesis both teach and are operated under these very gates. Run your evaluation suite, ship the canary, and advance to the next course on your map - the operations floor will be staffed, as always, by us.
