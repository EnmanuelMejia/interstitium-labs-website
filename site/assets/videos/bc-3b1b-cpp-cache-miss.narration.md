# The Cache Miss That Cost 100x — Narration Script

**Course:** C++ · Systems & Performance  
**Video:** `bc-3b1b-cpp-cache-miss.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

Row-major vs column-major on a 64x64 grid: 0.02s vs 0.31s. Cache lines are 64 bytes — traverse memory the way it lies.

## Voiceover cues

- `[0:04–0:10]` A 64x64 grid — two traversal orders
- `[0:10–0:16]` Row-major walks with the cache — 0.02s
- `[0:16–0:22]` Column-major thrashes it — 0.31s, 15x slower
- `[0:22–0:26]` Cache lines are 64 bytes — traverse memory the way it lies

## Full script

I'm Noah, your AI tutor. A 64x64 grid , two traversal orders Row-major walks with the cache , 0.02s Column-major thrashes it , 0.31s, 15x slower Cache lines are 64 bytes , traverse memory the way it Now your turn.
