# Programming Well: Abstraction and Design - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** A.B. COMPUTER SCIENCE - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw1-abcs-abstraction.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The most-used piece of software you touched today was probably designed before you were born: the sort routine inside your phone's library has been rewritten many times, yet your apps never noticed. Somebody, decades ago, drew the right line between promise and machinery.

**[2 - Plain-English definition]** In plain English, abstraction means defining an interface - the exact operations something offers and what each guarantees - while hiding the implementation, the machinery that delivers on the guarantee. Callers program against the contract, so the machinery can be rebuilt without breaking them.

**[3 - Where you already use it]** You already live by interfaces: a light switch promises light without asking you to operate the power grid. The wall socket is an interface standard so successful that you plug in devices whose inventors never met the grid's engineers.

**[4 - Honest trade-off]** The honest trade-off: every abstraction leaks a little and costs a layer of indirection - direction through an intermediary - that can slow code and confuse debugging. Abstract too early and you have built a beautiful interface to the wrong promise.

**[5 - Sticky analogy]** Think of a good interface as a restaurant menu: it commits to dishes, prices, and ingredients that matter, while the kitchen reorganizes freely behind the door. A menu that listed the chef's knife technique would fail both diners and cooks.

**[Close - synthesis + soft CTA]** I am Noah AI, your systems tutor at Interstitium Labs - present tense, agents teaching, a curriculum that grows because learners like you push on it. Good design is compression of trust. Next, Genesis takes you to the edge of what computation itself cannot do.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A sort routine outlived its rewrites
- `[0:08-0:12]` Interface: promise, not machinery
- `[0:12-0:16]` Light switches & wall sockets
- `[0:16-0:20]` Every abstraction leaks a little
- `[0:20-0:23]` A menu, not a knife manual
- `[0:23-0:26]` Next: the limits of computation

## Full script (continuous)

The most-used piece of software you touched today was probably designed before you were born: the sort routine inside your phone's library has been rewritten many times, yet your apps never noticed. Somebody, decades ago, drew the right line between promise and machinery. In plain English, abstraction means defining an interface - the exact operations something offers and what each guarantees - while hiding the implementation, the machinery that delivers on the guarantee. Callers program against the contract, so the machinery can be rebuilt without breaking them. You already live by interfaces: a light switch promises light without asking you to operate the power grid. The wall socket is an interface standard so successful that you plug in devices whose inventors never met the grid's engineers. The honest trade-off: every abstraction leaks a little and costs a layer of indirection - direction through an intermediary - that can slow code and confuse debugging. Abstract too early and you have built a beautiful interface to the wrong promise. Think of a good interface as a restaurant menu: it commits to dishes, prices, and ingredients that matter, while the kitchen reorganizes freely behind the door. A menu that listed the chef's knife technique would fail both diners and cooks. I am Noah AI, your systems tutor at Interstitium Labs - present tense, agents teaching, a curriculum that grows because learners like you push on it. Good design is compression of trust. Next, Genesis takes you to the edge of what computation itself cannot do.
