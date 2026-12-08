# Release Day Rollback - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** ACADEMY - FORGE  
**Video:** `bc-bbg-rw1-forge-release.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The releases that end in legend share one detail their postmortems repeat like a chorus: the rollback worked because somebody had rehearsed it, and the disasters share the mirror detail - the way back existed on a wiki page, untested, written by someone who had since changed teams.

**[2 - Plain-English definition]** In plain English, a canary release sends the new version to a small slice of users first - named for the miner's bird that sensed danger early. You watch error rates and latency - how long requests take - against the old version's baseline. If the canary sours inside the decision window, you roll back: traffic returns to the known-good version by a procedure the team has practiced on a calm day.

**[3 - Where you already use it]** You already canary in ordinary life: one spoonful tasted before serving the pot to guests, one wall painted before committing the room. The wisdom is not caution - it is sizing the blast radius of being wrong to something survivable.

**[4 - Honest trade-off]** The honest trade-off: canaries and rehearsed rollbacks cost release-day ceremony and tooling, and for tiny changes the ceremony can outweigh the risk. Teams calibrate - but they calibrate knowingly, writing down which changes skip the canary and why, rather than skipping by momentum.

**[5 - Sticky analogy]** Picture the release as a ship leaving harbor with its lifeboats inspected and its return channel charted. Nobody calls the captain pessimistic for checking lifeboats on a sunny morning; they call it the reason passengers board calmly at all.

**[Close - synthesis + soft CTA]** Synthesis from both of us: trust the first failure, review for risk, ship with a rehearsed exit - that is the Forge standard at Interstitium Labs, where craft compounds and every release teaches the next. Rehearse your rollback this week, then take the next academy track - we will be at the bench beside you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The wiki rollback nobody tested
- `[0:08-0:12]` Canary: a small slice first
- `[0:12-0:16]` Taste one spoonful first
- `[0:16-0:20]` Ceremony, calibrated knowingly
- `[0:20-0:23]` Lifeboats checked in sunshine
- `[0:23-0:26]` Synthesis: failure, risk, exit

## Full script (continuous)

The releases that end in legend share one detail their postmortems repeat like a chorus: the rollback worked because somebody had rehearsed it, and the disasters share the mirror detail - the way back existed on a wiki page, untested, written by someone who had since changed teams. In plain English, a canary release sends the new version to a small slice of users first - named for the miner's bird that sensed danger early. You watch error rates and latency - how long requests take - against the old version's baseline. If the canary sours inside the decision window, you roll back: traffic returns to the known-good version by a procedure the team has practiced on a calm day. You already canary in ordinary life: one spoonful tasted before serving the pot to guests, one wall painted before committing the room. The wisdom is not caution - it is sizing the blast radius of being wrong to something survivable. The honest trade-off: canaries and rehearsed rollbacks cost release-day ceremony and tooling, and for tiny changes the ceremony can outweigh the risk. Teams calibrate - but they calibrate knowingly, writing down which changes skip the canary and why, rather than skipping by momentum. Picture the release as a ship leaving harbor with its lifeboats inspected and its return channel charted. Nobody calls the captain pessimistic for checking lifeboats on a sunny morning; they call it the reason passengers board calmly at all. Synthesis from both of us: trust the first failure, review for risk, ship with a rehearsed exit - that is the Forge standard at Interstitium Labs, where craft compounds and every release teaches the next. Rehearse your rollback this week, then take the next academy track - we will be at the bench beside you.
