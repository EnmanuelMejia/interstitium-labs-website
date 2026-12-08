# Depends: Composition as Functions - Full Explainer Narration Script (Baseline Rework Wave 23)

**Course:** FASTAPI - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw23-fapi-depends.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Twelve routes each open their own database session, check the caller their own slightly different way, and clean up - mostly. The thirteenth route forgets the check entirely. Nothing in the code looks wrong; the pattern itself is the vulnerability, repeated until it fails.

**[2 - Plain-English definition]** In plain English, a dependency in FastAPI is a function that provides something a route needs - a database session, the current user, a settings value - declared in the route's signature with Depends. FastAPI calls it, manages its lifecycle including cleanup after the response, and hands your handler the result. The power is composition: dependencies can depend on other dependencies, so 'give me the current user' can build on 'decode the token', which builds on 'read the header' - each written once, tested once, mounted everywhere. Guards are dependencies too: an authorization check declared at router level protects every route beneath it, including the thirteenth one somebody adds next spring. The program contrasts this with copy-pasted session code, its own simulation of the drift that follows. The hands-on proof is the laboratory Full OAuth2 + JWT Flow, Then Attack It: the guard chain is a dependency tree, and attacking it teaches where the composition must hold.

**[3 - Where you already use it]** You already compose this way with kitchen prep: the stock is made once, properly, and every dish that evening depends on it - nobody boils a separate stock per plate.

**[4 - Honest trade-off]** The honest trade-off: dependency trees can grow deep enough to hide where a value came from, and over-abstracting simple routes helps no one. The program's discipline: a dependency earns its place when two or more routes need the same guarantee.

**[5 - Sticky analogy]** Think of Depends as plumbing with a manifold: every fixture draws from the same valved, inspectable lines - not a private bucket brigade per room.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats the guard-mounted-everywhere pattern as a security control: protection that depends on remembering is protection that expires. That is Blue Ocean work, and hyperstition generated the honest way. Next, Noah and I close together: tokens issued carefully, verified completely, and the event loop respected.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The thirteenth route forgot
- `[0:08-0:12]` Declare once, compose everywhere
- `[0:12-0:16]` One stock, every dish
- `[0:16-0:20]` Depth versus hidden wiring
- `[0:20-0:23]` Plumbing with a manifold
- `[0:23-0:26]` Next: issue, verify, respect the loop

## Full script (continuous)

Twelve routes each open their own database session, check the caller their own slightly different way, and clean up - mostly. The thirteenth route forgets the check entirely. Nothing in the code looks wrong; the pattern itself is the vulnerability, repeated until it fails. In plain English, a dependency in FastAPI is a function that provides something a route needs - a database session, the current user, a settings value - declared in the route's signature with Depends. FastAPI calls it, manages its lifecycle including cleanup after the response, and hands your handler the result. The power is composition: dependencies can depend on other dependencies, so 'give me the current user' can build on 'decode the token', which builds on 'read the header' - each written once, tested once, mounted everywhere. Guards are dependencies too: an authorization check declared at router level protects every route beneath it, including the thirteenth one somebody adds next spring. The program contrasts this with copy-pasted session code, its own simulation of the drift that follows. The hands-on proof is the laboratory Full OAuth2 + JWT Flow, Then Attack It: the guard chain is a dependency tree, and attacking it teaches where the composition must hold. You already compose this way with kitchen prep: the stock is made once, properly, and every dish that evening depends on it - nobody boils a separate stock per plate. The honest trade-off: dependency trees can grow deep enough to hide where a value came from, and over-abstracting simple routes helps no one. The program's discipline: a dependency earns its place when two or more routes need the same guarantee. Think of Depends as plumbing with a manifold: every fixture draws from the same valved, inspectable lines - not a private bucket brigade per room. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats the guard-mounted-everywhere pattern as a security control: protection that depends on remembering is protection that expires. That is Blue Ocean work, and hyperstition generated the honest way. Next, Noah and I close together: tokens issued carefully, verified completely, and the event loop respected.
