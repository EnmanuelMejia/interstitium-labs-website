# Streaming Is a Semantics Problem — Narration Script

**Course:** GOOGLE PROFESSIONAL DATA ENGINEER  
**Video:** `bc-primer-gpde-streaming.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Streaming is a semantics problem: the pipes are the easy part. The Professional Data Engineer sweats the meaning - event time versus processing time, windows that close, late data that arrives after the answer shipped, and duplicates that every real system eventually delivers. Exactly-once is a property you engineer toward with idempotency and careful state, not a checkbox on a product page. Streaming designs that name their semantics survive their first incident; designs that only name their throughput do not.

## Voiceover cues

- `[0:04–0:10]` Meaning: event vs processing time
- `[0:10–0:16]` Windows: closing rules
- `[0:16–0:22]` Late data: a policy
- `[0:22–0:26]` Exactly-once: engineered

## Full script

Welcome to Interstitium Labs. Meaning: event vs processing time Windows: closing rules Late data: a policy Exactly-once: engineered This is a captioned preview; full voiceover ships with the next render pass.
