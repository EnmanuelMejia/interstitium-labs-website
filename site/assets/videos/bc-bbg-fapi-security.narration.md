# Issue Carefully, Verify Fully — Narration Script

**Course:** FASTAPI 0.143 - TYPES AS THE CONTRACT  
**Video:** `bc-bbg-fapi-security.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

OAuth2 and JWT in FastAPI: issue carefully, verify completely - tokens minted with minimal scopes and honest expiry, signatures verified on every request without exception paths, and password handling held to the same standard as the rest of the security model. The event-loop lesson rides alongside because it is a correctness issue of the same kind: blocking work on a shared loop stalls every request impartially, so async discipline, background work and WebSockets are taught as operational duties, not style.

## Voiceover cues

- `[0:04–0:10]` Issue: minimal scopes
- `[0:10–0:16]` Verify: every request
- `[0:16–0:22]` Expiry: short & honest
- `[0:22–0:26]` Loop: shared, never blocked

## Full script

Welcome to Interstitium Labs. Issue: minimal scopes Verify: every request Expiry: short & honest Loop: shared, never blocked This is a captioned preview; full voiceover ships with the next render pass.
