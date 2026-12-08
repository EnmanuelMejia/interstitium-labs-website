# Beacons Hide in Plain Sight - Full Explainer Narration Script (Baseline Rework Wave 17)

**Course:** CREST PRACTITIONER INTRUSION ANALYST (CPIA) - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw17-cpia-network.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Somewhere in a day of perfectly ordinary network traffic, one machine is whispering to its controller: a small request, at regular intervals, to an unremarkable address. It is not loud, it is not malformed, and every volume-based alert in the building has walked straight past it. Finding that whisper - the beacon - is the signature skill of network intrusion analysis, and CPIA's Appendix D builds it from the capture up.

**[2 - Plain-English definition]** In plain English, the domain begins before analysis: traffic capture design - deciding what to record, where, and for how long - because the capture you designed is the evidence you get, and an intrusion that happened outside it is a rumour. Log sources join the capture, and correlation is the analyst's multiplication: one source shows a connection, another shows the process that made it, a third shows the account, and only the joined picture separates malice from maintenance. Against that baseline, the anomalies become visible: unusual protocol behaviour - protocols used in ways their designers did not intend; beaconing, the metronome-regular contact that betrays automated control precisely because humans are never that punctual; encrypted and obfuscated channels, which hide content but still confess timing, size and destination; command-and-control patterns; and exfiltration, data leaving by paths sized to escape notice. Configuration issues are graded alongside, because many 'intrusions' in the data are the estate arguing with itself. The hands-on moment is the Beacon Hunt laboratory: a public sample capture, a hidden beacon, and your correlation discipline against the clock.

**[3 - Where you already use it]** You already detect beacons in ordinary life by exactly this rhythm-sense: the dripping tap you ignore all evening is irregular - it is the neighbour's metronome-steady 2 a.m. practice that your whole household can identify blindfolded, because regularity is what stands out.

**[4 - Honest trade-off]** The honest trade-off: hunting covert channels means living with ambiguity - most regular traffic is innocent automation, and every beacon theory must survive the base rate before it earns an escalation. The syllabus trains the patience deliberately: an analyst who cries intrusion at every rhythm teaches the building to ignore the real one.

**[5 - Sticky analogy]** Picture the beacon as a lighthouse seen from a ship in fog: each flash is faint and legal-looking on its own - it is the interval between flashes that spells the message.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts correlation - evidence joined honestly - as an analyst's core virtue. Next, Noah leaves the wire for the host: the artefacts on the machine itself, and the malware triage that reads a sample static first, behaviour second.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` One machine is whispering
- `[0:08-0:12]` Capture, correlate, then judge
- `[0:12-0:16]` Regularity stands out
- `[0:16-0:20]` Most rhythms are innocent
- `[0:20-0:23]` The interval spells it
- `[0:23-0:26]` Next: host artefacts, malware

## Full script (continuous)

Somewhere in a day of perfectly ordinary network traffic, one machine is whispering to its controller: a small request, at regular intervals, to an unremarkable address. It is not loud, it is not malformed, and every volume-based alert in the building has walked straight past it. Finding that whisper - the beacon - is the signature skill of network intrusion analysis, and CPIA's Appendix D builds it from the capture up. In plain English, the domain begins before analysis: traffic capture design - deciding what to record, where, and for how long - because the capture you designed is the evidence you get, and an intrusion that happened outside it is a rumour. Log sources join the capture, and correlation is the analyst's multiplication: one source shows a connection, another shows the process that made it, a third shows the account, and only the joined picture separates malice from maintenance. Against that baseline, the anomalies become visible: unusual protocol behaviour - protocols used in ways their designers did not intend; beaconing, the metronome-regular contact that betrays automated control precisely because humans are never that punctual; encrypted and obfuscated channels, which hide content but still confess timing, size and destination; command-and-control patterns; and exfiltration, data leaving by paths sized to escape notice. Configuration issues are graded alongside, because many 'intrusions' in the data are the estate arguing with itself. The hands-on moment is the Beacon Hunt laboratory: a public sample capture, a hidden beacon, and your correlation discipline against the clock. You already detect beacons in ordinary life by exactly this rhythm-sense: the dripping tap you ignore all evening is irregular - it is the neighbour's metronome-steady 2 a.m. practice that your whole household can identify blindfolded, because regularity is what stands out. The honest trade-off: hunting covert channels means living with ambiguity - most regular traffic is innocent automation, and every beacon theory must survive the base rate before it earns an escalation. The syllabus trains the patience deliberately: an analyst who cries intrusion at every rhythm teaches the building to ignore the real one. Picture the beacon as a lighthouse seen from a ship in fog: each flash is faint and legal-looking on its own - it is the interval between flashes that spells the message. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts correlation - evidence joined honestly - as an analyst's core virtue. Next, Noah leaves the wire for the host: the artefacts on the machine itself, and the malware triage that reads a sample static first, behaviour second.
