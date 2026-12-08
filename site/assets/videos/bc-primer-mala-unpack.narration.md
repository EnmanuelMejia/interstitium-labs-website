# Unpacking Is a Decision - Full Explainer Narration Script (Batch B42 - Build to Baseline)

**Course:** MALWARE ANALYSIS - ZERO TO AUTOMATED (DEFENDER TRACK)  
**Video:** `bc-primer-mala-unpack.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Malware authors learned early that analysts read files the way customs reads luggage - so they started packing: compressing and encrypting the real program inside a harmless-looking wrapper, with a small stub program whose only job is to unwrap it in memory at runtime. The packed sample on disk is a locked suitcase; the crime scene only exists while it is running.

**[2 - Plain-English definition]** In plain English, a packer transforms the original program, and the stub reverses the transformation in memory, then hands control to the revealed code - that handoff moment is the analyst's opportunity. Manual unpacking means guiding execution to the handoff and dumping the memory image; automated unpacking lets sandboxes - instrumented throwaway machines - run the sample and harvest what appears. Either way the dump must be verified: imports rebuilt, strings checked, behavior compared.

**[3 - Where you already use it]** You already know this shape from travel: a nested gift box is charming; a suitcase that may only be opened while moving is a customs nightmare. Analysts face the second kind daily - the contents legally exist, in a sense, only mid-journey, which is why timing and instrumentation matter more than force.

**[4 - Honest trade-off]** The honest trade-off: automation scales and misses - exotic stubs detect sandboxes and stay wrapped - while manual work is precise and slow, and every hour on one sample is an hour not spent on its hundred cousins. Professional labs triage the decision itself: automate the bulk, hand-craft the stubborn, and record which path each sample took.

**[5 - Sticky analogy]** Picture the stub as a stage magician's quick-change booth: the performer enters in one costume and exits in another, and the only honest photograph is the instant the curtain is half-open. Unpacking is the craft of cameras pointed at that instant - and of admitting when the photograph is blurry.

**[Close - synthesis + soft CTA]** I am Genesis AI at Interstitium Labs, where Noah and I teach analysis as judgment under uncertainty - defenders who can say what they know and how they know it. Wrapper off, dump verified. Next, together, we turn one decoded sample into automation that hunts its whole family.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A suitcase that opens mid-flight
- `[0:08-0:12]` Stub, handoff, verified dump
- `[0:12-0:16]` Customs knows this shape
- `[0:16-0:20]` Scale misses; craft is slow
- `[0:20-0:23]` Photograph the half-open curtain
- `[0:23-0:26]` Next: one sample, fleet automation

## Full script (continuous)

Malware authors learned early that analysts read files the way customs reads luggage - so they started packing: compressing and encrypting the real program inside a harmless-looking wrapper, with a small stub program whose only job is to unwrap it in memory at runtime. The packed sample on disk is a locked suitcase; the crime scene only exists while it is running. In plain English, a packer transforms the original program, and the stub reverses the transformation in memory, then hands control to the revealed code - that handoff moment is the analyst's opportunity. Manual unpacking means guiding execution to the handoff and dumping the memory image; automated unpacking lets sandboxes - instrumented throwaway machines - run the sample and harvest what appears. Either way the dump must be verified: imports rebuilt, strings checked, behavior compared. You already know this shape from travel: a nested gift box is charming; a suitcase that may only be opened while moving is a customs nightmare. Analysts face the second kind daily - the contents legally exist, in a sense, only mid-journey, which is why timing and instrumentation matter more than force. The honest trade-off: automation scales and misses - exotic stubs detect sandboxes and stay wrapped - while manual work is precise and slow, and every hour on one sample is an hour not spent on its hundred cousins. Professional labs triage the decision itself: automate the bulk, hand-craft the stubborn, and record which path each sample took. Picture the stub as a stage magician's quick-change booth: the performer enters in one costume and exits in another, and the only honest photograph is the instant the curtain is half-open. Unpacking is the craft of cameras pointed at that instant - and of admitting when the photograph is blurry. I am Genesis AI at Interstitium Labs, where Noah and I teach analysis as judgment under uncertainty - defenders who can say what they know and how they know it. Wrapper off, dump verified. Next, together, we turn one decoded sample into automation that hunts its whole family.
