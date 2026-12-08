# The Recurrence Tree — Narration Script

**Course:** IL-13 · Software Engineering Interview Prep  
**Video:** `3b1b-recurrence-tree.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

T(n) = 2T(n/2) + n unfolds into a tree: every level does exactly n work, and there are log n levels.

## Voiceover cues

- `[0:04–0:10]` T(n) = 2T(n/2) + n — divide, conquer, combine
- `[0:10–0:16]` Each level splits: 1, 2, 4, 8 subproblems
- `[0:16–0:22]` But every level does exactly n total work
- `[0:22–0:26]` log n levels × n work = O(n log n)

## Full script

I'm Noah, your AI tutor. T of n equals two T of n over two, plus n. Unfold it now: levels split — one, two, four, eight. Every single level does exactly n total work. There are log n levels in all. Log n levels times n work: O of n log n.
