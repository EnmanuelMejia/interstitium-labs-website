# Managed Identity: No Secrets in Code - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AZURE DEVELOPER AZ-204 / AI-102 - INTERSTITIUM LABS  
**Video:** `bc-primer-rw6-azdev-identity.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Somewhere in a public repository right now sits a storage key committed by a careful developer on a tired afternoon - and bots patrol those repositories within minutes, because a leaked key is the industry's most reliable breach recipe. Managed identity exists to delete the recipe's main ingredient: the secret itself. AZ-204 tests whether your applications authenticate as identities instead of carrying keys.

**[2 - Plain-English definition]** In plain English, a managed identity gives an Azure resource - an app, a function, a VM - its own identity in Microsoft Entra ID, the identity directory. A system-assigned identity is created and destroyed with the resource; a user-assigned one is independent and shareable. You grant that identity ordinary RBAC roles - Storage Blob Data Reader, Key Vault Secrets User - and at runtime the app requests a short-lived token for the exact service it needs. No keys in code, none in config files, nothing to rotate, leak, or find in a repository scan: the platform issues and refreshes the credential.

**[3 - Where you already use it]** You already prefer this shape as an employee: your badge opens the doors your role allows, the badge system logs your entry, and nobody hands you the building's master safe combination to memorize and eventually lose. The badge is an identity; the combination was a secret - one of these scales to a company, the other to a post-it note.

**[4 - Honest trade-off]** The honest trade-off: identity only works where services support Entra authentication - legacy systems with fixed passwords still need vaulted secrets, and token handling adds a small runtime dependency that must be cached and coded correctly. Local development also changes shape: the developer's own identity becomes the credential on their machine, which is exactly as auditable - and occasionally as surprising - as it sounds.

**[5 - Sticky analogy]** Picture the shift as moving from house keys under the mat to a concierge who knows the residents by face: nothing copyable exists to steal, every entry is a named person, and moving out is a list edit, not a lock change across a city.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - secretless is a claim about your codebase; managed identity is how you make it true. Next, Noah and I close the developer set with a database that asks you one grown-up question: how consistent must the truth be?

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Bots patrol for committed keys
- `[0:08-0:12]` The app authenticates as itself
- `[0:12-0:16]` Badge versus safe combination
- `[0:16-0:20]` Legacy still needs the vault
- `[0:20-0:23]` Concierge over keys under mats
- `[0:23-0:26]` Next: consistency is a dial

## Full script (continuous)

Somewhere in a public repository right now sits a storage key committed by a careful developer on a tired afternoon - and bots patrol those repositories within minutes, because a leaked key is the industry's most reliable breach recipe. Managed identity exists to delete the recipe's main ingredient: the secret itself. AZ-204 tests whether your applications authenticate as identities instead of carrying keys. In plain English, a managed identity gives an Azure resource - an app, a function, a VM - its own identity in Microsoft Entra ID, the identity directory. A system-assigned identity is created and destroyed with the resource; a user-assigned one is independent and shareable. You grant that identity ordinary RBAC roles - Storage Blob Data Reader, Key Vault Secrets User - and at runtime the app requests a short-lived token for the exact service it needs. No keys in code, none in config files, nothing to rotate, leak, or find in a repository scan: the platform issues and refreshes the credential. You already prefer this shape as an employee: your badge opens the doors your role allows, the badge system logs your entry, and nobody hands you the building's master safe combination to memorize and eventually lose. The badge is an identity; the combination was a secret - one of these scales to a company, the other to a post-it note. The honest trade-off: identity only works where services support Entra authentication - legacy systems with fixed passwords still need vaulted secrets, and token handling adds a small runtime dependency that must be cached and coded correctly. Local development also changes shape: the developer's own identity becomes the credential on their machine, which is exactly as auditable - and occasionally as surprising - as it sounds. Picture the shift as moving from house keys under the mat to a concierge who knows the residents by face: nothing copyable exists to steal, every entry is a named person, and moving out is a list edit, not a lock change across a city. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - secretless is a claim about your codebase; managed identity is how you make it true. Next, Noah and I close the developer set with a database that asks you one grown-up question: how consistent must the truth be?
