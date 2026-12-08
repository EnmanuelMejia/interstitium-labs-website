# Paxos Consensus — Narration Script

**Course:** IL-08 · Algorithms, Compilers, Distributed & Formal  
**Video:** `bbg-paxos.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

A proposer runs two phases against three acceptors: prepare/promise, then accept/accepted — quorum commits the value.

## Voiceover cues

- `[0:04–0:10]` Phase 1: the proposer sends PREPARE(n)
- `[0:10–0:16]` Acceptors reply PROMISE — no lower numbers accepted
- `[0:16–0:22]` Phase 2: ACCEPT(n, v) goes out
- `[0:22–0:26]` A majority accepts — the value is committed

## Full script

I'm Noah, your AI tutor. Phase 1: the proposer sends PREPARE(n) Acceptors reply PROMISE, no lower numbers accepted Phase 2: ACCEPT(n, v) goes out A majority accepts, the value is Now your turn.
