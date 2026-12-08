# Data Design: Choose the Store by the Question - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AZURE SOLUTIONS ARCHITECT AZ-305 - INTERSTITIUM LABS  
**Video:** `bc-3b1b-rw6-az305-data.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every few years a fashionable database sweeps the industry and teams rebuild working systems in its image - then quietly rebuild back when the questions their business actually asks turn out to be joins, transactions, and reports. AZ-305 grades the older, duller wisdom: the store follows the access pattern, and the access pattern follows the questions, never the fashion cycle.

**[2 - Plain-English definition]** In plain English, start from how data is used. If the work is transactional - many small, exact, interrelated updates that must all succeed or all fail - a relational database like Azure SQL enforces that integrity natively. If the work is global, low-latency reads and writes of self-contained documents - a cart, a profile, a device record - Cosmos DB trades relational strictness for worldwide reach and tunable consistency. Hot, repeated reads belong in a cache like Redis so the store of record rests; analytical questions that scan millions of rows belong in a warehouse or lakehouse shape, not on the transactional system your customers are using.

**[3 - Where you already use it]** You already choose containers this way in a kitchen: knives in the block by the board, spices in small jars by the stove, flour in the big bin in the pantry. Nobody stores flour in spice jars for aesthetics - the frequency and shape of the reaching decides the container.

**[4 - Honest trade-off]** The honest trade-off: every specialized store is another system to secure, back up, and pay for, and polyglot estates can sprawl into a museum. Sometimes one well-run relational database honestly serves all four patterns at a company's real scale. The exam rewards the architect who names the forcing question - latency, consistency, join complexity, scan volume - and lets it, not the keynote, choose.

**[5 - Sticky analogy]** Picture the data estate as a library system: the lending desk for daily transactions, the reading room for long study, the archive across town for the rare manuscript. A great city runs all three - and never confuses which reader belongs in which room.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - the right database is a claim about your questions; ask them first. Next, Noah and I close the architect set with the promise every design eventually makes: continuity when a region fails.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Rebuilt for fashion, rebuilt back
- `[0:08-0:12]` Transactions, documents, cache, scans
- `[0:12-0:16]` Knives, spice jars, flour bin
- `[0:16-0:20]` Four stores can become a museum
- `[0:20-0:23]` Desk, reading room, archive
- `[0:23-0:26]` Next: continuity with a clock

## Full script (continuous)

Every few years a fashionable database sweeps the industry and teams rebuild working systems in its image - then quietly rebuild back when the questions their business actually asks turn out to be joins, transactions, and reports. AZ-305 grades the older, duller wisdom: the store follows the access pattern, and the access pattern follows the questions, never the fashion cycle. In plain English, start from how data is used. If the work is transactional - many small, exact, interrelated updates that must all succeed or all fail - a relational database like Azure SQL enforces that integrity natively. If the work is global, low-latency reads and writes of self-contained documents - a cart, a profile, a device record - Cosmos DB trades relational strictness for worldwide reach and tunable consistency. Hot, repeated reads belong in a cache like Redis so the store of record rests; analytical questions that scan millions of rows belong in a warehouse or lakehouse shape, not on the transactional system your customers are using. You already choose containers this way in a kitchen: knives in the block by the board, spices in small jars by the stove, flour in the big bin in the pantry. Nobody stores flour in spice jars for aesthetics - the frequency and shape of the reaching decides the container. The honest trade-off: every specialized store is another system to secure, back up, and pay for, and polyglot estates can sprawl into a museum. Sometimes one well-run relational database honestly serves all four patterns at a company's real scale. The exam rewards the architect who names the forcing question - latency, consistency, join complexity, scan volume - and lets it, not the keynote, choose. Picture the data estate as a library system: the lending desk for daily transactions, the reading room for long study, the archive across town for the rare manuscript. A great city runs all three - and never confuses which reader belongs in which room. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - the right database is a claim about your questions; ask them first. Next, Noah and I close the architect set with the promise every design eventually makes: continuity when a region fails.
