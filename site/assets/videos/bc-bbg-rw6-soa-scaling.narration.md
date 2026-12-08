# Scaling Before the Spike, Not After - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AWS SYSOPS ADMINISTRATOR SOA-C03 - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw6-soa-scaling.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A flash sale starts at noon; the traffic triples in ninety seconds; the scaling policy notices, launches instances, waits for them to boot and register - and the site spends the sale's first, richest minutes apologizing. Nothing malfunctioned. The system scaled exactly as configured: reactively, which is a polite word for late. SysOps grades whether your capacity arrives before your customers do.

**[2 - Plain-English definition]** In plain English, an Auto Scaling group maintains a fleet between a minimum and maximum size. Policies decide when to change it: target tracking holds a chosen metric - say average CPU at fifty percent - the way a thermostat holds temperature. Scheduled actions change capacity on a calendar for peaks you can predict: business hours, launches, game days. Predictive scaling studies historical patterns and pre-warms instances ahead of the recurring rush. Health checks replace instances that fail, so the fleet also heals itself.

**[3 - Where you already use it]** You already scale proactively in a kitchen: nobody starts boiling pasta water when the guests sit down. The water goes on when the invitation is accepted - capacity pre-warmed by a prediction you trust, because the cost of early water is pennies and the cost of late water is dinner.

**[4 - Honest trade-off]** The honest trade-off: headroom is insurance billed hourly. Minimums set generously make every spike boring and every invoice brave; minimums set lean make finance smile until the first late scale-out during the quarter's biggest hour. The professional reads the traffic's actual rhythm, schedules the known, tracks the rest, and treats each post-spike review as tuition for the next setting.

**[5 - Sticky analogy]** Picture scaling as an elevator bank in a smart building: one car waits at the lobby before the morning rush because the building learned its tenants, while the naive building sends a car only after the button has been pressed by a crowd.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - capacity is a claim about the future; schedule it from evidence. Next, Noah and I close the SysOps set underground: the backups that only count when restored.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The sale's richest minutes, apologizing
- `[0:08-0:12]` Track a metric; schedule the known
- `[0:12-0:16]` Pasta water before guests sit
- `[0:16-0:20]` Headroom is hourly insurance
- `[0:20-0:23]` The elevator that learned the rush
- `[0:23-0:26]` Next: backups that restore

## Full script (continuous)

A flash sale starts at noon; the traffic triples in ninety seconds; the scaling policy notices, launches instances, waits for them to boot and register - and the site spends the sale's first, richest minutes apologizing. Nothing malfunctioned. The system scaled exactly as configured: reactively, which is a polite word for late. SysOps grades whether your capacity arrives before your customers do. In plain English, an Auto Scaling group maintains a fleet between a minimum and maximum size. Policies decide when to change it: target tracking holds a chosen metric - say average CPU at fifty percent - the way a thermostat holds temperature. Scheduled actions change capacity on a calendar for peaks you can predict: business hours, launches, game days. Predictive scaling studies historical patterns and pre-warms instances ahead of the recurring rush. Health checks replace instances that fail, so the fleet also heals itself. You already scale proactively in a kitchen: nobody starts boiling pasta water when the guests sit down. The water goes on when the invitation is accepted - capacity pre-warmed by a prediction you trust, because the cost of early water is pennies and the cost of late water is dinner. The honest trade-off: headroom is insurance billed hourly. Minimums set generously make every spike boring and every invoice brave; minimums set lean make finance smile until the first late scale-out during the quarter's biggest hour. The professional reads the traffic's actual rhythm, schedules the known, tracks the rest, and treats each post-spike review as tuition for the next setting. Picture scaling as an elevator bank in a smart building: one car waits at the lobby before the morning rush because the building learned its tenants, while the naive building sends a car only after the button has been pressed by a crowd. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - capacity is a claim about the future; schedule it from evidence. Next, Noah and I close the SysOps set underground: the backups that only count when restored.
