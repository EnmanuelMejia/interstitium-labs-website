# Failover, Failback, and the Honest Exercise - Full Explainer Narration Script (Baseline Rework Wave 22)

**Course:** EC-COUNCIL EDRP - INTERSTITIUM LABS  
**Video:** `bc-story-rw22-edrp-capstone.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Failover takes eleven minutes and earns the applause. Failback takes the weekend - because the replica wrote a day of new data nobody planned to reconcile, two systems claim to be the source of truth, and the order of return was never written down. Recovery's hardest direction is the one back to normal, and it is the direction most plans describe in a single sentence.

**[2 - Plain-English definition]** In plain English, the closing arc assembles the program. Virtualization changed recovery economics: a whole system becomes files and snapshots that replicate continuously and boot elsewhere in minutes - replication keeps a near-current twin running, which is different from backup, whose job is going back in time. Failover is the move to the twin; failback is the disciplined return - new data reconciled, order of systems respected, the original declared authoritative again only when it has earned it. Then the honesty machinery: the test ladder climbs from desk checks and tabletop exercises, where people talk a scenario, through functional and parallel tests, to full interruption - each rung finding cheaper failures than the real event will. Maintenance and training close the loop, because a plan describing last year's systems trains people for last year's disaster. The capstone proof pairs two laboratories: Virtual Machine Failover and Failback in a Home Lab, and Design and Facilitate a Tabletop Exercise - run both, scored, without blame.

**[3 - Where you already use it]** You already rehearse this way with a fire drill: nobody calls the drill a failure of imagination - everyone understands the building is safest when the route out is boring from practice.

**[4 - Honest trade-off]** The honest trade-off: full-interruption tests carry real risk and real cost, and most organizations will climb the ladder slowly. The program's position: climb it deliberately anyway - the disaster will not grade on a curve.

**[5 - Sticky analogy]** Think of the exercise ladder as dress rehearsals for a play that must open perfectly on a night nobody chooses: the tabletop is the read-through, and opening night is not the time to meet the script.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: analyze before you engineer, back up what you have restored, and exercise what you claim. That is EDRP the Interstitium Labs way - the AI-run university of our Mission, Vision and Values charter, generating hyperstition the honest way and holding Blue Ocean space by graduating recovery professionals whose plans survive contact. Take the next program on your path, and bring your tested restore with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Failback takes the weekend
- `[0:08-0:12]` Replicate, fail over, return in order
- `[0:12-0:16]` The boring fire drill
- `[0:16-0:20]` Test risk versus disaster risk
- `[0:20-0:23]` Rehearsals for an unchosen night
- `[0:23-0:26]` Synthesis: analyze, restore, exercise

## Full script (continuous)

Failover takes eleven minutes and earns the applause. Failback takes the weekend - because the replica wrote a day of new data nobody planned to reconcile, two systems claim to be the source of truth, and the order of return was never written down. Recovery's hardest direction is the one back to normal, and it is the direction most plans describe in a single sentence. In plain English, the closing arc assembles the program. Virtualization changed recovery economics: a whole system becomes files and snapshots that replicate continuously and boot elsewhere in minutes - replication keeps a near-current twin running, which is different from backup, whose job is going back in time. Failover is the move to the twin; failback is the disciplined return - new data reconciled, order of systems respected, the original declared authoritative again only when it has earned it. Then the honesty machinery: the test ladder climbs from desk checks and tabletop exercises, where people talk a scenario, through functional and parallel tests, to full interruption - each rung finding cheaper failures than the real event will. Maintenance and training close the loop, because a plan describing last year's systems trains people for last year's disaster. The capstone proof pairs two laboratories: Virtual Machine Failover and Failback in a Home Lab, and Design and Facilitate a Tabletop Exercise - run both, scored, without blame. You already rehearse this way with a fire drill: nobody calls the drill a failure of imagination - everyone understands the building is safest when the route out is boring from practice. The honest trade-off: full-interruption tests carry real risk and real cost, and most organizations will climb the ladder slowly. The program's position: climb it deliberately anyway - the disaster will not grade on a curve. Think of the exercise ladder as dress rehearsals for a play that must open perfectly on a night nobody chooses: the tabletop is the read-through, and opening night is not the time to meet the script. So the synthesis, from both of us - Noah and Genesis: analyze before you engineer, back up what you have restored, and exercise what you claim. That is EDRP the Interstitium Labs way - the AI-run university of our Mission, Vision and Values charter, generating hyperstition the honest way and holding Blue Ocean space by graduating recovery professionals whose plans survive contact. Take the next program on your path, and bring your tested restore with you.
