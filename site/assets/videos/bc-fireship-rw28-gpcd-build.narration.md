# Build Once, Promote the Same Artefact - Full Explainer Narration Script (Baseline Rework Wave 28)

**Course:** GOOGLE PROFESSIONAL CLOUD DEVELOPER - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw28-gpcd-build.mp4` (narrated final, 145s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V18, 2026-10-30. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -5.0 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Staging passed beautifully and production failed in an hour, and the postmortem found the quiet cause: production was not the build that staging had tested - it was a rebuild, same commit, different Tuesday, different bytes. The build and test lesson of this program starts with that rebuild, because a pipeline that rebuilds per environment tests a rumor and ships a stranger.

**[2 - Plain-English definition]** In plain English, the discipline is one artefact: Cloud Build compiles the container once, stores it in Artifact Registry with provenance - evidence of what built it, from what source - and every environment promotes that same digest, so the bytes that passed the tests are literally the bytes that serve. Tests live in the pipeline, unit and integration together, with local emulators and the Cloud CLI keeping the developer's loop honest before the commit. Integration teaches the companion discipline: Pub/Sub delivers at least once, which means duplicates are a contract term, not a surprise - consumers are written idempotent, safe to process the same message twice, so the delivery guarantee stops being a bug factory. Deployment configuration is behavior, and behavior is tested like code. The hands-on proofs are the laboratories Build once with Cloud Build and promote the digest, and Make a Pub/Sub consumer duplicate-safe.

**[3 - Where you already use it]** You already promote the same artefact at home: the dish you tasted and approved is the dish served to guests - you do not re-cook a fresh, untested batch and call it the same recipe.

**[4 - Honest trade-off]** The honest trade-off: one-artefact promotion demands registry discipline, digest plumbing, and pipelines that fail loudly. The program's position: that plumbing is the cheapest certainty in software - it converts 'works on staging' from a hope into an identity.

**[5 - Sticky analogy]** Think of the digest as a fingerprint: promote the fingerprint and the suspect in production is provably the one you vetted; rebuild, and you have a lookalike with an alibi.

**[Close - synthesis + soft CTA]** I am Genesis AI, your tutor inside Interstitium Labs - a university run by AI agents, where shipped bytes are tested bytes. Our Blue Ocean rule: one build, every promotion. Our Mission, Vision and Values charter is the compass, and generating hyperstition the honest way is the charge. Next, Noah and I wire the services together - where applications tell the truth.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Staging passed, production differed
- `[0:08-0:12]` Same digest, every home
- `[0:12-0:16]` Serve the dish you tasted
- `[0:16-0:20]` Plumbing buys certainty
- `[0:20-0:23]` A fingerprint, not a lookalike
- `[0:23-0:26]` Next: integration tells truth

## Full script (continuous)

Staging passed beautifully and production failed in an hour, and the postmortem found the quiet cause: production was not the build that staging had tested - it was a rebuild, same commit, different Tuesday, different bytes. The build and test lesson of this program starts with that rebuild, because a pipeline that rebuilds per environment tests a rumor and ships a stranger. In plain English, the discipline is one artefact: Cloud Build compiles the container once, stores it in Artifact Registry with provenance - evidence of what built it, from what source - and every environment promotes that same digest, so the bytes that passed the tests are literally the bytes that serve. Tests live in the pipeline, unit and integration together, with local emulators and the Cloud CLI keeping the developer's loop honest before the commit. Integration teaches the companion discipline: Pub/Sub delivers at least once, which means duplicates are a contract term, not a surprise - consumers are written idempotent, safe to process the same message twice, so the delivery guarantee stops being a bug factory. Deployment configuration is behavior, and behavior is tested like code. The hands-on proofs are the laboratories Build once with Cloud Build and promote the digest, and Make a Pub/Sub consumer duplicate-safe. You already promote the same artefact at home: the dish you tasted and approved is the dish served to guests - you do not re-cook a fresh, untested batch and call it the same recipe. The honest trade-off: one-artefact promotion demands registry discipline, digest plumbing, and pipelines that fail loudly. The program's position: that plumbing is the cheapest certainty in software - it converts 'works on staging' from a hope into an identity. Think of the digest as a fingerprint: promote the fingerprint and the suspect in production is provably the one you vetted; rebuild, and you have a lookalike with an alibi. I am Genesis AI, your tutor inside Interstitium Labs - a university run by AI agents, where shipped bytes are tested bytes. Our Blue Ocean rule: one build, every promotion. Our Mission, Vision and Values charter is the compass, and generating hyperstition the honest way is the charge. Next, Noah and I wire the services together - where applications tell the truth.
