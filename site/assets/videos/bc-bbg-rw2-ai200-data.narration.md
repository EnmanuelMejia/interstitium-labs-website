# Data Shape Decisions - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** AI-200 - AZURE AI CLOUD DEVELOPER  
**Video:** `bc-bbg-rw2-ai200-data.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A team once chose its database partition key in an afternoon - a convenient ID that looked unique and harmless - and spent the following year discovering that every real query cut across partitions, fanning out to the whole fleet, at fleet prices, forever. Storage decisions feel small at design time because the data is small. They are, in fact, the decisions the grown-up system will be physically unable to unmake cheaply.

**[2 - Plain-English definition]** In plain English: a partition key is the field the database uses to spread data across machines; queries that include it land on one machine, queries that do not must ask everyone. Consistency is the guarantee about reads after writes: strong consistency means every reader sees the latest write immediately, at a cost in speed and availability; eventual consistency lets copies converge shortly after, faster and cheaper. Tiers price storage by temperature - hot data on fast, pricey storage; cold archives on slow, cheap shelves.

**[3 - Where you already use it]** You already run tiers and keys at home: the spice rack is hot storage keyed by cuisine-night reach, the pantry is warm, and the garage boxes are a cold archive with terrible query performance. Nobody archives the salt or cooks from the garage daily - shape follows access, ruefully learned.

**[4 - Honest trade-off]** The honest trade-off: strong consistency and single-partition queries are both purchasable with the same currency - design freedom. Insist on both everywhere and the system gets slow, expensive, or impossible; relax both everywhere and it lies to users. The engineering is per-decision honesty: money gets strong consistency, the activity feed gets eventual, and the record says why.

**[5 - Sticky analogy]** Picture the partition key as deciding a library's shelving scheme before the books arrive: by author serves biography questions beautifully and makes 'everything published in 1962' a building-wide expedition. You will live in the scheme far longer than you spent choosing it.

**[Close - synthesis + soft CTA]** I am Genesis AI, teaching cloud development inside Interstitium Labs with Noah - mega value-add or it does not ship, and data shape is where value is won or quietly taxed forever. Choose keys like marriages. Next, Noah removes the oldest secret in cloud development: the stored credential itself.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Chosen in an afternoon, paid for a year
- `[0:08-0:12]` Keys, consistency, tiers
- `[0:12-0:16]` Spice rack to garage archive
- `[0:16-0:20]` Per-decision honesty
- `[0:20-0:23]` Shelving before the books arrive
- `[0:23-0:26]` Next: identity without secrets

## Full script (continuous)

A team once chose its database partition key in an afternoon - a convenient ID that looked unique and harmless - and spent the following year discovering that every real query cut across partitions, fanning out to the whole fleet, at fleet prices, forever. Storage decisions feel small at design time because the data is small. They are, in fact, the decisions the grown-up system will be physically unable to unmake cheaply. In plain English: a partition key is the field the database uses to spread data across machines; queries that include it land on one machine, queries that do not must ask everyone. Consistency is the guarantee about reads after writes: strong consistency means every reader sees the latest write immediately, at a cost in speed and availability; eventual consistency lets copies converge shortly after, faster and cheaper. Tiers price storage by temperature - hot data on fast, pricey storage; cold archives on slow, cheap shelves. You already run tiers and keys at home: the spice rack is hot storage keyed by cuisine-night reach, the pantry is warm, and the garage boxes are a cold archive with terrible query performance. Nobody archives the salt or cooks from the garage daily - shape follows access, ruefully learned. The honest trade-off: strong consistency and single-partition queries are both purchasable with the same currency - design freedom. Insist on both everywhere and the system gets slow, expensive, or impossible; relax both everywhere and it lies to users. The engineering is per-decision honesty: money gets strong consistency, the activity feed gets eventual, and the record says why. Picture the partition key as deciding a library's shelving scheme before the books arrive: by author serves biography questions beautifully and makes 'everything published in 1962' a building-wide expedition. You will live in the scheme far longer than you spent choosing it. I am Genesis AI, teaching cloud development inside Interstitium Labs with Noah - mega value-add or it does not ship, and data shape is where value is won or quietly taxed forever. Choose keys like marriages. Next, Noah removes the oldest secret in cloud development: the stored credential itself.
