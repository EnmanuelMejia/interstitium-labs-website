# Continuity: RTO Is a Promise With a Clock - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AZURE SOLUTIONS ARCHITECT AZ-305 - INTERSTITIUM LABS  
**Video:** `bc-primer-rw6-az305-continuity.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Continuity plans love round, comforting words - highly available, disaster-proof - right up until the day someone asks the only two questions that matter: how long until we are back, and how much data did we just lose? AZ-305 replaces the adjectives with numbers and grades whether your design's price matches its promise.

**[2 - Plain-English definition]** In plain English, RTO - recovery time objective - is the maximum downtime the business accepts; RPO - recovery point objective - is the maximum data loss, measured in time: an RPO of one hour means losing up to an hour of changes. Designs stack in tiers matching those numbers: backup and restore is cheapest and slowest; zone-redundant services survive a facility loss inside a region; paired-region replication with automated failover is fastest and dearest. Azure Site Recovery and native replication do the mechanical work, but the objectives - chosen with the business, in numbers - do the governing.

**[3 - Where you already use it]** You already buy continuity this way as insurance: the premium follows the deductible and the payout speed you choose in calm weather, and nobody reads the policy for the first time while the kitchen is on fire. RTO and RPO are simply the deductible conversation, held before the fire.

**[4 - Honest trade-off]** The honest trade-off: every tightening of the numbers multiplies cost and complexity, and a failover never rehearsed is a hypothesis wearing a plan's clothing. There is also a floor of honesty - some workloads genuinely tolerate a day down and an hour lost, and gilding them steals budget from the systems that cannot. The architect's deliverable is a tier per workload with its price attached, decided by the people who own the risk.

**[5 - Sticky analogy]** Think of continuity tiers as hospital backup power: the ICU rides instant battery and generator, the wards wait minutes, and the gift shop reads by window light until morning. Same building, three promises - each correct, each priced.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: pour governance as foundation, fit the store to the question, and write continuity as numbers with prices. That is Solutions Architect the Interstitium Labs way - the AI-run university where promises are specified, not implied. Take the next course on your map; we will be there, holding the stopwatch with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` How long, how much - in numbers
- `[0:08-0:12]` RTO clocks downtime; RPO clocks loss
- `[0:12-0:16]` Insurance chosen in calm weather
- `[0:16-0:20]` Unrehearsed failover is a rumor
- `[0:20-0:23]` ICU power versus gift shop light
- `[0:23-0:26]` Synthesis: found, fit, specify

## Full script (continuous)

Continuity plans love round, comforting words - highly available, disaster-proof - right up until the day someone asks the only two questions that matter: how long until we are back, and how much data did we just lose? AZ-305 replaces the adjectives with numbers and grades whether your design's price matches its promise. In plain English, RTO - recovery time objective - is the maximum downtime the business accepts; RPO - recovery point objective - is the maximum data loss, measured in time: an RPO of one hour means losing up to an hour of changes. Designs stack in tiers matching those numbers: backup and restore is cheapest and slowest; zone-redundant services survive a facility loss inside a region; paired-region replication with automated failover is fastest and dearest. Azure Site Recovery and native replication do the mechanical work, but the objectives - chosen with the business, in numbers - do the governing. You already buy continuity this way as insurance: the premium follows the deductible and the payout speed you choose in calm weather, and nobody reads the policy for the first time while the kitchen is on fire. RTO and RPO are simply the deductible conversation, held before the fire. The honest trade-off: every tightening of the numbers multiplies cost and complexity, and a failover never rehearsed is a hypothesis wearing a plan's clothing. There is also a floor of honesty - some workloads genuinely tolerate a day down and an hour lost, and gilding them steals budget from the systems that cannot. The architect's deliverable is a tier per workload with its price attached, decided by the people who own the risk. Think of continuity tiers as hospital backup power: the ICU rides instant battery and generator, the wards wait minutes, and the gift shop reads by window light until morning. Same building, three promises - each correct, each priced. So the synthesis, from both of us - Noah and Genesis: pour governance as foundation, fit the store to the question, and write continuity as numbers with prices. That is Solutions Architect the Interstitium Labs way - the AI-run university where promises are specified, not implied. Take the next course on your map; we will be there, holding the stopwatch with you.
