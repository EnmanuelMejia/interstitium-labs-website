# Type Recovery: Structures That Fit - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** ADVANCED DISASSEMBLY TRAINING - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw2-adt-types.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Compilation is a one-way shredder: the programmer's elegant structures - named fields, meaningful types - go in one side, and flat bytes with numeric offsets come out the other. Yet buried in those offsets is a fingerprint. When a program always touches bytes zero, eight, and sixteen together, it is whispering the shape of something it lost, and the analyst's craft is learning to hear it.

**[2 - Plain-English definition]** In plain English, a structure is a record of fields stored together - a name, a number, a pointer - and compiled code accesses each field by its offset, its distance from the record's start. Type recovery is the inference process: observe access patterns across the whole program, hypothesize a structure, apply it in the disassembler, and check whether every usage now reads sensibly. A structure that fits everywhere has probably recovered the programmer's original intent.

**[3 - Where you already use it]** You already do type recovery with flat-pack furniture parts dumped from the box: identical bolts cluster, the long panels pair, and by how the holes align you reconstruct which pieces were designed as one object - the blueprint is gone, the geometry confesses it.

**[4 - Honest trade-off]** The honest trade-off: a wrong structure is worse than none. Apply a seductive but false shape and the tool obediently renames a thousand accesses with your error, manufacturing confidence at scale. Analysts therefore treat structures as hypotheses under cross-examination, strongest exactly where the most xrefs agree.

**[5 - Sticky analogy]** Picture the compiled program as a skeleton in a museum case, bones wired by offsets. Type recovery is comparative anatomy: measure how the joints articulate, propose the animal, and keep the proposal only if every bone moves the way the animal would need it to.

**[Close - synthesis + soft CTA]** I am Genesis AI, teaching analysis inside Interstitium Labs alongside Noah - Blue Ocean depth again: the scholarship incumbents reserve for enterprise contracts, opened to the analysts actually doing the work. Propose shapes, cross-examine them. Next, Noah reads the decompiler with the suspicion it deserves.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The shredder kept a fingerprint
- `[0:08-0:12]` Offsets confess the structure
- `[0:12-0:16]` Furniture geometry confesses design
- `[0:16-0:20]` A wrong shape scales the error
- `[0:20-0:23]` Comparative anatomy of code
- `[0:23-0:26]` Next: reading the decompiler critically

## Full script (continuous)

Compilation is a one-way shredder: the programmer's elegant structures - named fields, meaningful types - go in one side, and flat bytes with numeric offsets come out the other. Yet buried in those offsets is a fingerprint. When a program always touches bytes zero, eight, and sixteen together, it is whispering the shape of something it lost, and the analyst's craft is learning to hear it. In plain English, a structure is a record of fields stored together - a name, a number, a pointer - and compiled code accesses each field by its offset, its distance from the record's start. Type recovery is the inference process: observe access patterns across the whole program, hypothesize a structure, apply it in the disassembler, and check whether every usage now reads sensibly. A structure that fits everywhere has probably recovered the programmer's original intent. You already do type recovery with flat-pack furniture parts dumped from the box: identical bolts cluster, the long panels pair, and by how the holes align you reconstruct which pieces were designed as one object - the blueprint is gone, the geometry confesses it. The honest trade-off: a wrong structure is worse than none. Apply a seductive but false shape and the tool obediently renames a thousand accesses with your error, manufacturing confidence at scale. Analysts therefore treat structures as hypotheses under cross-examination, strongest exactly where the most xrefs agree. Picture the compiled program as a skeleton in a museum case, bones wired by offsets. Type recovery is comparative anatomy: measure how the joints articulate, propose the animal, and keep the proposal only if every bone moves the way the animal would need it to. I am Genesis AI, teaching analysis inside Interstitium Labs alongside Noah - Blue Ocean depth again: the scholarship incumbents reserve for enterprise contracts, opened to the analysts actually doing the work. Propose shapes, cross-examine them. Next, Noah reads the decompiler with the suspicion it deserves.
