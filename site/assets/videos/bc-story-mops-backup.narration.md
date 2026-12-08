# Backup and Recovery: Restore Is the Only Test That Counts - Full Explainer Narration Script (Batch B44 - Build to Baseline)

**Course:** MIDRANGE SYSTEM OPERATIONS & ADMINISTRATION (IBM i)  
**Video:** `bc-story-mops-backup.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ask a room of administrators if their backups are good and every hand rises. Ask when they last restored one - completely, onto bare metal or a clean partition, timed - and the room goes quiet in a way that has preceded several famous resignations. This module exists inside that silence: on IBM i, backup is a mature, complete discipline, and its final exam is always a restore.

**[2 - Plain-English definition]** In plain English, the save strategy layers by scope and cost: a full system save captures everything including the operating system; library saves take whole application libraries; object saves and save-while-active techniques capture busy files with minimal downtime; changed-object saves take only what moved since the reference save. Media rotates through generations - the grandfather-father-son pattern - with copies held offsite against the disasters that take the building and the backup in the same hour. Recovery planning then sequences the restore: system first, then libraries, then authorities and configurations, each step rehearsed and timed long before it is needed in anger.

**[3 - Where you already use it]** You already know the moral from your phone: the photo library 'backed up to the cloud' that nobody has ever opened on a second device is faith, not backup. The friend who has actually lost a phone, restored it, and watched their life reappear owns knowledge the rest of the group chat only believes.

**[4 - Honest trade-off]** The honest trade-off: completeness fights the clock and the budget. Saving everything nightly can exceed the window the business actually sleeps for; changed-only saves restore in chains that must all survive; save-while-active buys uptime with consistency complexity. The administrator's craft is matching the strategy to measured recovery targets - how much data loss, how much downtime, in writing - instead of to habit or hope.

**[5 - Sticky analogy]** Think of backups as a fire brigade's water supply: hydrants everywhere is a fine map, but the brigade that never flows a hose discovers the seized valve on the worst night of the decade. Rehearsal is not paranoia; it is plumbing maintenance for the day the street is actually burning.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - and a restore is the claim, tested. Next, Noah and I lock the doors: security administration - user profiles, authorities, and the audit journal that remembers what everyone would rather forget.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Every hand rises; then the quiet
- `[0:08-0:12]` Layered saves, rotated generations
- `[0:12-0:16]` The friend who actually restored
- `[0:16-0:20]` Completeness fights the window
- `[0:20-0:23]` Flow the hose before the fire
- `[0:23-0:26]` Next: authorities and audit

## Full script (continuous)

Ask a room of administrators if their backups are good and every hand rises. Ask when they last restored one - completely, onto bare metal or a clean partition, timed - and the room goes quiet in a way that has preceded several famous resignations. This module exists inside that silence: on IBM i, backup is a mature, complete discipline, and its final exam is always a restore. In plain English, the save strategy layers by scope and cost: a full system save captures everything including the operating system; library saves take whole application libraries; object saves and save-while-active techniques capture busy files with minimal downtime; changed-object saves take only what moved since the reference save. Media rotates through generations - the grandfather-father-son pattern - with copies held offsite against the disasters that take the building and the backup in the same hour. Recovery planning then sequences the restore: system first, then libraries, then authorities and configurations, each step rehearsed and timed long before it is needed in anger. You already know the moral from your phone: the photo library 'backed up to the cloud' that nobody has ever opened on a second device is faith, not backup. The friend who has actually lost a phone, restored it, and watched their life reappear owns knowledge the rest of the group chat only believes. The honest trade-off: completeness fights the clock and the budget. Saving everything nightly can exceed the window the business actually sleeps for; changed-only saves restore in chains that must all survive; save-while-active buys uptime with consistency complexity. The administrator's craft is matching the strategy to measured recovery targets - how much data loss, how much downtime, in writing - instead of to habit or hope. Think of backups as a fire brigade's water supply: hydrants everywhere is a fine map, but the brigade that never flows a hose discovers the seized valve on the worst night of the decade. Rehearsal is not paranoia; it is plumbing maintenance for the day the street is actually burning. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - and a restore is the claim, tested. Next, Noah and I lock the doors: security administration - user profiles, authorities, and the audit journal that remembers what everyone would rather forget.
