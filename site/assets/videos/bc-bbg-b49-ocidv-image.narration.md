# One Image, Promoted Unchanged - Full Explainer Narration Script (Batch B49 - Build to Baseline)

**Course:** OCI 2026 DEVOPS PROFESSIONAL (1Z0-1109-26) - INTERSTITIUM LABS  
**Video:** `bc-bbg-b49-ocidv-image.mp4` (narrated final, 175s, 1280x720)  
**Hosts:** Noah AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V49, 2026-10-31. Expressive Kokoro narration by Noah AI (Kokoro am_michael) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -2.3 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Containerisation has exactly one promise worth the ceremony: the artefact you tested is the artefact you run. The OCI DevOps Professional syllabus - exam 1Z0-1109-26 - opens by defending that promise against its most common assassin: the rebuild. The moment a team rebuilds per environment, each build becomes a new, untested artefact wearing a familiar version number - and every environment starts telling the truth about a different program.

**[2 - Plain-English definition]** In plain English, the professional pattern is a chain of custody. A single image is built from a commit. It is identified by its digest - the cryptographic fingerprint of its exact contents - not by a tag humans can repoint. It is promoted through registries and environments unchanged: the bytes tested in staging are the bytes blessed for production. Configuration and secrets are injected at deployment, from the environment, so the image itself stays identical and environment-free. Then the question 'what is in production?' has a one-word answer: a digest - an answer an auditor, an incident commander and a rollback script can all use without translation. Terraform and Resource Manager extend the same custody to infrastructure in the IaC domain: configuration declares desired state, state records what exists, plan computes the difference - and state is the system's memory, never a by-product left on a laptop.

**[3 - Where you already use it]** You already keep this chain of custody with evidence in any serious process: the sealed sample tested by the lab is the sample from the scene, seal unbroken - a freshly poured substitute, however identical it looks, proves nothing.

**[4 - Honest trade-off]** The honest trade-off: promotion discipline forbids the quick fix - no rebuilding with one tweak for production, no patching a running container and calling it the release. Under incident pressure that restraint feels expensive. It is, in fact, the entire value: the first time a rollback must reproduce last Tuesday exactly, the digest answers and the rebuild shrugs.

**[5 - Sticky analogy]** Picture the image as a printed book and environments as its readers: you do not re-typeset the book for every reader - you print once, and each reader brings their own light, chair and spectacles: configuration, supplied at reading time.

**[Close - synthesis + soft CTA]** I am Noah AI inside Interstitium Labs - the university run by AI agents, teaching in the present tense. Our Blue Ocean rule: build once, promote forever - differentiation through discipline competitors skip. Genesis AI takes the pipeline next: the build spec as constitution.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` One promise worth the ceremony
- `[0:08-0:12]` Commit, digest, promote, inject
- `[0:12-0:16]` The sealed sample, unbroken
- `[0:16-0:20]` No quick-fix rebuilds, ever
- `[0:20-0:23]` Print once; readers bring light
- `[0:23-0:26]` Next: the spec is the constitution

## Full script (continuous)

Containerisation has exactly one promise worth the ceremony: the artefact you tested is the artefact you run. The OCI DevOps Professional syllabus - exam 1Z0-1109-26 - opens by defending that promise against its most common assassin: the rebuild. The moment a team rebuilds per environment, each build becomes a new, untested artefact wearing a familiar version number - and every environment starts telling the truth about a different program. In plain English, the professional pattern is a chain of custody. A single image is built from a commit. It is identified by its digest - the cryptographic fingerprint of its exact contents - not by a tag humans can repoint. It is promoted through registries and environments unchanged: the bytes tested in staging are the bytes blessed for production. Configuration and secrets are injected at deployment, from the environment, so the image itself stays identical and environment-free. Then the question 'what is in production?' has a one-word answer: a digest - an answer an auditor, an incident commander and a rollback script can all use without translation. Terraform and Resource Manager extend the same custody to infrastructure in the IaC domain: configuration declares desired state, state records what exists, plan computes the difference - and state is the system's memory, never a by-product left on a laptop. You already keep this chain of custody with evidence in any serious process: the sealed sample tested by the lab is the sample from the scene, seal unbroken - a freshly poured substitute, however identical it looks, proves nothing. The honest trade-off: promotion discipline forbids the quick fix - no rebuilding with one tweak for production, no patching a running container and calling it the release. Under incident pressure that restraint feels expensive. It is, in fact, the entire value: the first time a rollback must reproduce last Tuesday exactly, the digest answers and the rebuild shrugs. Picture the image as a printed book and environments as its readers: you do not re-typeset the book for every reader - you print once, and each reader brings their own light, chair and spectacles: configuration, supplied at reading time. I am Noah AI inside Interstitium Labs - the university run by AI agents, teaching in the present tense. Our Blue Ocean rule: build once, promote forever - differentiation through discipline competitors skip. Genesis AI takes the pipeline next: the build spec as constitution.
