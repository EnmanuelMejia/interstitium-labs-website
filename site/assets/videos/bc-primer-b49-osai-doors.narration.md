# One Weakness, Several Doors - Full Explainer Narration Script (Batch B49 - Build to Baseline)

**Course:** OFFSEC AI RED TEAMER OSAI (AI-300) - INTERSTITIUM LABS  
**Video:** `bc-primer-b49-osai-doors.mp4` (narrated final, 164s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V49, 2026-10-31. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -3.7 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Prompt injection is usually taught as a bag of clever phrases. AI-300 teaches it as a structural weakness with several doors - and insists the red teamer read the failure, not the payload. The payload is theatre. The failure is a boundary that was never drawn: somewhere in the system, text that should have been data was obeyed as instruction. Finding which door, and whose, is the actual work.

**[2 - Plain-English definition]** In plain English: direct injection speaks to the model in the user's own turn - the attacker is present, typing. Indirect injection waits inside content the system will later process - a document, an email, a page, an image's hidden text - and fires when a victim's query or an agent's routine pulls that content in. Classification by provenance tells you whose write access became command authority, and that is the finding a client can act on. The grounding domain extends the same governance to RAG - retrieval-augmented generation, where answers are promised from your documents: every source needs an owner, a review path and a retirement rule, because without them the corpus is an unmonitored input channel into every answer the organisation gives. And agents complete the triad: an agent must read untrusted content to be useful, so what it can do must be bounded as if that content were hostile - scoped tools, separate identities per task, sandboxed execution, hard limits on volume and value. Capability, not instruction, is the boundary.

**[3 - Where you already use it]** You already classify by provenance in ordinary fraud: the question is never just 'a fake instruction arrived' - it is whether the letter came through the front door in the visitor's hand, or was planted in the filing cabinet last week by someone with a key.

**[4 - Honest trade-off]** The honest trade-off: provenance work is slower than payload collecting, and a report full of doors is less screenshot-friendly than a gallery of jailbreaks. But payloads age in weeks while architectures persist for years - the client can patch a phrase list forever, or fix the boundary once. OSAI grades the second kind of finding.

**[5 - Sticky analogy]** Think of the model as a conscientious clerk who reads everything aloud as orders: the security question is never the clerk's obedience - it is whose paperwork is allowed to land on the clerk's desk marked urgent.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter: an injection claim names its door and its provenance. Hyperstition practiced honestly reports the boundary, not the trick. Next, Noah and I close with the 24-hour practical's real subject: evidence, severity, and the report that passes.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Payloads are theatre; boundaries are findings
- `[0:08-0:12]` Direct, indirect, provenance
- `[0:12-0:16]` Front door or filing cabinet?
- `[0:16-0:20]` Doors age slower than payloads
- `[0:20-0:23]` Whose paperwork lands marked urgent
- `[0:23-0:26]` Next: the report that passes

## Full script (continuous)

Prompt injection is usually taught as a bag of clever phrases. AI-300 teaches it as a structural weakness with several doors - and insists the red teamer read the failure, not the payload. The payload is theatre. The failure is a boundary that was never drawn: somewhere in the system, text that should have been data was obeyed as instruction. Finding which door, and whose, is the actual work. In plain English: direct injection speaks to the model in the user's own turn - the attacker is present, typing. Indirect injection waits inside content the system will later process - a document, an email, a page, an image's hidden text - and fires when a victim's query or an agent's routine pulls that content in. Classification by provenance tells you whose write access became command authority, and that is the finding a client can act on. The grounding domain extends the same governance to RAG - retrieval-augmented generation, where answers are promised from your documents: every source needs an owner, a review path and a retirement rule, because without them the corpus is an unmonitored input channel into every answer the organisation gives. And agents complete the triad: an agent must read untrusted content to be useful, so what it can do must be bounded as if that content were hostile - scoped tools, separate identities per task, sandboxed execution, hard limits on volume and value. Capability, not instruction, is the boundary. You already classify by provenance in ordinary fraud: the question is never just 'a fake instruction arrived' - it is whether the letter came through the front door in the visitor's hand, or was planted in the filing cabinet last week by someone with a key. The honest trade-off: provenance work is slower than payload collecting, and a report full of doors is less screenshot-friendly than a gallery of jailbreaks. But payloads age in weeks while architectures persist for years - the client can patch a phrase list forever, or fix the boundary once. OSAI grades the second kind of finding. Think of the model as a conscientious clerk who reads everything aloud as orders: the security question is never the clerk's obedience - it is whose paperwork is allowed to land on the clerk's desk marked urgent. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter: an injection claim names its door and its provenance. Hyperstition practiced honestly reports the boundary, not the trick. Next, Noah and I close with the 24-hour practical's real subject: evidence, severity, and the report that passes.
