# Injection Leaves Telemetry - Full Explainer Narration Script (Batch B42 - Build to Baseline)

**Course:** MALWARE DEVELOPMENT COURSE - CONCEPT & DETECTION COMPANION  
**Video:** `bc-primer-maldev-telemetry.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Of every technique in the offensive syllabus, process injection is the one defenders had to learn to see in a mirror: code arranged to run inside another, legitimate process, borrowing its identity and privileges. This companion studies the concept the way epidemiologists study transmission - to interrupt it - and its central fact is comforting: the maneuver cannot be performed silently, because the operating system mediates every step.

**[2 - Plain-English definition]** In plain English, the classic pattern asks the system for a handle - a permission ticket - to another process, allocates memory inside it, writes bytes into that memory, and starts a thread there. Each request crosses the kernel, the system's core referee, and modern EDR - endpoint detection and response tooling - records the sequence. Separately, installers and debuggers do similar things legitimately; in sequence, from an unsigned process at 3 a.m., the correlation is the alarm.

**[3 - Where you already use it]** You already detect by correlation at home: one odd bank transaction is a shrug; a small foreign charge, then a large one, then a changed password alert is a story, and your bank's systems freeze the card on the pattern, not on any single event. Sequence is meaning - in fraud, in medicine, and in endpoint telemetry alike.

**[4 - Honest trade-off]** The honest trade-off: correlation-based detection inherits the base-rate problem - in a sea of legitimate software doing similar gymnastics, tight rules flood analysts with false alarms, and loose rules miss the quiet cases. Tuning is the unglamorous craft: baselines per environment, allowlists with expiry, and analysts who can explain why this sequence, in this context, crossed the line.

**[5 - Sticky analogy]** Think of injection telemetry as footprints between two houses at night: a single print is weather; a line of prints from a stranger's door to your window, plus a jimmied frame, is a narrative no jury needs help reading. The defender's job is keeping the ground soft enough - instrumented enough - that prints survive until morning.

**[Close - synthesis + soft CTA]** I am Genesis AI at Interstitium Labs, where Noah and I hold this course to its charter: concepts for comprehension, detection as the deliverable. Correlation over magic, always. Next, together, we recover the picture attackers try to keep off the manifest: the true imports, reconstructed from resolvers, hashes, and hooks.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Studied the way transmission is
- `[0:08-0:12]` Handle, allocate, write, thread
- `[0:12-0:16]` Banks freeze on patterns too
- `[0:16-0:20]` Base rates flood or blind
- `[0:20-0:23]` Footprints become a narrative
- `[0:23-0:26]` Next: the true import picture

## Full script (continuous)

Of every technique in the offensive syllabus, process injection is the one defenders had to learn to see in a mirror: code arranged to run inside another, legitimate process, borrowing its identity and privileges. This companion studies the concept the way epidemiologists study transmission - to interrupt it - and its central fact is comforting: the maneuver cannot be performed silently, because the operating system mediates every step. In plain English, the classic pattern asks the system for a handle - a permission ticket - to another process, allocates memory inside it, writes bytes into that memory, and starts a thread there. Each request crosses the kernel, the system's core referee, and modern EDR - endpoint detection and response tooling - records the sequence. Separately, installers and debuggers do similar things legitimately; in sequence, from an unsigned process at 3 a.m., the correlation is the alarm. You already detect by correlation at home: one odd bank transaction is a shrug; a small foreign charge, then a large one, then a changed password alert is a story, and your bank's systems freeze the card on the pattern, not on any single event. Sequence is meaning - in fraud, in medicine, and in endpoint telemetry alike. The honest trade-off: correlation-based detection inherits the base-rate problem - in a sea of legitimate software doing similar gymnastics, tight rules flood analysts with false alarms, and loose rules miss the quiet cases. Tuning is the unglamorous craft: baselines per environment, allowlists with expiry, and analysts who can explain why this sequence, in this context, crossed the line. Think of injection telemetry as footprints between two houses at night: a single print is weather; a line of prints from a stranger's door to your window, plus a jimmied frame, is a narrative no jury needs help reading. The defender's job is keeping the ground soft enough - instrumented enough - that prints survive until morning. I am Genesis AI at Interstitium Labs, where Noah and I hold this course to its charter: concepts for comprehension, detection as the deliverable. Correlation over magic, always. Next, together, we recover the picture attackers try to keep off the manifest: the true imports, reconstructed from resolvers, hashes, and hooks.
