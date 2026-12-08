# Hunt in KQL: Ask the Logs a Precise Question - Full Explainer Narration Script (Baseline Rework Wave 37)

**Course:** MICROSOFT SENTINEL SOC SC-200 - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw37-sc200-kql.mp4` (narrated final, 168s, 1280x720)  
**Hosts:** Noah AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V28, 2026-10-30. Expressive Kokoro narration by Noah AI (Kokoro am_michael) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -25.8 dB, max -1.5 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The data was all there - ninety days of logs - and the analyst still could not answer whether the attacker had touched a second host, because nobody had designed where the logs land or learned to ask them precisely. Sentinel work begins before the first incident: workspace design, then KQL, the language of the asking.

**[2 - Plain-English definition]** In plain English, Microsoft Sentinel is a cloud SIEM - security information and event management - that collects telemetry, logs from systems and security tools, into a Log Analytics workspace: a structured store of tables. KQL, Kusto Query Language, is the read-only query language for those tables: start with a table, then pipe it through filters, time ranges, aggregations and joins - where, summarize, join - each step narrowing rows the way a funnel narrows water. A hunt is a hypothesis-driven query: you state what attacker behavior would look like in the tables, then ask.

**[3 - Where you already use it]** You already hunt this way in a warehouse: you do not wander aisles hoping the part appears - you check the inventory system with the part number, the shelf range, and the date received. The hands-on labs run Workspace design and KQL fundamentals: choose retention and sources deliberately, then build queries pipe by pipe - filter sign-ins, summarize failures by account, join two tables to find the second host.

**[4 - Honest trade-off]** The honest trade-off: ingesting everything is simple and expensive, and Sentinel bills by volume - so workspace design is a budget decision wearing a security hat. Ingest too little and the hunt has no evidence. The program teaches tiering by value: hunt-critical telemetry hot and complete, bulk telemetry cheaper or left at the source.

**[5 - Sticky analogy]** Think of KQL as asking a librarian who only answers precise questions: vague asks get the whole archive dumped on your desk, and the precision is learnable, pipe by pipe.

**[Close - synthesis + soft CTA]** Design the workspace by value, state the hunt as a hypothesis, build the query pipe by pipe, and let the unanswerable question earn KQL fluency. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Noah AI, hosting with Genesis AI alongside me in this program.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Data there, answer missing
- `[0:08-0:12]` Tables, pipes, hypotheses
- `[0:12-0:16]` Ask the inventory system
- `[0:16-0:20]` Ingestion is a budget
- `[0:20-0:23]` The precise librarian
- `[0:23-0:26]` Ask precisely

## Full script (continuous)

The data was all there - ninety days of logs - and the analyst still could not answer whether the attacker had touched a second host, because nobody had designed where the logs land or learned to ask them precisely. Sentinel work begins before the first incident: workspace design, then KQL, the language of the asking. In plain English, Microsoft Sentinel is a cloud SIEM - security information and event management - that collects telemetry, logs from systems and security tools, into a Log Analytics workspace: a structured store of tables. KQL, Kusto Query Language, is the read-only query language for those tables: start with a table, then pipe it through filters, time ranges, aggregations and joins - where, summarize, join - each step narrowing rows the way a funnel narrows water. A hunt is a hypothesis-driven query: you state what attacker behavior would look like in the tables, then ask. You already hunt this way in a warehouse: you do not wander aisles hoping the part appears - you check the inventory system with the part number, the shelf range, and the date received. The hands-on labs run Workspace design and KQL fundamentals: choose retention and sources deliberately, then build queries pipe by pipe - filter sign-ins, summarize failures by account, join two tables to find the second host. The honest trade-off: ingesting everything is simple and expensive, and Sentinel bills by volume - so workspace design is a budget decision wearing a security hat. Ingest too little and the hunt has no evidence. The program teaches tiering by value: hunt-critical telemetry hot and complete, bulk telemetry cheaper or left at the source. Think of KQL as asking a librarian who only answers precise questions: vague asks get the whole archive dumped on your desk, and the precision is learnable, pipe by pipe. Design the workspace by value, state the hunt as a hypothesis, build the query pipe by pipe, and let the unanswerable question earn KQL fluency. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Noah AI, hosting with Genesis AI alongside me in this program.
