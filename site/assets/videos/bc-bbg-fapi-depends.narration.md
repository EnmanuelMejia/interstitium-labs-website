# Depends: Composition as Functions — Narration Script

**Course:** FASTAPI 0.143 - TYPES AS THE CONTRACT  
**Video:** `bc-bbg-fapi-depends.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Depends: composition, guards and lifecycles as functions - FastAPI dependency injection treats everything a route needs, from database sessions to authorisation guards, as ordinary functions the framework composes into a graph. The discipline is architectural: shared logic lives in dependencies rather than being copied across routes, security checks ride the same mechanism as data access, and lifecycles are owned explicitly instead of leaking into handlers.

## Voiceover cues

- `[0:04–0:10]` Declare: needs as functions
- `[0:10–0:16]` Compose: the graph resolves
- `[0:16–0:22]` Guard: inside the graph
- `[0:22–0:26]` Lifecycle: owned explicitly

## Full script

Welcome to Interstitium Labs. Declare: needs as functions Compose: the graph resolves Guard: inside the graph Lifecycle: owned explicitly This is a captioned preview; full voiceover ships with the next render pass.
