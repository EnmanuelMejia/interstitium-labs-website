# Dijkstra’s Algorithm — Narration Script

**Course:** IL-08 · Algorithms, Compilers, Distributed & Formal  
**Video:** `3b1b-dijkstra.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

A graph settles node by node: the closest unsettled node is always finalized, and the shortest-path tree grows in green.

## Voiceover cues

- `[0:04–0:10]` Start at A — distance 0, everything else infinity
- `[0:10–0:16]` Repeatedly settle the closest unsettled node
- `[0:16–0:22]` Relax its edges: shorter paths replace longer ones
- `[0:22–0:26]` Greedy works here — edge weights are never negative

## Full script

I'm Noah, your AI tutor. Start at A: distance zero, everything else infinity. Repeatedly settle the closest unsettled node, then relax its edges: shorter paths replace longer ones. Greedy works: edge weights are never negative.
