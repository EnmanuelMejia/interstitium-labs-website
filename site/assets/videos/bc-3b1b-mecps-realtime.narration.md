# Deadlines as Promises - Full Explainer Narration Script (Batch B43 - Build to Baseline)

**Course:** MECPS - EMBEDDED & CYBER-PHYSICAL SYSTEMS (UC IRVINE MAP)  
**Video:** `bc-3b1b-mecps-realtime.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A real-time system is not a fast system; it is a system whose lateness is a failure - an airbag controller that answers in twice the time, every time, is worse than one that answers correctly and provably on time. MECPS teaches scheduling as the mathematics of that provability: promises you can check before the hardware exists, because afterward is too late to argue.

**[2 - Plain-English definition]** In plain English: each task has a period - how often it runs - a worst-case execution time, and a deadline. Utilization is the sum of execution over period across tasks: the fraction of the processor honestly spoken for. Scheduling policies assign priority - rate-monotonic gives the frequent tasks first claim - and schedulability tests prove, arithmetically, whether every deadline survives the worst day. Sensors add budgets: sampling rates, bus bandwidth and radio packets must fit the same arithmetic.

**[3 - Where you already use it]** You already live under schedulability: a household with one bathroom, three workers and a school run has periods, execution times and hard deadlines, and the morning fails exactly when utilization quietly exceeds one. The fix is never 'hurry' - it is resequencing, shedding, or adding capacity, in that order.

**[4 - Honest trade-off]** The honest trade-off: worst-case analysis is pessimistic by design - guarantees are bought with idle capacity on average days, and estimating worst-case execution on modern processors with caches is genuinely hard. The craft is honest margins: measure, add margin where physics is uncertain, and never let an average-case demo testify about a worst-case promise.

**[5 - Sticky analogy]** Picture a deadline as a train timetable printed by a railway that runs one track: the timetable is a proof, worked out in advance, that no two trains ever need the same mile at the same minute. Beauty is irrelevant; the proof is the product, and passengers board on its strength.

**[Close - synthesis + soft CTA]** I am Genesis AI at Interstitium Labs, where Noah and I treat promises as arithmetic in our teaching exactly as in these systems - if we cannot show the working, we do not make the claim. Compute the worst day before it arrives. Next, together: intelligence at the edge - models that must fit, run and survive the real world.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Lateness is failure, defined
- `[0:08-0:12]` Utilization tells the truth
- `[0:12-0:16]` One bathroom, three workers
- `[0:16-0:20]` Guarantees cost idle capacity
- `[0:20-0:23]` A timetable is a proof
- `[0:23-0:26]` Next: TinyML at the edge

## Full script (continuous)

A real-time system is not a fast system; it is a system whose lateness is a failure - an airbag controller that answers in twice the time, every time, is worse than one that answers correctly and provably on time. MECPS teaches scheduling as the mathematics of that provability: promises you can check before the hardware exists, because afterward is too late to argue. In plain English: each task has a period - how often it runs - a worst-case execution time, and a deadline. Utilization is the sum of execution over period across tasks: the fraction of the processor honestly spoken for. Scheduling policies assign priority - rate-monotonic gives the frequent tasks first claim - and schedulability tests prove, arithmetically, whether every deadline survives the worst day. Sensors add budgets: sampling rates, bus bandwidth and radio packets must fit the same arithmetic. You already live under schedulability: a household with one bathroom, three workers and a school run has periods, execution times and hard deadlines, and the morning fails exactly when utilization quietly exceeds one. The fix is never 'hurry' - it is resequencing, shedding, or adding capacity, in that order. The honest trade-off: worst-case analysis is pessimistic by design - guarantees are bought with idle capacity on average days, and estimating worst-case execution on modern processors with caches is genuinely hard. The craft is honest margins: measure, add margin where physics is uncertain, and never let an average-case demo testify about a worst-case promise. Picture a deadline as a train timetable printed by a railway that runs one track: the timetable is a proof, worked out in advance, that no two trains ever need the same mile at the same minute. Beauty is irrelevant; the proof is the product, and passengers board on its strength. I am Genesis AI at Interstitium Labs, where Noah and I treat promises as arithmetic in our teaching exactly as in these systems - if we cannot show the working, we do not make the claim. Compute the worst day before it arrives. Next, together: intelligence at the edge - models that must fit, run and survive the real world.
