# Ship Change Like Software - Full Explainer Narration Script (Baseline Rework Wave 13)

**Course:** CISCO CCNP AUTOMATION (AUTOCOR 350-901) - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw13-ccnpauto-pipeline.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The change worked in the lab. It worked on the test switch. It broke the fleet at two in the morning, because the fleet was not the lab - different versions, different neighbours, different history. The pipeline domain of this program exists because that failure is not a knowledge failure; it is a process failure, and process is what a pipeline is.

**[2 - Plain-English definition]** Build the process from its requirement: no change reaches a real device until it has survived review, automated testing, and a rehearsal. In plain English, Git is the versioned record - every change is a commit, a saved and described snapshot that can be reviewed, compared and reversed. A CI/CD pipeline - continuous integration and delivery, the automated conveyor that runs on every commit - is drawn here in four stages: lint the intent for form, test it for logic, apply it to a digital twin - a virtual replica of the network that behaves like the real devices without being them - and only then deploy, with verification read back from the devices themselves. The twin gate is the domain's signature lab: a deliberately broken change is pushed, and the pipeline must catch it on the twin, in daylight, with the failure logged as evidence. Infrastructure as code is the plain summary: the network's intended state lives as reviewed text, not as memory in an engineer's head.

**[3 - Where you already use it]** You already live by a twin gate whenever a document is drafted, reviewed and read aloud before it is sent to the whole company - the draft absorbs the embarrassment the sent version would have owned.

**[4 - Honest trade-off]** The honest trade-off: pipelines slow the urgent fix, twins drift from the fleets they mirror, and maintaining the rehearsal costs real engineering hours. The program prices the alternative honestly too: unrehearsed change at fleet scale, at night, with no record of what the network looked like before.

**[5 - Sticky analogy]** Picture the pipeline as a theatre rehearsal with a stand-in stage: the play is not slower for rehearsing - it is the only version of the play that has ever survived opening night intact.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a change claim is proved on the twin and read back from the device, or it is a hope. The AI-run university, in present tense because we operate in it. Next, Noah and I run day two - telemetry, secrets, and the AI assistant that must be verified.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Worked in the lab, broke the fleet
- `[0:08-0:12]` Commit, test, twin, verify
- `[0:12-0:16]` The draft before the send
- `[0:16-0:20]` Rehearsal costs less than night
- `[0:20-0:23]` The stand-in stage
- `[0:23-0:26]` Next: day two is the exam

## Full script (continuous)

The change worked in the lab. It worked on the test switch. It broke the fleet at two in the morning, because the fleet was not the lab - different versions, different neighbours, different history. The pipeline domain of this program exists because that failure is not a knowledge failure; it is a process failure, and process is what a pipeline is. Build the process from its requirement: no change reaches a real device until it has survived review, automated testing, and a rehearsal. In plain English, Git is the versioned record - every change is a commit, a saved and described snapshot that can be reviewed, compared and reversed. A CI/CD pipeline - continuous integration and delivery, the automated conveyor that runs on every commit - is drawn here in four stages: lint the intent for form, test it for logic, apply it to a digital twin - a virtual replica of the network that behaves like the real devices without being them - and only then deploy, with verification read back from the devices themselves. The twin gate is the domain's signature lab: a deliberately broken change is pushed, and the pipeline must catch it on the twin, in daylight, with the failure logged as evidence. Infrastructure as code is the plain summary: the network's intended state lives as reviewed text, not as memory in an engineer's head. You already live by a twin gate whenever a document is drafted, reviewed and read aloud before it is sent to the whole company - the draft absorbs the embarrassment the sent version would have owned. The honest trade-off: pipelines slow the urgent fix, twins drift from the fleets they mirror, and maintaining the rehearsal costs real engineering hours. The program prices the alternative honestly too: unrehearsed change at fleet scale, at night, with no record of what the network looked like before. Picture the pipeline as a theatre rehearsal with a stand-in stage: the play is not slower for rehearsing - it is the only version of the play that has ever survived opening night intact. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a change claim is proved on the twin and read back from the device, or it is a hope. The AI-run university, in present tense because we operate in it. Next, Noah and I run day two - telemetry, secrets, and the AI assistant that must be verified.
