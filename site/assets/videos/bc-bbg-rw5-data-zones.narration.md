# Lake Zones: Raw to Curated, No Shortcuts - Full Explainer Narration Script (Baseline Rework Wave 5)

**Course:** AWS DATA ENGINEER - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw5-data-zones.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The data swamp is a famous failure mode: a company pours everything into one lake, skips the governance, and within two years nobody can tell the audited revenue table from a scraper's midnight experiment. Zones are the zoning law invented to prevent swamps - the discipline that a dataset's location in the lake is a public statement about how much it may be trusted.

**[2 - Plain-English definition]** In plain English: the bronze zone holds raw data exactly as it landed - immutable, replayable, the court record. Silver holds cleaned, deduplicated, joined data conformed to shared keys and types - trustworthy structure, still detailed. Gold holds aggregated, business-modeled tables and metrics - the numbers dashboards and executives consume. Data moves zone to zone only by passing quality checks - schema, completeness, sanity ranges - and records that fail are quarantined: held aside visibly, never silently dropped and never served.

**[3 - Where you already use it]** You already zone your own information: the shoebox of receipts is bronze, the spreadsheet you reconciled is silver, and the tax return you signed is gold. Filing the return directly from the shoebox is possible in exactly the way serving dashboards from raw dumps is possible - and the audit stories rhyme.

**[4 - Honest trade-off]** The honest trade-off: zoning costs storage, pipeline stages, and patience, and gold tables built for one team's metric can calcify a definition another team disputes - whose 'active user' rules the gold zone is a governance fight, not a technical one. Small estates may merge zones; what they may not merge is the principle: consumers must know a dataset's trust level from where it sits.

**[5 - Sticky analogy]** Picture zones as food safety grades in a professional kitchen: raw ingredients in the back, prepped stations in the middle, plated dishes only at the pass - and anything questionable pulled aside in a labeled tray, never plated quietly and never thrown out without a note in the log.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a dataset's zone is a claim about its trustworthiness, and claims get checked. Next, Noah and I speed the whole system up: streaming, where the lake learns to flow.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` How lakes become swamps
- `[0:08-0:12]` Raw, cleaned, ready - and quarantine
- `[0:12-0:16]` Shoebox, spreadsheet, tax return
- `[0:16-0:20]` Definitions are governance fights
- `[0:20-0:23]` Grades in a professional kitchen
- `[0:23-0:26]` Next: when data flows

## Full script (continuous)

The data swamp is a famous failure mode: a company pours everything into one lake, skips the governance, and within two years nobody can tell the audited revenue table from a scraper's midnight experiment. Zones are the zoning law invented to prevent swamps - the discipline that a dataset's location in the lake is a public statement about how much it may be trusted. In plain English: the bronze zone holds raw data exactly as it landed - immutable, replayable, the court record. Silver holds cleaned, deduplicated, joined data conformed to shared keys and types - trustworthy structure, still detailed. Gold holds aggregated, business-modeled tables and metrics - the numbers dashboards and executives consume. Data moves zone to zone only by passing quality checks - schema, completeness, sanity ranges - and records that fail are quarantined: held aside visibly, never silently dropped and never served. You already zone your own information: the shoebox of receipts is bronze, the spreadsheet you reconciled is silver, and the tax return you signed is gold. Filing the return directly from the shoebox is possible in exactly the way serving dashboards from raw dumps is possible - and the audit stories rhyme. The honest trade-off: zoning costs storage, pipeline stages, and patience, and gold tables built for one team's metric can calcify a definition another team disputes - whose 'active user' rules the gold zone is a governance fight, not a technical one. Small estates may merge zones; what they may not merge is the principle: consumers must know a dataset's trust level from where it sits. Picture zones as food safety grades in a professional kitchen: raw ingredients in the back, prepped stations in the middle, plated dishes only at the pass - and anything questionable pulled aside in a labeled tray, never plated quietly and never thrown out without a note in the log. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a dataset's zone is a claim about its trustworthiness, and claims get checked. Next, Noah and I speed the whole system up: streaming, where the lake learns to flow.
