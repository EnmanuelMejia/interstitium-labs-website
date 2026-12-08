# Algorithms: Recipes Judged by Their Scaling - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** AP COMPUTER SCIENCE PRINCIPLES - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw4-apcsp-algo.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Two students write programs that both find a name in a list, and both work - on ten names. Give them the phone book of a continent and one finishes before your coffee cools while the other is still running at graduation. Computer science's core judgment lives in that difference: not whether a recipe works, but what it costs as the ingredients multiply.

**[2 - Plain-English definition]** In plain English, an algorithm is a finite, precise procedure solving a problem. Efficiency is measured in how steps grow with input size: a linear algorithm's work grows in proportion to the input, while binary search - repeatedly halving a sorted list - grows logarithmically, turning a million entries into about twenty looks. Problems whose best algorithms grow polynomially run in what the course calls reasonable time; exponential growth becomes unreasonable almost immediately. Where no efficient exact algorithm is known, heuristics give good-enough answers quickly; and some problems are undecidable - provably no algorithm can solve them for every input, the halting problem being the famous border stone.

**[3 - Where you already use it]** You already shop by this logic: finding your friend's coat by checking every hook at the party is linear; being told the coats are alphabetized and walking the halves is binary search. The data's organization - sorted or not - changes which recipe is even available, exactly as it does in code.

**[4 - Honest trade-off]** The honest trade-off: the fastest algorithm is not automatically the chosen one. Binary search demands sorted data, and sorting costs; heuristics sacrifice guaranteed correctness for speed; an elegant logarithmic method with heavy setup loses to a dumb linear scan on small inputs all day long. AP questions reward stating the conditions under which the verdict flips, not chanting a ranking.

**[5 - Sticky analogy]** Think of algorithm costs as staircases versus elevators versus a wall: linear climbs a stair per item, logarithmic rides in powers of two, exponential is the wall that doubles in height with every added item - and wisdom is knowing which building you are standing in before you start climbing.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - benchmark the scaling claim; never take it on faith. Next, Noah and I finish with the material all this computation chews on: data - its patterns, its biases, and its stories that are not true.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Both work - on ten names
- `[0:08-0:12]` Growth rates decide the verdict
- `[0:12-0:16]` Coats, alphabetized or not
- `[0:16-0:20]` Fastest is conditional, always
- `[0:20-0:23]` Stairs, elevator, wall
- `[0:23-0:26]` Next: data tells stories

## Full script (continuous)

Two students write programs that both find a name in a list, and both work - on ten names. Give them the phone book of a continent and one finishes before your coffee cools while the other is still running at graduation. Computer science's core judgment lives in that difference: not whether a recipe works, but what it costs as the ingredients multiply. In plain English, an algorithm is a finite, precise procedure solving a problem. Efficiency is measured in how steps grow with input size: a linear algorithm's work grows in proportion to the input, while binary search - repeatedly halving a sorted list - grows logarithmically, turning a million entries into about twenty looks. Problems whose best algorithms grow polynomially run in what the course calls reasonable time; exponential growth becomes unreasonable almost immediately. Where no efficient exact algorithm is known, heuristics give good-enough answers quickly; and some problems are undecidable - provably no algorithm can solve them for every input, the halting problem being the famous border stone. You already shop by this logic: finding your friend's coat by checking every hook at the party is linear; being told the coats are alphabetized and walking the halves is binary search. The data's organization - sorted or not - changes which recipe is even available, exactly as it does in code. The honest trade-off: the fastest algorithm is not automatically the chosen one. Binary search demands sorted data, and sorting costs; heuristics sacrifice guaranteed correctness for speed; an elegant logarithmic method with heavy setup loses to a dumb linear scan on small inputs all day long. AP questions reward stating the conditions under which the verdict flips, not chanting a ranking. Think of algorithm costs as staircases versus elevators versus a wall: linear climbs a stair per item, logarithmic rides in powers of two, exponential is the wall that doubles in height with every added item - and wisdom is knowing which building you are standing in before you start climbing. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - benchmark the scaling claim; never take it on faith. Next, Noah and I finish with the material all this computation chews on: data - its patterns, its biases, and its stories that are not true.
