# Detection Engineering: Alarms With Evidence - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** ALTERED SECURITY CRTM - CERTIFIED RED TEAM MASTER  
**Video:** `bc-primer-rw4-crtm-detection.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ask any security operations team what their hardest problem is and few will say attacks; they will say Tuesday - thousands of alerts, most of them harmless, a few of them the start of the worst week of the year. Detection engineering exists because collecting data was the easy part; knowing what it means is the job.

**[2 - Plain-English definition]** In plain English, detection engineering builds the pipeline that turns telemetry - the stream of log events machines emit - into verdicts. Collect the right events, normalize them into one shared shape, correlate related events across systems, alert only when the combined picture crosses a threshold, and tune the rules as the environment changes. Every alert must carry its evidence, so the analyst judges a case, not a hunch.

**[3 - Where you already use it]** You already depend on this craft daily: your bank's fraud team correlates a card swipe, a strange city, and an unusual amount into one phone call, while a thousand ordinary purchases pass silently. Good detection feels invisible precisely because somebody tuned it until the signal survived and the noise did not.

**[4 - Honest trade-off]** The honest trade-off: sensitivity and sanity fight each other. Tune for every possible signal and the team drowns, learns to ignore alerts, and misses the real one; tune too tight and the quiet attack walks through. There is no finished state - only a maintained balance, reviewed like a budget.

**[5 - Sticky analogy]** Picture detection rules as the smoke detectors in a good kitchen: one that screams at toast teaches everyone to wave a towel and ignore it, and that learned ignoring is the real vulnerability. The craft is placing and tuning the detector until its voice still means something.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - and an alert is a claim that must ship with its evidence. Build detections you can defend line by line. Next, Noah and I close the loop: emulation, run lawfully against your own defences, as a measurement - never as a spectacle.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The hardest problem is Tuesday
- `[0:08-0:12]` Collect, normalize, correlate, alert, tune
- `[0:12-0:16]` The fraud call you have received
- `[0:16-0:20]` Sensitivity and sanity fight
- `[0:20-0:23]` The smoke detector over the toast
- `[0:23-0:26]` Next: emulation as measurement

## Full script (continuous)

Ask any security operations team what their hardest problem is and few will say attacks; they will say Tuesday - thousands of alerts, most of them harmless, a few of them the start of the worst week of the year. Detection engineering exists because collecting data was the easy part; knowing what it means is the job. In plain English, detection engineering builds the pipeline that turns telemetry - the stream of log events machines emit - into verdicts. Collect the right events, normalize them into one shared shape, correlate related events across systems, alert only when the combined picture crosses a threshold, and tune the rules as the environment changes. Every alert must carry its evidence, so the analyst judges a case, not a hunch. You already depend on this craft daily: your bank's fraud team correlates a card swipe, a strange city, and an unusual amount into one phone call, while a thousand ordinary purchases pass silently. Good detection feels invisible precisely because somebody tuned it until the signal survived and the noise did not. The honest trade-off: sensitivity and sanity fight each other. Tune for every possible signal and the team drowns, learns to ignore alerts, and misses the real one; tune too tight and the quiet attack walks through. There is no finished state - only a maintained balance, reviewed like a budget. Picture detection rules as the smoke detectors in a good kitchen: one that screams at toast teaches everyone to wave a towel and ignore it, and that learned ignoring is the real vulnerability. The craft is placing and tuning the detector until its voice still means something. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - and an alert is a claim that must ship with its evidence. Build detections you can defend line by line. Next, Noah and I close the loop: emulation, run lawfully against your own defences, as a measurement - never as a spectacle.
