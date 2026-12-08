# Slices Are Windows — Narration Script

**Course:** GO (GOLANG) - THE LANGUAGE & TOOLCHAIN  
**Video:** `bc-3b1b-golang-slices.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Slices are windows: the Go composite-types model rewards precision - an array is a value of fixed size, a slice is a window onto a backing array with length and capacity, and a map is a reference to shared state - and most Go bugs in this area are really misunderstandings of which of those three a variable holds. Methods and embedding build behaviour on those types, and interfaces complete the design philosophy: a type satisfies an interface implicitly, by having the methods, with no declaration of intent. Small interfaces, accepted where they are used, keep the whole system composable.

## Voiceover cues

- `[0:04–0:10]` Arrays: values, fixed size
- `[0:10–0:16]` Slices: windows with capacity
- `[0:16–0:22]` Maps: shared references
- `[0:22–0:26]` Interfaces: satisfied implicitly

## Full script

Welcome to Interstitium Labs. Arrays: values, fixed size Slices: windows with capacity Maps: shared references Interfaces: satisfied implicitly This is a captioned preview; full voiceover ships with the next render pass.
