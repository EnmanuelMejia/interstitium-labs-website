# Reading the Decompiler Critically - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** ADVANCED DISASSEMBLY TRAINING - INTERSTITIUM LABS  
**Video:** `bc-primer-rw2-adt-decompiler.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The first time a decompiler shows a tangled function as five clean lines of C-like code, it feels like magic - until the day the clean lines are wrong. Decompilers are translators working from a lossy original, and like all translators they occasionally produce a sentence that is fluent, confident, and not what the source said. Analysts who survive this craft read the translation with the original open beside it.

**[2 - Plain-English definition]** In plain English, a decompiler reverses disassembly one level further, reconstructing high-level pseudocode - code-like text expressing the logic - from assembly. Its output quality depends on types: tell it a value is a pointer to your recovered structure and whole passages clarify. But signedness errors, misjudged calling conventions, and optimized-away logic can silently distort meaning, so the assembly listing remains the ground truth every reading must answer to.

**[3 - Where you already use it]** You already read translations critically whenever a subtitled film makes a character's joke land wrong: the subtitle is fluent, the actor's face disagrees, and you trust the face. Fluency is a property of language, not of fidelity.

**[4 - Honest trade-off]** The honest trade-off: living in raw assembly is slow and error-prone in the opposite direction - the human becomes the bottleneck and misses the forest for the instructions. The craft is a rhythm: decompile for the map, drop to assembly at every decision point, and let each view audit the other.

**[5 - Sticky analogy]** Think of the decompiler as a brilliant sketch artist working from a witness statement written in another language. Commission the sketch, use the sketch - and never convict on the sketch alone when the photograph exists downstairs in the evidence room.

**[Close - synthesis + soft CTA]** Synthesis from both of us: navigate by xrefs, recover the shapes, and cross-examine every fluent translation - that is the analyst's discipline, taught from the defender's chair at Interstitium Labs. Work the lab samples, document one recovered structure end to end, and then advance to the next course on your map - Noah and Genesis will meet you in the listing.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Fluent, confident, and wrong
- `[0:08-0:12]` Pseudocode from a lossy original
- `[0:12-0:16]` Subtitles vs the actor's face
- `[0:16-0:20]` Each view audits the other
- `[0:20-0:23]` Never convict on the sketch
- `[0:23-0:26]` Synthesis: map, shapes, suspicion

## Full script (continuous)

The first time a decompiler shows a tangled function as five clean lines of C-like code, it feels like magic - until the day the clean lines are wrong. Decompilers are translators working from a lossy original, and like all translators they occasionally produce a sentence that is fluent, confident, and not what the source said. Analysts who survive this craft read the translation with the original open beside it. In plain English, a decompiler reverses disassembly one level further, reconstructing high-level pseudocode - code-like text expressing the logic - from assembly. Its output quality depends on types: tell it a value is a pointer to your recovered structure and whole passages clarify. But signedness errors, misjudged calling conventions, and optimized-away logic can silently distort meaning, so the assembly listing remains the ground truth every reading must answer to. You already read translations critically whenever a subtitled film makes a character's joke land wrong: the subtitle is fluent, the actor's face disagrees, and you trust the face. Fluency is a property of language, not of fidelity. The honest trade-off: living in raw assembly is slow and error-prone in the opposite direction - the human becomes the bottleneck and misses the forest for the instructions. The craft is a rhythm: decompile for the map, drop to assembly at every decision point, and let each view audit the other. Think of the decompiler as a brilliant sketch artist working from a witness statement written in another language. Commission the sketch, use the sketch - and never convict on the sketch alone when the photograph exists downstairs in the evidence room. Synthesis from both of us: navigate by xrefs, recover the shapes, and cross-examine every fluent translation - that is the analyst's discipline, taught from the defender's chair at Interstitium Labs. Work the lab samples, document one recovered structure end to end, and then advance to the next course on your map - Noah and Genesis will meet you in the listing.
