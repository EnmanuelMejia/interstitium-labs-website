# S3 Tiers: Pay for Access, Not Habit - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AWS SOLUTIONS ARCHITECT ASSOCIATE - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw6-saa-storage.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Somewhere in every company there is a bucket of five-year-old log files sitting in the most expensive storage tier AWS sells, accessed by no one, billed every month like a subscription nobody remembers approving. Storage classes exist because data cools: hot today, lukewarm next quarter, archaeology next year.

**[2 - Plain-English definition]** In plain English, S3 storage classes are price points for the same durable object storage. Standard is built for frequently accessed data. Intelligent-Tiering watches access patterns and moves objects between tiers for you. The Glacier family archives data you rarely touch: cheaper to keep, slower or pricier to retrieve, with minimum storage durations. Lifecycle rules automate the cooling - after thirty days move to a cheaper class, after a year archive, after seven years expire.

**[3 - Where you already use it]** You already tier your own closet: this week's clothes in the dresser, seasonal wear in bins, and the truly sentimental in the attic - same belongings, three rents, priced by how fast you need them back.

**[4 - Honest trade-off]** The honest trade-off: cold storage punishes impatience. Retrieve an archive in a hurry and fees plus minimum-duration charges can erase the savings; guess access patterns wrong in either direction and you pay for speed you never use or wait for data you urgently need. The exam's scenarios reward lifecycle automation over manual heroics - and Intelligent-Tiering when nobody honestly knows the pattern.

**[5 - Sticky analogy]** Picture storage tiers as parking: the airport's short-term lot by the terminal, the economy lot with a shuttle, and the monthly garage across town. Nobody parks a car they drive daily in the far garage to save money - the shuttle eats the saving.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a cheap tier is a claim about your future patience; make it honestly. Next, Noah and I read an AWS bill the way architects should: as a design review.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Five-year logs at premium rent
- `[0:08-0:12]` Same objects, priced by patience
- `[0:12-0:16]` Dresser, bins, attic
- `[0:16-0:20]` Cold storage punishes impatience
- `[0:20-0:23]` Short-term lot versus far garage
- `[0:23-0:26]` Next: the bill as design review

## Full script (continuous)

Somewhere in every company there is a bucket of five-year-old log files sitting in the most expensive storage tier AWS sells, accessed by no one, billed every month like a subscription nobody remembers approving. Storage classes exist because data cools: hot today, lukewarm next quarter, archaeology next year. In plain English, S3 storage classes are price points for the same durable object storage. Standard is built for frequently accessed data. Intelligent-Tiering watches access patterns and moves objects between tiers for you. The Glacier family archives data you rarely touch: cheaper to keep, slower or pricier to retrieve, with minimum storage durations. Lifecycle rules automate the cooling - after thirty days move to a cheaper class, after a year archive, after seven years expire. You already tier your own closet: this week's clothes in the dresser, seasonal wear in bins, and the truly sentimental in the attic - same belongings, three rents, priced by how fast you need them back. The honest trade-off: cold storage punishes impatience. Retrieve an archive in a hurry and fees plus minimum-duration charges can erase the savings; guess access patterns wrong in either direction and you pay for speed you never use or wait for data you urgently need. The exam's scenarios reward lifecycle automation over manual heroics - and Intelligent-Tiering when nobody honestly knows the pattern. Picture storage tiers as parking: the airport's short-term lot by the terminal, the economy lot with a shuttle, and the monthly garage across town. Nobody parks a car they drive daily in the far garage to save money - the shuttle eats the saving. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a cheap tier is a claim about your future patience; make it honestly. Next, Noah and I read an AWS bill the way architects should: as a design review.
