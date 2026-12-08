# Dependency Injection: Angular's Quiet Operating System - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** ANGULAR - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw4-ang-di.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** In framework demos, components construct their own helpers in a line or two and everything feels simple. In production, that habit compounds: the HTTP service needs configuration, the logger needs the environment, the cache needs the logger - and suddenly every component is a part-time factory manager. Angular's answer was to make construction somebody else's full-time job.

**[2 - Plain-English definition]** In plain English, dependency injection means a class receives its dependencies from outside instead of building them. You declare a service - a class holding shared logic or state - mark it injectable, register a provider that tells Angular how to create it, and the injector constructs it on first request and hands the same instance to every requester in that scope. Scopes matter: provided at the root, one instance serves the whole application; provided on a component, each component instance gets its own - a scoping decision with real memory and state consequences.

**[3 - Where you already use it]** You already live inside this pattern at any good hotel: you do not bring a plumber; you tell the front desk the tap leaks, and the hotel's system supplies the right specialist, once, tracked, without you knowing their schedule or tools. The front desk is the injector; the work order is your declared dependency.

**[4 - Honest trade-off]** The honest trade-off: magic has a debugging cost. When the wrong instance appears - state shared that should have been private, or duplicated that should have been shared - the cause hides in provider placement, not in any line of component code. Teams that document their scoping conventions debug in minutes; teams that improvise providers debug in archaeology.

**[5 - Sticky analogy]** Think of injection as a restaurant's supply chain done professionally: chefs declare ingredients, procurement sources them at the right scale - one contract for the house staples, a special order for tonight's tasting menu - and nobody cooks better for having driven to the farm themselves.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - declare your dependencies honestly and the framework can help you. Next, Noah and I finish the tour at the layer users actually feel: the router, and navigation treated as application state.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Every component a part-time factory
- `[0:08-0:12]` Declare, register, resolve, scope
- `[0:12-0:16]` The hotel front desk supplies the plumber
- `[0:16-0:20]` Provider placement hides bugs well
- `[0:20-0:23]` Chefs declare; procurement sources
- `[0:23-0:26]` Next: the router as state

## Full script (continuous)

In framework demos, components construct their own helpers in a line or two and everything feels simple. In production, that habit compounds: the HTTP service needs configuration, the logger needs the environment, the cache needs the logger - and suddenly every component is a part-time factory manager. Angular's answer was to make construction somebody else's full-time job. In plain English, dependency injection means a class receives its dependencies from outside instead of building them. You declare a service - a class holding shared logic or state - mark it injectable, register a provider that tells Angular how to create it, and the injector constructs it on first request and hands the same instance to every requester in that scope. Scopes matter: provided at the root, one instance serves the whole application; provided on a component, each component instance gets its own - a scoping decision with real memory and state consequences. You already live inside this pattern at any good hotel: you do not bring a plumber; you tell the front desk the tap leaks, and the hotel's system supplies the right specialist, once, tracked, without you knowing their schedule or tools. The front desk is the injector; the work order is your declared dependency. The honest trade-off: magic has a debugging cost. When the wrong instance appears - state shared that should have been private, or duplicated that should have been shared - the cause hides in provider placement, not in any line of component code. Teams that document their scoping conventions debug in minutes; teams that improvise providers debug in archaeology. Think of injection as a restaurant's supply chain done professionally: chefs declare ingredients, procurement sources them at the right scale - one contract for the house staples, a special order for tonight's tasting menu - and nobody cooks better for having driven to the farm themselves. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - declare your dependencies honestly and the framework can help you. Next, Noah and I finish the tour at the layer users actually feel: the router, and navigation treated as application state.
