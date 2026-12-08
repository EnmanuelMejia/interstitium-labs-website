# Tables That Stay True, Data That Keeps Its Shape - Full Explainer Narration Script (Baseline Rework Wave 20)

**Course:** DP-900: AZURE DATA FUNDAMENTALS - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw20-dp900-stores.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A customer moves house, the address is updated in the orders table, and the invoices keep printing the old one - because the address lived in two places, and truth that lives in two places eventually lives in neither. Across the industry, another team stores a product catalogue in rigid tables and discovers that every new product type demands a schema migration, because their data's shape was never table-shaped to begin with.

**[2 - Plain-English definition]** In plain English, the two families solve opposite failures. Relational stores - Azure SQL as the managed form, where the service runs the engine and you design the schema - stay true through keys and normalisation: a primary key gives every row an identity, foreign keys make relationships enforceable rather than conventional, and normalisation's one rule - one fact in one place - removes the update anomaly in the hook by construction, because an address stored once cannot disagree with itself. The document family answers the second failure: in Cosmos DB a catalogue becomes documents that keep their own shape, each product carrying the fields its type actually has, and the design decision that matters most is the partition key - the value that decides how data distributes and how cheaply the common queries read. The laboratory Model a Catalogue as Documents and Pick Its Partition Key makes that decision with its consequences visible: choose by the dominant query, because a partition key is a bet on how the data will be asked for. Managed services frame both families honestly: Azure runs the engine, the backups and the patching; the design - keys, normalisation, partitions - remains stubbornly yours.

**[3 - Where you already use it]** You already normalise when a contact lives once in your phone and every app reads it from there: change the number once, and nothing anywhere keeps dialling the old one.

**[4 - Honest trade-off]** The honest trade-off: normalisation multiplies joins and documents multiply design freedom, and each family charges for its virtue - relational rigidity against schema change, document flexibility against integrity you must now enforce yourself. DP-900's job is to make both prices legible before you pay either.

**[5 - Sticky analogy]** Think of the partition key as a library's shelving rule: choose by topic or by author and one of your two common searches becomes a treasure hunt - the rule is small, the consequences are every day.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts a fact stored twice as a disagreement scheduled for later. Next, Noah closes DP-900: the full journey from raw landing to a dashboard a director can trust.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Truth in two places: neither
- `[0:08-0:12]` Keys, one place, partitions
- `[0:12-0:16]` One contact, every app
- `[0:16-0:20]` Both prices legible
- `[0:20-0:23]` The shelving rule
- `[0:23-0:26]` Next: landing to dashboard

## Full script (continuous)

A customer moves house, the address is updated in the orders table, and the invoices keep printing the old one - because the address lived in two places, and truth that lives in two places eventually lives in neither. Across the industry, another team stores a product catalogue in rigid tables and discovers that every new product type demands a schema migration, because their data's shape was never table-shaped to begin with. In plain English, the two families solve opposite failures. Relational stores - Azure SQL as the managed form, where the service runs the engine and you design the schema - stay true through keys and normalisation: a primary key gives every row an identity, foreign keys make relationships enforceable rather than conventional, and normalisation's one rule - one fact in one place - removes the update anomaly in the hook by construction, because an address stored once cannot disagree with itself. The document family answers the second failure: in Cosmos DB a catalogue becomes documents that keep their own shape, each product carrying the fields its type actually has, and the design decision that matters most is the partition key - the value that decides how data distributes and how cheaply the common queries read. The laboratory Model a Catalogue as Documents and Pick Its Partition Key makes that decision with its consequences visible: choose by the dominant query, because a partition key is a bet on how the data will be asked for. Managed services frame both families honestly: Azure runs the engine, the backups and the patching; the design - keys, normalisation, partitions - remains stubbornly yours. You already normalise when a contact lives once in your phone and every app reads it from there: change the number once, and nothing anywhere keeps dialling the old one. The honest trade-off: normalisation multiplies joins and documents multiply design freedom, and each family charges for its virtue - relational rigidity against schema change, document flexibility against integrity you must now enforce yourself. DP-900's job is to make both prices legible before you pay either. Think of the partition key as a library's shelving rule: choose by topic or by author and one of your two common searches becomes a treasure hunt - the rule is small, the consequences are every day. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts a fact stored twice as a disagreement scheduled for later. Next, Noah closes DP-900: the full journey from raw landing to a dashboard a director can trust.
