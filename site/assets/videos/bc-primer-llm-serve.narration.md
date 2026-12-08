# Inference Serving: Tokens per Second — Narration Script

**Course:** LLM · LLM Engineering  
**Video:** `bc-primer-llm-serve.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

Inference: prefill processes the prompt in parallel, decode generates one token at a time, batching and KV-cache squeeze the throughput. Prefill, then decode — the two phases have different physics.

## Voiceover cues

- `[0:04–0:10]` Prefill: the prompt, processed in parallel
- `[0:10–0:16]` Decode: one token at a time — autoregressive
- `[0:16–0:22]` KV-cache: remember the past, skip recompute
- `[0:22–0:26]` Batching: many users, one GPU — throughput

## Full script

I'm Noah, your AI tutor. Prefill: the prompt, processed in parallel Decode: one token at a time , autoregressive KV-cache: remember the past, skip recompute Batching: many users, one GPU Now your turn.
