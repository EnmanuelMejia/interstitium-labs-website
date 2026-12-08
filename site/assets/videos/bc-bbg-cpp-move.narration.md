# Move: Steal, Don't Copy — Narration Script

**Course:** C++ · Systems & Performance  
**Video:** `bc-bbg-cpp-move.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

Move semantics: std::move transfers the pointer instead of copying the bytes — copy is O(n), move is O(1). Steal the guts, leave the husk.

## Voiceover cues

- `[0:04–0:10]` A huge string — copy would duplicate every byte
- `[0:10–0:16]` std::move: transfer the pointer, not the bytes
- `[0:16–0:22]` Copy: O(n) — move: O(1) pointer swap
- `[0:22–0:26]` Move semantics: steal the guts, leave the husk

## Full script

I'm Noah, your AI tutor. A huge string , copy would duplicate every byte std::move: transfer the pointer, not the bytes Copy: O(n) , move: O(1) pointer swap Move semantics: steal the guts, leave Now your turn.
