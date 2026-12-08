# Server-Side: SSRF, XXE, Deserialization — Narration Script

**Course:** INE EWPTX - WEB APP PENETRATION TESTER EXTREME  
**Video:** `bc-bbg-ewptx-serverside.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Server-side, SSRF, XXE and deserialization: three advanced classes, one shared shape - the server extends trust it should not. Server-side request forgery makes the server fetch attacker-chosen destinations; XML external entities make a parser resolve resources outside the document; insecure deserialization rebuilds objects from bytes an attacker controls. eWPTX treats each at the analysis level: the preconditions that make it reachable, the evidence that proves it without collateral damage, and the remediation that removes the misplaced trust - allowlists, hardened parsers, signed or avoided native deserialization. WAF and input-validation analysis closes the arc: filters are read as systems with bypass economics, never as magic.

## Voiceover cues

- `[0:04–0:10]` SSRF: misplaced fetch trust
- `[0:10–0:16]` XXE: parser appetites
- `[0:16–0:22]` Deserialization: hostile bytes
- `[0:22–0:26]` Fix: remove the trust

## Full script

Welcome to Interstitium Labs. SSRF: misplaced fetch trust XXE: parser appetites Deserialization: hostile bytes Fix: remove the trust This is a captioned preview; full voiceover ships with the next render pass.
