# Move Data With Intent - Full Explainer Narration Script (Baseline Rework Wave 20)

**Course:** DP-700: DATA ENGINEERING ON MICROSOFT FABRIC - INTERSTITIUM LABS  
**Video:** `bc-primer-rw20-dp700-move.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The same customer table now exists in four places: the lakehouse copy from March, the warehouse copy from the migration, a mirrored copy nobody remembers enabling, and a shortcut pointing at the first copy - and two dashboards disagree about revenue by exactly the population of one of them. Fabric made copying effortless, and effortlessness, unexamined, became four versions of the truth.

**[2 - Plain-English definition]** Requirements before movement: what does each store guarantee? In plain English, Fabric gives data engineering three landing shapes with different natures. The lakehouse holds files and tables together, fed by pipelines for orchestrated movement and notebooks for engineered transformation - the program's watermark incremental pipeline laboratory builds the disciplined version: load the delta, record the watermark, make re-runs safe. The warehouse is the SQL-governed store, loaded with patterns that respect transactions and relational shape. The eventhouse is where streams land: Eventstream routes continuous events in, and KQL windows them - the Stream events into an eventhouse laboratory makes you build the feed and query it in motion. Against duplication, Fabric offers two intent-declaring mechanisms: shortcuts, which reference data where it lives, and mirroring, which replicates a source continuously as a managed pattern rather than an ad-hoc copy. The professional skill is choosing per dataset - copy, mirror or reference - and being able to say what each choice commits you to: freshness, cost, and the number of truths you are maintaining.

**[3 - Where you already use it]** You already choose this way with documents: a shared link for the living file, an exported PDF for the frozen record - and trouble starts when nobody remembers which is which.

**[4 - Honest trade-off]** The honest trade-off: referencing avoids copies but couples consumers to the source's availability and shape; copying buys independence at the price of drift. DP-700 does not hide the price list - the exam and the job both test whether you read it before choosing.

**[5 - Sticky analogy]** Think of a shortcut as a library's catalogue card and a copy as a second library: the card is cheap and always current; the second library is yours - and yours to keep in sync.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts an unexplained fourth copy as a fourth truth nobody voted for. Next, Noah closes DP-700: running the estate like a service - monitoring, triage, and physical optimization with a baseline to prove it.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Four copies, two dashboards
- `[0:08-0:12]` Land, load, stream, reference
- `[0:12-0:16]` Link versus export
- `[0:16-0:20]` Drift is the price
- `[0:20-0:23]` Card versus second library
- `[0:23-0:26]` Next: run it like a service

## Full script (continuous)

The same customer table now exists in four places: the lakehouse copy from March, the warehouse copy from the migration, a mirrored copy nobody remembers enabling, and a shortcut pointing at the first copy - and two dashboards disagree about revenue by exactly the population of one of them. Fabric made copying effortless, and effortlessness, unexamined, became four versions of the truth. Requirements before movement: what does each store guarantee? In plain English, Fabric gives data engineering three landing shapes with different natures. The lakehouse holds files and tables together, fed by pipelines for orchestrated movement and notebooks for engineered transformation - the program's watermark incremental pipeline laboratory builds the disciplined version: load the delta, record the watermark, make re-runs safe. The warehouse is the SQL-governed store, loaded with patterns that respect transactions and relational shape. The eventhouse is where streams land: Eventstream routes continuous events in, and KQL windows them - the Stream events into an eventhouse laboratory makes you build the feed and query it in motion. Against duplication, Fabric offers two intent-declaring mechanisms: shortcuts, which reference data where it lives, and mirroring, which replicates a source continuously as a managed pattern rather than an ad-hoc copy. The professional skill is choosing per dataset - copy, mirror or reference - and being able to say what each choice commits you to: freshness, cost, and the number of truths you are maintaining. You already choose this way with documents: a shared link for the living file, an exported PDF for the frozen record - and trouble starts when nobody remembers which is which. The honest trade-off: referencing avoids copies but couples consumers to the source's availability and shape; copying buys independence at the price of drift. DP-700 does not hide the price list - the exam and the job both test whether you read it before choosing. Think of a shortcut as a library's catalogue card and a copy as a second library: the card is cheap and always current; the second library is yours - and yours to keep in sync. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts an unexplained fourth copy as a fourth truth nobody voted for. Next, Noah closes DP-700: running the estate like a service - monitoring, triage, and physical optimization with a baseline to prove it.
