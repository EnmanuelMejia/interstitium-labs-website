# ILE: Modules, Service Programs, and Binding by Design - Full Explainer Narration Script (Batch B44 - Build to Baseline)

**Course:** MIDRANGE ILE RPG PROGRAMMING (IBM i)  
**Video:** `bc-bbg-rpg-ile.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Monoliths were not a moral failure; they were the default physics of early business computing - one program, one compile, one author who understood it, one terrifying change window. IBM's answer, ILE in the 1990s, imported the component ideas of the wider industry into the platform's heart, and RPG, COBOL, C, and CL all learned to build in pieces and bind with intent.

**[2 - Plain-English definition]** In plain English, a module is compiled source - procedures, not yet a runnable object. Modules bind by copy into a program for static, self-contained delivery, or by reference into service programs: shared libraries whose export lists are public contracts of procedures other programs call. Binding directories act as the linker's phone book, resolving which service programs satisfy a program's imports at creation time. Activation groups scope the runtime resources - files, memory, commitment control - giving long-running jobs clean lifetimes for their state. Procedures with prototyped calls and parameter checking replace the era's free-form parameter roulette.

**[3 - Where you already use it]** You already build this way in a good kitchen: knife skills, sauce bases, and stock are service programs - mastered once, exported to every dish - while tonight's menu is a program binding them by reference; tomorrow's menu reuses the same stock without re-boiling the bones, and changing the stock's recipe is a contract renegotiation with every dish on the card.

**[4 - Honest trade-off]** The honest trade-off: components multiply both reuse and governance. Signature mismatches, service-program versioning, and activation-group leaks - resources outliving their welcome in a never-ending job - are ILE's characteristic production mysteries, each debuggable only by shops that document their binding conventions. The platform gives contracts; the shop must still keep a registry of who promised what.

**[5 - Sticky analogy]** Think of ILE as the difference between a folk band where everyone plays everything by ear and an orchestra with published parts: the score - prototypes, exports, binding lists - is overhead right up until sixty musicians must change the ending together, in production, without a rehearsal.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - an export list is a claim; we keep ours versioned. Next, Noah and I visit the interface generations of RPG actually meet at work: the 5250 screen, subfiles, and the pattern that still runs a million desks.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Monoliths were the default physics
- `[0:08-0:12]` Modules, exports, phone books, lifetimes
- `[0:12-0:16]` Stock, exported to every dish
- `[0:16-0:20]` Governance is reuse's tax
- `[0:20-0:23]` Published parts for sixty musicians
- `[0:23-0:26]` Next: screens and subfiles

## Full script (continuous)

Monoliths were not a moral failure; they were the default physics of early business computing - one program, one compile, one author who understood it, one terrifying change window. IBM's answer, ILE in the 1990s, imported the component ideas of the wider industry into the platform's heart, and RPG, COBOL, C, and CL all learned to build in pieces and bind with intent. In plain English, a module is compiled source - procedures, not yet a runnable object. Modules bind by copy into a program for static, self-contained delivery, or by reference into service programs: shared libraries whose export lists are public contracts of procedures other programs call. Binding directories act as the linker's phone book, resolving which service programs satisfy a program's imports at creation time. Activation groups scope the runtime resources - files, memory, commitment control - giving long-running jobs clean lifetimes for their state. Procedures with prototyped calls and parameter checking replace the era's free-form parameter roulette. You already build this way in a good kitchen: knife skills, sauce bases, and stock are service programs - mastered once, exported to every dish - while tonight's menu is a program binding them by reference; tomorrow's menu reuses the same stock without re-boiling the bones, and changing the stock's recipe is a contract renegotiation with every dish on the card. The honest trade-off: components multiply both reuse and governance. Signature mismatches, service-program versioning, and activation-group leaks - resources outliving their welcome in a never-ending job - are ILE's characteristic production mysteries, each debuggable only by shops that document their binding conventions. The platform gives contracts; the shop must still keep a registry of who promised what. Think of ILE as the difference between a folk band where everyone plays everything by ear and an orchestra with published parts: the score - prototypes, exports, binding lists - is overhead right up until sixty musicians must change the ending together, in production, without a rehearsal. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - an export list is a claim; we keep ours versioned. Next, Noah and I visit the interface generations of RPG actually meet at work: the 5250 screen, subfiles, and the pattern that still runs a million desks.
