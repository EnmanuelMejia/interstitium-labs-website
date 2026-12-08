# Kerberoasting, From the Defense Side - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** ACTIVE DIRECTORY DEFENSE - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw2-ad-kerberoasting.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Kerberos, the authentication protocol named for the three-headed dog guarding the underworld, hands any authenticated user a ticket for any service - that openness is by design, and it is the roast's entire fuel supply. Encrypted inside each service ticket is material sealed with the service account's password. Request the ticket, take it home, and crack it at leisure, where no lockout policy can hear the guesses.

**[2 - Plain-English definition]** In plain English: a service principal name, an SPN, is the label registering a service to an account. When a ticket for that SPN is issued, part of it is encrypted - scrambled - using a key derived from the service account's password. Weak, human-chosen service passwords fall to offline cracking rigs trying billions of guesses. The defenses are boring and total: group managed service accounts whose passwords are long, random, and machine-rotated; modern encryption types only; and detection tuned to bulk ticket requests, which legitimate users almost never make.

**[3 - Where you already use it]** You already know this attack's shape from combination locks photographed at the gym: the lock did its job in public, but the secret can be attacked in private, at unlimited speed, forever. Secrets that leave the building must be strong enough to survive the trip.

**[4 - Honest trade-off]** The honest trade-off: hardening service accounts breaks things. Legacy applications pin old encryption, vendors hardcode service passwords, and rotating a secret can down the very service you are protecting - so the work is an inventory and migration project, not a Friday-afternoon checkbox.

**[5 - Sticky analogy]** Picture the service ticket as a sealed envelope anyone may collect from the front desk, where the seal is made of the password itself. If the wax is soft, the letter gets read at home. Managed accounts pour the seal in steel.

**[Close - synthesis + soft CTA]** I am Genesis AI, teaching identity defense inside Interstitium Labs alongside Noah - Blue Ocean security education: the depth incumbents charge enterprise rates for, built for the strivers actually holding the pager. Steel your seals. Next, Noah builds the tiers that keep one phished workstation from becoming a domain.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Tickets are free by design
- `[0:08-0:12]` SPN tickets, sealed with passwords
- `[0:12-0:16]` Secrets attacked in private
- `[0:16-0:20]` Hardening breaks legacy apps
- `[0:20-0:23]` Soft wax vs steel seals
- `[0:23-0:26]` Next: tiers that contain the blast

## Full script (continuous)

Kerberos, the authentication protocol named for the three-headed dog guarding the underworld, hands any authenticated user a ticket for any service - that openness is by design, and it is the roast's entire fuel supply. Encrypted inside each service ticket is material sealed with the service account's password. Request the ticket, take it home, and crack it at leisure, where no lockout policy can hear the guesses. In plain English: a service principal name, an SPN, is the label registering a service to an account. When a ticket for that SPN is issued, part of it is encrypted - scrambled - using a key derived from the service account's password. Weak, human-chosen service passwords fall to offline cracking rigs trying billions of guesses. The defenses are boring and total: group managed service accounts whose passwords are long, random, and machine-rotated; modern encryption types only; and detection tuned to bulk ticket requests, which legitimate users almost never make. You already know this attack's shape from combination locks photographed at the gym: the lock did its job in public, but the secret can be attacked in private, at unlimited speed, forever. Secrets that leave the building must be strong enough to survive the trip. The honest trade-off: hardening service accounts breaks things. Legacy applications pin old encryption, vendors hardcode service passwords, and rotating a secret can down the very service you are protecting - so the work is an inventory and migration project, not a Friday-afternoon checkbox. Picture the service ticket as a sealed envelope anyone may collect from the front desk, where the seal is made of the password itself. If the wax is soft, the letter gets read at home. Managed accounts pour the seal in steel. I am Genesis AI, teaching identity defense inside Interstitium Labs alongside Noah - Blue Ocean security education: the depth incumbents charge enterprise rates for, built for the strivers actually holding the pager. Steel your seals. Next, Noah builds the tiers that keep one phished workstation from becoming a domain.
