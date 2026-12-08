# DDS: Defining Files the Midrange Way - Full Explainer Narration Script (Batch B44 - Build to Baseline)

**Course:** MIDRANGE DATABASE - SQL, DDS & QUERY (IBM i)  
**Video:** `bc-bbg-mdb-dds.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Before SQL's CREATE TABLE colonized the world, the midrange world described its data a different way - externally, in DDS, and with a philosophy modern systems keep re-patenting: the file's definition lives outside the programs, in one authoritative description, so a field's length or a key's order is defined once and inherited by hundreds of programs at compile time. Estates still run on that discipline tonight.

**[2 - Plain-English definition]** In plain English, DDS source describes files in fixed-format specifications. A physical file, PF, holds the actual records - record format, fields with types and lengths, optionally a key. A logical file, LF, holds no data of its own: it is a view over one or more physical files, presenting records in a different key order, selecting or omitting rows by field values, projecting chosen fields, or joining related files into a single record image. Programs compiled against the description inherit its rules; change the description and impact analysis tells you which programs must recompile - the platform's built-in honesty about coupling.

**[3 - Where you already use it]** You already live the PF/LF split in a photo library: the originals sit once in storage - the physical file - while albums, favorites, and 'photos of Ana' are logical files: no new bytes, just keyed, filtered views over the same truth. Deleting an album never touches an original, exactly as dropping a logical file never harms the data.

**[4 - Honest trade-off]** The honest trade-off: external definition centralizes both truth and risk. A careless change to a heavily used file ripples into every bound program, and DDS's fixed-format syntax - columns with meanings, a 1970s punch-card accent - intimidates newcomers precisely because its discipline is unforgiving. Modern shops increasingly define with SQL DDL instead, gaining standard tooling while keeping the same external-description philosophy the platform taught them.

**[5 - Sticky analogy]** Picture DDS as a city's land registry: the plots themselves are the physical files, while zoning maps, tax rolls, and utility easements are logical files - separate documents, each a true and useful view of the same ground, none of them a second city.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - define the fact once, and let views multiply honestly. Next, Noah and I hand the estate its third instrument: Query - the report writer generations of operators used to answer questions without writing programs.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Defined once, inherited by hundreds
- `[0:08-0:12]` Data once; views without bytes
- `[0:12-0:16]` Albums over originals
- `[0:16-0:20]` One change ripples everywhere
- `[0:20-0:23]` The land registry and its maps
- `[0:23-0:26]` Next: Query, questions without code

## Full script (continuous)

Before SQL's CREATE TABLE colonized the world, the midrange world described its data a different way - externally, in DDS, and with a philosophy modern systems keep re-patenting: the file's definition lives outside the programs, in one authoritative description, so a field's length or a key's order is defined once and inherited by hundreds of programs at compile time. Estates still run on that discipline tonight. In plain English, DDS source describes files in fixed-format specifications. A physical file, PF, holds the actual records - record format, fields with types and lengths, optionally a key. A logical file, LF, holds no data of its own: it is a view over one or more physical files, presenting records in a different key order, selecting or omitting rows by field values, projecting chosen fields, or joining related files into a single record image. Programs compiled against the description inherit its rules; change the description and impact analysis tells you which programs must recompile - the platform's built-in honesty about coupling. You already live the PF/LF split in a photo library: the originals sit once in storage - the physical file - while albums, favorites, and 'photos of Ana' are logical files: no new bytes, just keyed, filtered views over the same truth. Deleting an album never touches an original, exactly as dropping a logical file never harms the data. The honest trade-off: external definition centralizes both truth and risk. A careless change to a heavily used file ripples into every bound program, and DDS's fixed-format syntax - columns with meanings, a 1970s punch-card accent - intimidates newcomers precisely because its discipline is unforgiving. Modern shops increasingly define with SQL DDL instead, gaining standard tooling while keeping the same external-description philosophy the platform taught them. Picture DDS as a city's land registry: the plots themselves are the physical files, while zoning maps, tax rolls, and utility easements are logical files - separate documents, each a true and useful view of the same ground, none of them a second city. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - define the fact once, and let views multiply honestly. Next, Noah and I hand the estate its third instrument: Query - the report writer generations of operators used to answer questions without writing programs.
