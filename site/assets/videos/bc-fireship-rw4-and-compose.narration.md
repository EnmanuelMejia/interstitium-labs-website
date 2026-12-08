# Compose: Describing UI Instead of Building It - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** ANDROID ENGINEERING INTERVIEW PREP - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw4-and-compose.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** For a decade, Android interfaces were built like model railways: inflate a layout, find each view by its ID, mutate its text, its visibility, its color - hundreds of imperative steps that all had to stay consistent by hand. Compose arrived from a simple frustration: the screen was always just a function of the app's state, so why not write exactly that?

**[2 - Plain-English definition]** In plain English, Compose is a declarative UI toolkit: declarative means you describe the result - this screen, given this state, looks like this - instead of listing construction steps. A composable function annotated @Composable emits UI; when the state it read changes, the framework re-runs just those functions, a process called recomposition, and updates the screen minimally. State lives in remembered holders, flows downward into child composables, and events bubble back up - unidirectional data flow, one direction to reason about.

**[3 - Where you already use it]** You already think declaratively every time you order from a menu instead of cooking: you describe the dish you want and the kitchen handles sequence, timing, and plating. The old view system handed you the recipe and the stove; Compose hands you the menu, and trusts the kitchen - the framework - to be excellent at its job.

**[4 - Honest trade-off]** The honest trade-off: description hides mechanics, and hidden mechanics bill you later. Recomposition re-running more than expected costs performance, unstable parameters defeat its optimizations, and debugging asks you to reason about what the framework inferred. The interview-level answer loves Compose and can still name its costs without flinching.

**[5 - Sticky analogy]** Picture the old way as directing every actor's every step across the stage, and Compose as handing the cast a photograph of the final tableau: stand where the picture puts you. When the picture changes, everyone adjusts the minimum distance to the new arrangement.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - including claims about shiny frameworks. Describe your UI, know what recomposition costs. Next, Noah and I put the architecture together: MVVM, repositories, and where the interview's design questions really live.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A decade of mutating views by hand
- `[0:08-0:12]` Describe the screen; state drives it
- `[0:12-0:16]` Ordering from the menu, not cooking
- `[0:16-0:20]` Hidden mechanics bill you later
- `[0:20-0:23]` The photograph of the tableau
- `[0:23-0:26]` Next: architecture that scales

## Full script (continuous)

For a decade, Android interfaces were built like model railways: inflate a layout, find each view by its ID, mutate its text, its visibility, its color - hundreds of imperative steps that all had to stay consistent by hand. Compose arrived from a simple frustration: the screen was always just a function of the app's state, so why not write exactly that? In plain English, Compose is a declarative UI toolkit: declarative means you describe the result - this screen, given this state, looks like this - instead of listing construction steps. A composable function annotated @Composable emits UI; when the state it read changes, the framework re-runs just those functions, a process called recomposition, and updates the screen minimally. State lives in remembered holders, flows downward into child composables, and events bubble back up - unidirectional data flow, one direction to reason about. You already think declaratively every time you order from a menu instead of cooking: you describe the dish you want and the kitchen handles sequence, timing, and plating. The old view system handed you the recipe and the stove; Compose hands you the menu, and trusts the kitchen - the framework - to be excellent at its job. The honest trade-off: description hides mechanics, and hidden mechanics bill you later. Recomposition re-running more than expected costs performance, unstable parameters defeat its optimizations, and debugging asks you to reason about what the framework inferred. The interview-level answer loves Compose and can still name its costs without flinching. Picture the old way as directing every actor's every step across the stage, and Compose as handing the cast a photograph of the final tableau: stand where the picture puts you. When the picture changes, everyone adjusts the minimum distance to the new arrangement. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - including claims about shiny frameworks. Describe your UI, know what recomposition costs. Next, Noah and I put the architecture together: MVVM, repositories, and where the interview's design questions really live.
