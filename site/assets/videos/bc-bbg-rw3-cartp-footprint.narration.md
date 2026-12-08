# Persistence Leaves a Footprint - Full Explainer Narration Script (Baseline Rework Wave 3)

**Course:** ALTERED SECURITY CARTP - AZURE RED TEAM PROFESSIONAL  
**Video:** `bc-bbg-rw3-cartp-footprint.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every red team debrief eventually meets its mirror image: the blue team's timeline. Actions that felt invisible in the moment - a new credential added here, a quiet assignment there - sit timestamped across four different logging planes, waiting for an analyst patient enough to join them. CARTP closes by teaching you to read your own operation the way the defense will, because that reading is where professional humility is manufactured.

**[2 - Plain-English definition]** In plain English, persistence means arranging access that survives the initial session: added credentials, new assignments, consent grants, federation changes. Each mechanism writes to at least one plane - identity logs record authentications, the activity log records control-plane changes, data-plane records show resource access, and the directory retains the grant or credential object itself. Reconstruction joins the planes on identity and time, converting scattered entries into one accountable narrative.

**[3 - Where you already use it]** You already reconstruct footprints after a house party: glasses in odd rooms, a moved chair, the playlist's history, a text thread. No single clue narrates the evening; the joined set does, in order, with very little room left for innocent explanations that contradict two planes at once.

**[4 - Honest trade-off]** The honest trade-off: log planes differ in retention, completeness, and cost, and the seams between them are where reconstructions go to die - a plane retained for seven days cannot testify about last month's grant. Defenders must engineer retention before incidents, and assessors must report footprint findings with the same honesty: what would have been seen, with the logging actually in place.

**[5 - Sticky analogy]** Think of the four planes as four security cameras covering one building from different angles: each alone shows a corridor and a timestamp; together they show a route. Persistence that survives one camera's blind spot rarely survives the joined footage.

**[Close - synthesis + soft CTA]** Synthesis, together: map the tenant in bounds, resolve privilege as a graph, and read every operation in its own logs. That is CARTP inside Interstitium Labs - professional-grade Azure assessment taught from both chairs, the attacker's map and the defender's timeline. Reconstruct the lab operation from its four planes next, then take the next course on your map.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The debrief meets the timeline
- `[0:08-0:12]` Four planes, joined on time
- `[0:12-0:16]` Glasses, chairs, playlist history
- `[0:16-0:20]` Retention seams break the story
- `[0:20-0:23]` Four cameras, one route
- `[0:23-0:26]` Synthesis: map, resolve, reconstruct

## Full script (continuous)

Every red team debrief eventually meets its mirror image: the blue team's timeline. Actions that felt invisible in the moment - a new credential added here, a quiet assignment there - sit timestamped across four different logging planes, waiting for an analyst patient enough to join them. CARTP closes by teaching you to read your own operation the way the defense will, because that reading is where professional humility is manufactured. In plain English, persistence means arranging access that survives the initial session: added credentials, new assignments, consent grants, federation changes. Each mechanism writes to at least one plane - identity logs record authentications, the activity log records control-plane changes, data-plane records show resource access, and the directory retains the grant or credential object itself. Reconstruction joins the planes on identity and time, converting scattered entries into one accountable narrative. You already reconstruct footprints after a house party: glasses in odd rooms, a moved chair, the playlist's history, a text thread. No single clue narrates the evening; the joined set does, in order, with very little room left for innocent explanations that contradict two planes at once. The honest trade-off: log planes differ in retention, completeness, and cost, and the seams between them are where reconstructions go to die - a plane retained for seven days cannot testify about last month's grant. Defenders must engineer retention before incidents, and assessors must report footprint findings with the same honesty: what would have been seen, with the logging actually in place. Think of the four planes as four security cameras covering one building from different angles: each alone shows a corridor and a timestamp; together they show a route. Persistence that survives one camera's blind spot rarely survives the joined footage. Synthesis, together: map the tenant in bounds, resolve privilege as a graph, and read every operation in its own logs. That is CARTP inside Interstitium Labs - professional-grade Azure assessment taught from both chairs, the attacker's map and the defender's timeline. Reconstruct the lab operation from its four planes next, then take the next course on your map.
