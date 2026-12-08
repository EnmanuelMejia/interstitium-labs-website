# Sealed Until Proven — Narration Script

**Course:** HASHICORP CERTIFIED: VAULT ASSOCIATE  
**Video:** `bc-bbg-hva-sealed.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Sealed until proven: Vault architecture is the Associate exam is deep end. All storage sits encrypted behind the barrier, and the seal ensures Vault itself cannot read its own data until unsealed with key material that lives outside the storage - which is why a stolen Vault backend is safe to steal. The transit engine offers encryption as a service, so applications get cryptography through an API instead of handling keys. Clusters then scale the design honestly: high availability through consensus and replication, with the myths stripped out - availability is agreement between nodes, not copies of files.

## Voiceover cues

- `[0:04–0:10]` Barrier: storage encrypted
- `[0:10–0:16]` Seal: keys live outside
- `[0:16–0:22]` Transit: crypto as an API
- `[0:22–0:26]` HA: consensus, not copies

## Full script

Welcome to Interstitium Labs. Barrier: storage encrypted Seal: keys live outside Transit: crypto as an API HA: consensus, not copies This is a captioned preview; full voiceover ships with the next render pass.
