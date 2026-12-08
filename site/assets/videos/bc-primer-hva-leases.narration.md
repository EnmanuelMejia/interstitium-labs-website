# Leases, Not Forever Secrets — Narration Script

**Course:** HASHICORP CERTIFIED: VAULT ASSOCIATE  
**Video:** `bc-primer-hva-leases.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Leases, not forever secrets: Vault replaces the static credential with a lease - every dynamic secret is issued with a lifetime, renewable while the holder is healthy and revoked the moment it should not exist. Revoking a token cascades to everything it leased, which is what makes compromise response surgical instead of archaeological. Choosing a secrets engine is matching the engine to the origin of the secret: databases mint their own credentials, cloud platforms issue theirs, and Vault brokers both under one policy and audit surface. The Associate standard is simple - if a secret can live forever, the design is wrong.

## Voiceover cues

- `[0:04–0:10]` Issue: secret plus lifetime
- `[0:10–0:16]` Renew: while healthy
- `[0:16–0:22]` Revoke: total & cascading
- `[0:22–0:26]` Engines: matched to origin

## Full script

Welcome to Interstitium Labs. Issue: secret plus lifetime Renew: while healthy Revoke: total & cascading Engines: matched to origin This is a captioned preview; full voiceover ships with the next render pass.
