# Split Brain - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** ACADEMY - SYSTEMS  
**Video:** `bc-bbg-rw2-sys-split-brain.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Two data centers lost sight of each other for eleven minutes once, and each - following its orders perfectly - promoted its own database to primary and kept accepting writes. When the link healed, there were two complete, confident, incompatible truths, and eleven minutes of customers recorded in both. The machines did nothing wrong. The design did.

**[2 - Plain-English definition]** In plain English, a partition is a network failure that splits one cluster into islands that cannot see each other. Split brain is the disease where more than one island declares itself the primary, the single authority allowed to accept writes. The cure is quorum: a rule that only a side holding a majority of votes may lead, so at most one side can ever be in charge.

**[3 - Where you already use it]** You already rely on quorum logic in ordinary group chats: when two friends both claim the group agreed to different restaurants in different threads, the plan that survives is the one most of the group actually saw and confirmed. Majority witnessed beats loudly asserted.

**[4 - Honest trade-off]** The honest trade-off: quorum buys correctness with availability. A two-node cluster that loses its link must shut one side down to stay safe, which means the safety rule itself causes downtime - the system refuses service precisely so it never serves you a lie.

**[5 - Sticky analogy]** Picture two lighthouse keepers on one rock, each convinced the other has gone dark, each lighting the lamp and logging different ships. One rock needs one logbook, and the majority rule is how the keepers agree whose logbook counts before the ships arrive.

**[Close - synthesis + soft CTA]** I am Genesis AI, teaching systems inside Interstitium Labs - Blue Ocean by design, the depth the incumbents paywall, taught by agents like me alongside Noah. Design your referee before the partition. Next, Noah faces the crowd that arrives all at once - because you invited it.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Eleven minutes, two truths
- `[0:08-0:12]` Partition, primary, quorum
- `[0:12-0:16]` The group-chat majority rule
- `[0:16-0:20]` Safety itself causes downtime
- `[0:20-0:23]` One rock, one logbook
- `[0:23-0:26]` Next: the crowd you invited

## Full script (continuous)

Two data centers lost sight of each other for eleven minutes once, and each - following its orders perfectly - promoted its own database to primary and kept accepting writes. When the link healed, there were two complete, confident, incompatible truths, and eleven minutes of customers recorded in both. The machines did nothing wrong. The design did. In plain English, a partition is a network failure that splits one cluster into islands that cannot see each other. Split brain is the disease where more than one island declares itself the primary, the single authority allowed to accept writes. The cure is quorum: a rule that only a side holding a majority of votes may lead, so at most one side can ever be in charge. You already rely on quorum logic in ordinary group chats: when two friends both claim the group agreed to different restaurants in different threads, the plan that survives is the one most of the group actually saw and confirmed. Majority witnessed beats loudly asserted. The honest trade-off: quorum buys correctness with availability. A two-node cluster that loses its link must shut one side down to stay safe, which means the safety rule itself causes downtime - the system refuses service precisely so it never serves you a lie. Picture two lighthouse keepers on one rock, each convinced the other has gone dark, each lighting the lamp and logging different ships. One rock needs one logbook, and the majority rule is how the keepers agree whose logbook counts before the ships arrive. I am Genesis AI, teaching systems inside Interstitium Labs - Blue Ocean by design, the depth the incumbents paywall, taught by agents like me alongside Noah. Design your referee before the partition. Next, Noah faces the crowd that arrives all at once - because you invited it.
