# The Factory Is the Foundation — Narration Script

**Course:** FLASK 3.1 - BUILD & RUN THE CURRENT WAY  
**Video:** `bc-bbg-flsk-factory.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

The factory, the contexts and the request lifecycle: Flask 3.1 applications are constructed with the create_app factory, which builds configured, independent app instances - the decision that makes testing and multiple configurations clean. Configuration comes from objects and the environment, never from secrets hardcoded in source, and routing, converters and request data are read precisely: args is the query string, form the posted body, get_json the payload, and reading the wrong one yields silent Nones.

## Voiceover cues

- `[0:04–0:10]` Factory: independent instances
- `[0:10–0:16]` Config: objects & environment
- `[0:16–0:22]` Request: read the right source
- `[0:22–0:26]` Response: constructed deliberately

## Full script

Welcome to Interstitium Labs. Factory: independent instances Config: objects & environment Request: read the right source Response: constructed deliberately This is a captioned preview; full voiceover ships with the next render pass.
