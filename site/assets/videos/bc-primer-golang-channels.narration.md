# Share Memory by Communicating — Narration Script

**Course:** GO (GOLANG) - THE LANGUAGE & TOOLCHAIN  
**Video:** `bc-primer-golang-channels.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Share memory by communicating: Go concurrency inverts the usual rule - instead of guarding shared memory with locks, goroutines communicate through channels, and ownership of data moves with the messages. Synchronization still exists for the cases that need it, but the channel-first design prevents whole classes of race by construction. Generics and error discipline complete the modern language: general where it pays, explicit where it matters, errors returned as values and handled, never hidden. The module and testing toolchain - build, test, vet, format - is not an accessory; it is the workflow the language was designed around.

## Voiceover cues

- `[0:04–0:10]` Goroutines: cheap concurrency
- `[0:10–0:16]` Channels: communicate, not share
- `[0:16–0:22]` Errors: values, handled
- `[0:22–0:26]` Toolchain: the workflow itself

## Full script

Welcome to Interstitium Labs. Goroutines: cheap concurrency Channels: communicate, not share Errors: values, handled Toolchain: the workflow itself This is a captioned preview; full voiceover ships with the next render pass.
