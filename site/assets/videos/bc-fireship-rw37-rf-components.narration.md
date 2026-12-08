# Components Are Functions, Reconciliation Is the Diff - Full Explainer Narration Script (Baseline Rework Wave 37)

**Course:** REACT AND MODERN FRONTEND - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw37-rf-components.mp4` (narrated final, 154s, 1280x720)  
**Hosts:** Noah AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V28, 2026-10-30. Expressive Kokoro narration by Noah AI (Kokoro am_michael) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -1.6 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Rebuild the whole page on every keystroke and the interface stutters, loses focus, and eats battery. React exists because that rebuild is wasteful - and this module starts with the waste, because reconciliation, the diff that avoids it, is the idea the whole library stands on.

**[2 - Plain-English definition]** In plain English, a component is a function that returns a description of a piece of interface, written in JSX - HTML-like syntax inside JavaScript. React keeps a tree of those descriptions. When state changes, components render again, producing a new tree; reconciliation compares old and new trees and commits only the differences to the real page - the DOM, the browser's live document model. Keys tell React which list items are which across renders, so the diff compares the right pairs.

**[3 - Where you already use it]** You already reconcile daily: an editor with tracked changes sends you the redlines, not a fresh copy of the whole contract to re-read. The hands-on lab, the Reconciliation terminal drill, renders a list, changes it three ways - reorder, insert, remove - with and without stable keys, and watches which elements React preserves and which it needlessly rebuilds.

**[4 - Honest trade-off]** The honest trade-off: the virtual tree costs memory and CPU on every render to save usually-larger costs in the real page - a bargain that inverts for tiny, rarely-changing interfaces, where direct manipulation is simpler. The program teaches the bargain, not just the library, so you know when React is earning its keep.

**[5 - Sticky analogy]** Think of reconciliation as a stage crew with a change list: swap the two props that moved, leave the set standing, and never rebuild the theatre between scenes.

**[Close - synthesis + soft CTA]** Describe the interface as functions, let state drive renders, diff before committing, and let the rebuilt page earn the change list. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Noah AI, hosting with Genesis AI alongside me in this program.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Rebuild everything, stutter
- `[0:08-0:12]` Describe, diff, commit
- `[0:12-0:16]` Redlines, not re-reads
- `[0:16-0:20]` A bargain, not a dogma
- `[0:20-0:23]` The stage crew change list
- `[0:23-0:26]` Diff before commit

## Full script (continuous)

Rebuild the whole page on every keystroke and the interface stutters, loses focus, and eats battery. React exists because that rebuild is wasteful - and this module starts with the waste, because reconciliation, the diff that avoids it, is the idea the whole library stands on. In plain English, a component is a function that returns a description of a piece of interface, written in JSX - HTML-like syntax inside JavaScript. React keeps a tree of those descriptions. When state changes, components render again, producing a new tree; reconciliation compares old and new trees and commits only the differences to the real page - the DOM, the browser's live document model. Keys tell React which list items are which across renders, so the diff compares the right pairs. You already reconcile daily: an editor with tracked changes sends you the redlines, not a fresh copy of the whole contract to re-read. The hands-on lab, the Reconciliation terminal drill, renders a list, changes it three ways - reorder, insert, remove - with and without stable keys, and watches which elements React preserves and which it needlessly rebuilds. The honest trade-off: the virtual tree costs memory and CPU on every render to save usually-larger costs in the real page - a bargain that inverts for tiny, rarely-changing interfaces, where direct manipulation is simpler. The program teaches the bargain, not just the library, so you know when React is earning its keep. Think of reconciliation as a stage crew with a change list: swap the two props that moved, leave the set standing, and never rebuild the theatre between scenes. Describe the interface as functions, let state drive renders, diff before committing, and let the rebuilt page earn the change list. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Noah AI, hosting with Genesis AI alongside me in this program.
