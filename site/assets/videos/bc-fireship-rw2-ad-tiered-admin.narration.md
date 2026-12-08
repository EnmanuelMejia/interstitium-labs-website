# Tiered Admin: Contain the Blast - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** ACTIVE DIRECTORY DEFENSE - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw2-ad-tiered-admin.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Post-incident reports kept telling the same embarrassing story: an attacker phished one helpdesk workstation, found a domain admin's credentials cached in its memory from a routine support visit, and owned the entire forest by lunch. The phish was ordinary. The catastrophe was architectural - the master credentials had vacationed in the least defended room in the building.

**[2 - Plain-English definition]** In plain English, tiering sorts systems by how much falls if they fall. Tier 0 is identity itself: domain controllers and the accounts that control them. Tier 1 is servers and applications. Tier 2 is workstations and devices. The iron rule: administrators use separate accounts per tier, privileged workstations per tier, and a higher tier's credentials never log on to a lower tier's machines - because credential theft tools harvest whatever secrets a machine's memory has hosted.

**[3 - Where you already use it]** You already tier your own life without naming it: you do not carry your passport, house deed, and spare keys in the beach bag. The documents whose loss ends the vacation stay in the hotel safe, and the beach keeps only what the beach can afford to lose.

**[4 - Honest trade-off]** The honest trade-off: tiering is friction by design. Admins juggle accounts and dedicated workstations, helpdesk tasks slow down, and every exception somebody requests for convenience reopens exactly the road the model exists to close. The discipline is the product; the tooling is the easy part.

**[5 - Sticky analogy]** Think of tiers as watertight bulkheads on a ship: any single compartment can flood - a phished workstation, a compromised server - and the vessel sails on, because the doors between compartments were kept shut on ordinary days, not just during storms.

**[Close - synthesis + soft CTA]** Synthesis, from both of us: guard the replication right, pour service seals in steel, and keep the bulkheads shut - that is identity defense as a system, the Interstitium Labs way. Run the tiering lab, audit one real environment against the model, and then advance to the next course on your map - Noah and Genesis teach there too.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Master keys in the beach bag
- `[0:08-0:12]` Tier 0, 1, 2 - and the iron rule
- `[0:12-0:16]` Passport stays in the safe
- `[0:16-0:20]` Friction is the design
- `[0:20-0:23]` Watertight bulkheads
- `[0:23-0:26]` Synthesis: rights, seals, bulkheads

## Full script (continuous)

Post-incident reports kept telling the same embarrassing story: an attacker phished one helpdesk workstation, found a domain admin's credentials cached in its memory from a routine support visit, and owned the entire forest by lunch. The phish was ordinary. The catastrophe was architectural - the master credentials had vacationed in the least defended room in the building. In plain English, tiering sorts systems by how much falls if they fall. Tier 0 is identity itself: domain controllers and the accounts that control them. Tier 1 is servers and applications. Tier 2 is workstations and devices. The iron rule: administrators use separate accounts per tier, privileged workstations per tier, and a higher tier's credentials never log on to a lower tier's machines - because credential theft tools harvest whatever secrets a machine's memory has hosted. You already tier your own life without naming it: you do not carry your passport, house deed, and spare keys in the beach bag. The documents whose loss ends the vacation stay in the hotel safe, and the beach keeps only what the beach can afford to lose. The honest trade-off: tiering is friction by design. Admins juggle accounts and dedicated workstations, helpdesk tasks slow down, and every exception somebody requests for convenience reopens exactly the road the model exists to close. The discipline is the product; the tooling is the easy part. Think of tiers as watertight bulkheads on a ship: any single compartment can flood - a phished workstation, a compromised server - and the vessel sails on, because the doors between compartments were kept shut on ordinary days, not just during storms. Synthesis, from both of us: guard the replication right, pour service seals in steel, and keep the bulkheads shut - that is identity defense as a system, the Interstitium Labs way. Run the tiering lab, audit one real environment against the model, and then advance to the next course on your map - Noah and Genesis teach there too.
