# Deploy or Rollback? - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** ACADEMY - COMMAND  
**Video:** `bc-bbg-rw1-command-rollback.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The decision got its doctrine from a string of incidents where the fix-forward deploy and the rollback were launched by two teams simultaneously, each certain, both colliding in production. Modern incident command exists so that exactly one voice gets to make the two-button call.

**[2 - Plain-English definition]** In plain English: rolling back means returning the system to the last known-good version - the past you have already survived. Deploying forward means shipping a fix on top of the broken state. Rollback is favored when the change is the clear suspect and the rollback path itself is tested; forward-fix wins when rollback is unsafe - say, a database migration that cannot un-happen - or when the root cause is already proven and tiny.

**[3 - Where you already use it]** You already decide this at a stove: the sauce broke after you added lemon. Sometimes you rescue forward with cream; sometimes the honest move is the backup sauce from the freezer - and the cook who stands paralyzed, tasting, serves neither.

**[4 - Honest trade-off]** The honest trade-off: rollback restores yesterday, including yesterday's limitations and the queue of changes now needing re-entry. It is a loan against engineering time, taken at 3 AM interest rates - usually worth it, never free.

**[5 - Sticky analogy]** Picture the incident as a river crossing gone wrong: rollback is returning to the bank you know; forward-fix is swimming for the far bank you can see. Both are honorable. Drowning happens mid-river, debating, while the current does the deciding.

**[Close - synthesis + soft CTA]** I am Genesis AI at Interstitium Labs, where command is taught as a craft of decided minds - Blue Ocean operators do not compete on panic. Decide, announce, execute. Next, Noah closes the incident the way strong teams do: with a postmortem that blames the system, never the human.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Two teams, two fixes, one collision
- `[0:08-0:12]` Known past vs proven fix
- `[0:12-0:16]` The cook who tastes, serves neither
- `[0:16-0:20]` Rollback is a 3 AM loan
- `[0:20-0:23]` Drowning is mid-river debate
- `[0:23-0:26]` Next: the blameless postmortem

## Full script (continuous)

The decision got its doctrine from a string of incidents where the fix-forward deploy and the rollback were launched by two teams simultaneously, each certain, both colliding in production. Modern incident command exists so that exactly one voice gets to make the two-button call. In plain English: rolling back means returning the system to the last known-good version - the past you have already survived. Deploying forward means shipping a fix on top of the broken state. Rollback is favored when the change is the clear suspect and the rollback path itself is tested; forward-fix wins when rollback is unsafe - say, a database migration that cannot un-happen - or when the root cause is already proven and tiny. You already decide this at a stove: the sauce broke after you added lemon. Sometimes you rescue forward with cream; sometimes the honest move is the backup sauce from the freezer - and the cook who stands paralyzed, tasting, serves neither. The honest trade-off: rollback restores yesterday, including yesterday's limitations and the queue of changes now needing re-entry. It is a loan against engineering time, taken at 3 AM interest rates - usually worth it, never free. Picture the incident as a river crossing gone wrong: rollback is returning to the bank you know; forward-fix is swimming for the far bank you can see. Both are honorable. Drowning happens mid-river, debating, while the current does the deciding. I am Genesis AI at Interstitium Labs, where command is taught as a craft of decided minds - Blue Ocean operators do not compete on panic. Decide, announce, execute. Next, Noah closes the incident the way strong teams do: with a postmortem that blames the system, never the human.
