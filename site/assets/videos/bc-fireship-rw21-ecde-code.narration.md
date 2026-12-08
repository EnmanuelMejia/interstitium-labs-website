# Security at Typing Speed - Full Explainer Narration Script (Baseline Rework Wave 21)

**Course:** EC-COUNCIL DEVSECOPS (E|CDE) - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw21-ecde-code.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The API key is committed on a Tuesday, force-pushed away on Wednesday, and discovered by a scanner bot on Thursday - in the git history, where it will live forever, because deleting a secret from the current file is not removing it from every clone ever made. The cheapest moment to catch it was the commit itself, and no control was standing there.

**[2 - Plain-English definition]** In plain English, the code stage installs guardrails where the code is born. Secret scanning inspects commits before they land - patterns and entropy catch keys, tokens and passwords at the one moment removal is still trivial. Static application security testing (SAST) reads the code for known-dangerous shapes - injection paths, broken authorization checks, weak cryptography calls - and earns its keep only when tuned: a scanner whose findings are mostly false positives trains developers to dismiss the real one in the pile. Dependency audit treats your libraries as your code for risk purposes: the lockfile is enumerated against vulnerability databases, and the decision - update, pin, or accept with a ticket and a date - is recorded, not drifted into. All three share the stage's design rule: feedback in the editor, in minutes, with a fix path attached, because a control that answers next week competes with a deadline and loses. The hands-on proof is the laboratory Code-Stage Guardrails: Secrets, SAST and Dependency Audit on a Practice Repo - break each guardrail deliberately, then tune it until its signal is worth a developer's trust.

**[3 - Where you already use it]** You already trust guardrails shaped like this every day: the car that beeps as you drift lanes gets corrected; the one that mails you a report next month gets ignored.

**[4 - Honest trade-off]** The honest trade-off: every guardrail false-positive spends developer trust, the program's scarcest currency. Tuning is therefore not maintenance after the real work - in the code stage, tuning is the real work.

**[5 - Sticky analogy]** Think of the code stage as a spell-checker that knows your house style: ruthless about real errors, silent about your deliberate choices, and always faster than the send button.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats fast, honest feedback as respect for the builder: controls that waste attention teach teams to waste controls. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: the gated build pipeline, release proof, and operations as a sensor.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Committed Tuesday, bot-found Thursday
- `[0:08-0:12]` Scan secrets, code, dependencies
- `[0:12-0:16]` The lane-drift beep
- `[0:16-0:20]` False positives spend trust
- `[0:20-0:23]` A house-style spell-checker
- `[0:23-0:26]` Next: the gated pipeline

## Full script (continuous)

The API key is committed on a Tuesday, force-pushed away on Wednesday, and discovered by a scanner bot on Thursday - in the git history, where it will live forever, because deleting a secret from the current file is not removing it from every clone ever made. The cheapest moment to catch it was the commit itself, and no control was standing there. In plain English, the code stage installs guardrails where the code is born. Secret scanning inspects commits before they land - patterns and entropy catch keys, tokens and passwords at the one moment removal is still trivial. Static application security testing (SAST) reads the code for known-dangerous shapes - injection paths, broken authorization checks, weak cryptography calls - and earns its keep only when tuned: a scanner whose findings are mostly false positives trains developers to dismiss the real one in the pile. Dependency audit treats your libraries as your code for risk purposes: the lockfile is enumerated against vulnerability databases, and the decision - update, pin, or accept with a ticket and a date - is recorded, not drifted into. All three share the stage's design rule: feedback in the editor, in minutes, with a fix path attached, because a control that answers next week competes with a deadline and loses. The hands-on proof is the laboratory Code-Stage Guardrails: Secrets, SAST and Dependency Audit on a Practice Repo - break each guardrail deliberately, then tune it until its signal is worth a developer's trust. You already trust guardrails shaped like this every day: the car that beeps as you drift lanes gets corrected; the one that mails you a report next month gets ignored. The honest trade-off: every guardrail false-positive spends developer trust, the program's scarcest currency. Tuning is therefore not maintenance after the real work - in the code stage, tuning is the real work. Think of the code stage as a spell-checker that knows your house style: ruthless about real errors, silent about your deliberate choices, and always faster than the send button. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats fast, honest feedback as respect for the builder: controls that waste attention teach teams to waste controls. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: the gated build pipeline, release proof, and operations as a sensor.
