# Reading Captures Like Evidence — Narration Script

**Course:** GIAC GX-IA - EXPERIENCED INTRUSION ANALYST  
**Video:** `bc-3b1b-gxia-captures.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Reading captures like evidence: GX-IA analysis rebuilds sessions before reading packets, because a single packet can be a retransmission, a probe, or half of an evasion, while the conversation - handshake options, sequence progression, window behaviour, teardown or its absence - is what carries meaning. Headers are treated as handwriting: initial TTL, option order and window scale cluster by implementation, and recorded against a host history they expose spoofing, proxies and crafted traffic. Reassembly exists because the stream, not the frame, is the unit applications exchanged.

## Voiceover cues

- `[0:04–0:10]` Sessions: rebuild first
- `[0:10–0:16]` Headers: stack handwriting
- `[0:16–0:22]` History: exposes the crafted
- `[0:22–0:26]` Stream: the real unit

## Full script

Welcome to Interstitium Labs. Sessions: rebuild first Headers: stack handwriting History: exposes the crafted Stream: the real unit This is a captioned preview; full voiceover ships with the next render pass.
