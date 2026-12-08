# Real-Time Means Worst-Case - Full Explainer Narration Script (Baseline Rework Wave 22)

**Course:** EMBEDDED SYSTEMS ENGINEERING MS - INTERSTITIUM LABS  
**Video:** `bc-3b1b-rw22-ese-realtime.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The demo runs the task set at ninety percent average load and it is flawless - until the one period where every task releases together, the interrupt storm arrives, and the deadline that mattered passes silently. Average-case thinking built that failure. Real-time engineering begins the moment you stop asking how fast the system usually is.

**[2 - Plain-English definition]** In plain English, real-time means worst-case: a deadline is a promise about the worst day, not the average one. Scheduling theory gives the promise mathematics. Rate-monotonic scheduling assigns priority by period - the shorter the period, the higher the priority - with a utilization bound you can test on paper. Earliest-deadline-first schedules dynamically by urgency and can use the processor fully, at the price of harder overload behavior. Schedulability analysis is the discipline of proving, before deployment, that every task's worst-case execution time - its WCET, measured and bounded, not hoped - fits inside its deadline under the chosen policy, with interrupt latency and blocking counted as citizens, not rounding errors. Priority inversion gets its remedies: priority inheritance and ceiling protocols that bound the blocking a shared resource can cause. The hands-on proof is the Schedulability Lab: Analyze, Then Break, a Task Set - prove a set schedulable, then change one parameter until the proof fails, and find the exact task that pays.

**[3 - Where you already use it]** You already keep worst-case promises in ordinary life: you leave for the airport by the worst plausible traffic, not the average - because the flight, like a deadline, does not grade on a curve.

**[4 - Honest trade-off]** The honest trade-off: worst-case design leaves visible performance unspent - utilization you paid for sits idle almost always. The program's position is the field's: in a real-time system, the idle margin is not waste; it is the product.

**[5 - Sticky analogy]** Think of schedulability as a bridge rating: nobody celebrates that it holds the average car - the number on the sign is a promise about the heaviest truck on the worst day.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats a kept deadline as a kept word: analysis is how an engineer signs a promise they have actually read. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the degree together: interfaces as contracts, thinking in hardware, and the capstone integration.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Flawless, until the worst period
- `[0:08-0:12]` Periods, deadlines, worst case
- `[0:12-0:16]` Airport by worst traffic
- `[0:16-0:20]` Idle margin is the product
- `[0:20-0:23]` The bridge rating promise
- `[0:23-0:26]` Next: interfaces and the capstone

## Full script (continuous)

The demo runs the task set at ninety percent average load and it is flawless - until the one period where every task releases together, the interrupt storm arrives, and the deadline that mattered passes silently. Average-case thinking built that failure. Real-time engineering begins the moment you stop asking how fast the system usually is. In plain English, real-time means worst-case: a deadline is a promise about the worst day, not the average one. Scheduling theory gives the promise mathematics. Rate-monotonic scheduling assigns priority by period - the shorter the period, the higher the priority - with a utilization bound you can test on paper. Earliest-deadline-first schedules dynamically by urgency and can use the processor fully, at the price of harder overload behavior. Schedulability analysis is the discipline of proving, before deployment, that every task's worst-case execution time - its WCET, measured and bounded, not hoped - fits inside its deadline under the chosen policy, with interrupt latency and blocking counted as citizens, not rounding errors. Priority inversion gets its remedies: priority inheritance and ceiling protocols that bound the blocking a shared resource can cause. The hands-on proof is the Schedulability Lab: Analyze, Then Break, a Task Set - prove a set schedulable, then change one parameter until the proof fails, and find the exact task that pays. You already keep worst-case promises in ordinary life: you leave for the airport by the worst plausible traffic, not the average - because the flight, like a deadline, does not grade on a curve. The honest trade-off: worst-case design leaves visible performance unspent - utilization you paid for sits idle almost always. The program's position is the field's: in a real-time system, the idle margin is not waste; it is the product. Think of schedulability as a bridge rating: nobody celebrates that it holds the average car - the number on the sign is a promise about the heaviest truck on the worst day. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats a kept deadline as a kept word: analysis is how an engineer signs a promise they have actually read. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the degree together: interfaces as contracts, thinking in hardware, and the capstone integration.
