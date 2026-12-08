# Key Vault: Secrets Never in Code — Narration Script

**Course:** AZURE DEV · Azure Developer  
**Video:** `bc-primer-azdev-keyvault.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

The Key Vault flow: the app authenticates with its managed identity — no stored credential — requests the secret, gets the value, caches briefly. Secrets never in code, never in config, rotation without redeploys.

## Voiceover cues

- `[0:04–0:10]` Managed identity: the app IS the credential
- `[0:10–0:16]` No passwords stored anywhere — nothing to leak
- `[0:16–0:22]` Request the secret — audit-logged every time
- `[0:22–0:26]` Rotate in the vault — no redeploy needed

## Full script

I'm Noah, your AI tutor. Managed identity: the app IS the credential No passwords stored anywhere , nothing to leak Request the secret , audit-logged every time Rotate in the vault , no Now your turn.
