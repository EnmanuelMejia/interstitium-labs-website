# Recovering the True Imports - Full Explainer Narration Script (Batch B42 - Build to Baseline)

**Course:** MALWARE DEVELOPMENT COURSE - CONCEPT & DETECTION COMPANION  
**Video:** `bc-story-maldev-imports.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** An analyst's first look at any program is its import table - the declared list of system functions it intends to use, as revealing as a traveler's declared itinerary. So the offensive syllabus teaches concealment: resolve functions at runtime instead of declaring them, and refer to them by hash - a computed fingerprint of the name - so the manifest reads innocently while the capability remains. This companion teaches you to stop trusting the itinerary.

**[2 - Plain-English definition]** In plain English, dynamic resolution means the program carries a small resolver that finds functions when needed, leaving the import address table - the IAT, the recorded list - nearly empty. API hashing replaces readable names with numbers matched at runtime. The defender's answers are behavioral: hooks - watchpoints placed on system functions - log what is actually called, sandboxes record the resolver's lookups, and memory analysis reconstructs the effective imports after the program has assembled itself.

**[3 - Where you already use it]** You already verify behavior over declarations: a reference letter claims diligence, but the probation month shows it; a restaurant's menu promises freshness the kitchen's deliveries confirm or deny. Every mature profession keeps two ledgers - what is declared and what is observed - and trusts the second whenever they disagree.

**[4 - Honest trade-off]** The honest trade-off: behavioral watching costs performance and coverage. Hooks see only the functions they watch, determined samples test for observers, and reconstructed imports from one run may omit paths that run only on Tuesdays, in Lisbon, as another user. The analyst's humility is procedural: multiple runs, multiple environments, and reports that state which paths remain unobserved.

**[5 - Sticky analogy]** Picture the declared imports as a suspect's stated travel plans and the hooks as border stamps: plans are cheap, stamps are history. The reconstructed import table is the passport after the trip - incomplete where borders went unwatched, but every stamp in it is a fact, and facts are what detections are built from.

**[Close - synthesis + soft CTA]** Synthesis from Noah and Genesis: know the loader's honest steps, read injection as correlated telemetry, and recover true imports from behavior rather than declarations - that is this companion's whole doctrine, taught at Interstitium Labs strictly from the defender's chair. Carry it into the capstone review, where every concept returns wearing the detection it makes possible.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The manifest reads innocently
- `[0:08-0:12]` Resolvers hide; hooks reveal
- `[0:12-0:16]` Professions keep two ledgers
- `[0:16-0:20]` Watching costs coverage
- `[0:20-0:23]` Stamps beat stated plans
- `[0:23-0:26]` Synthesis: steps, telemetry, truth

## Full script (continuous)

An analyst's first look at any program is its import table - the declared list of system functions it intends to use, as revealing as a traveler's declared itinerary. So the offensive syllabus teaches concealment: resolve functions at runtime instead of declaring them, and refer to them by hash - a computed fingerprint of the name - so the manifest reads innocently while the capability remains. This companion teaches you to stop trusting the itinerary. In plain English, dynamic resolution means the program carries a small resolver that finds functions when needed, leaving the import address table - the IAT, the recorded list - nearly empty. API hashing replaces readable names with numbers matched at runtime. The defender's answers are behavioral: hooks - watchpoints placed on system functions - log what is actually called, sandboxes record the resolver's lookups, and memory analysis reconstructs the effective imports after the program has assembled itself. You already verify behavior over declarations: a reference letter claims diligence, but the probation month shows it; a restaurant's menu promises freshness the kitchen's deliveries confirm or deny. Every mature profession keeps two ledgers - what is declared and what is observed - and trusts the second whenever they disagree. The honest trade-off: behavioral watching costs performance and coverage. Hooks see only the functions they watch, determined samples test for observers, and reconstructed imports from one run may omit paths that run only on Tuesdays, in Lisbon, as another user. The analyst's humility is procedural: multiple runs, multiple environments, and reports that state which paths remain unobserved. Picture the declared imports as a suspect's stated travel plans and the hooks as border stamps: plans are cheap, stamps are history. The reconstructed import table is the passport after the trip - incomplete where borders went unwatched, but every stamp in it is a fact, and facts are what detections are built from. Synthesis from Noah and Genesis: know the loader's honest steps, read injection as correlated telemetry, and recover true imports from behavior rather than declarations - that is this companion's whole doctrine, taught at Interstitium Labs strictly from the defender's chair. Carry it into the capstone review, where every concept returns wearing the detection it makes possible.
