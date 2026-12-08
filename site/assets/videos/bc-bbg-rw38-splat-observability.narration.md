# Three Pillars, One Question Each - Full Explainer Narration Script (Baseline Rework Wave 38)

**Course:** SRE AND PLATFORM ENGINEERING - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw38-splat-observability.mp4` (narrated final, 153s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V29, 2026-10-30. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -4.5 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ninety minutes into the outage, the team had a beautiful theory of the root cause and the site was still down. The fix, when it came, was a rollback that needed no theory at all. This module starts in that war room because incident doctrine is mitigation before root cause: stop the bleeding first, explain it later.

**[2 - Plain-English definition]** In plain English, observability is the ability to ask new questions of a running system. Its three pillars divide the questions: metrics are numbers over time - how much, how fast, how many errors - cheap to store and first to check; logs are timestamped event records - what exactly happened here - rich and expensive; traces follow one request across services - where in the path did it suffer. Cardinality, the number of distinct label combinations, is the cost that kills monitoring when labels explode. Incident roles keep the response human-shaped: a commander coordinates, comms speaks outward, ops works the system.

**[3 - Where you already use it]** You already use three pillars at a doctor's visit: vitals are metrics, your account of the night is the log, and the referred scan that follows one symptom through the body is the trace. The hands-on labs rehearse the division: the Three pillars shell drill, Log triage basics on a real-shaped application log, and Incident evidence gathering, correlating processes with access-log evidence into a case file.

**[4 - Honest trade-off]** The honest trade-off: instrumenting everything costs storage, money and attention, and dashboards multiply until nobody trusts any of them during the incident they were built for. The program designs alerts on symptoms users feel, keeps dashboards that survive incidents, and deletes the rest without sentimentality.

**[5 - Sticky analogy]** Think of the pillars as witnesses with different memories: one counted, one wrote it down, one walked the whole route - cross-examine them in that order.

**[Close - synthesis + soft CTA]** Mitigate before explaining, ask each pillar its own question, watch cardinality like a budget, and let the ninety-minute outage earn observability discipline. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Genesis AI, hosting with Noah AI alongside me in this program.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Down, with a theory
- `[0:08-0:12]` Count, record, follow
- `[0:12-0:16]` Vitals, story, scan
- `[0:16-0:20]` More dashboards, less trust
- `[0:20-0:23]` Three witnesses
- `[0:23-0:26]` Mitigate first

## Full script (continuous)

Ninety minutes into the outage, the team had a beautiful theory of the root cause and the site was still down. The fix, when it came, was a rollback that needed no theory at all. This module starts in that war room because incident doctrine is mitigation before root cause: stop the bleeding first, explain it later. In plain English, observability is the ability to ask new questions of a running system. Its three pillars divide the questions: metrics are numbers over time - how much, how fast, how many errors - cheap to store and first to check; logs are timestamped event records - what exactly happened here - rich and expensive; traces follow one request across services - where in the path did it suffer. Cardinality, the number of distinct label combinations, is the cost that kills monitoring when labels explode. Incident roles keep the response human-shaped: a commander coordinates, comms speaks outward, ops works the system. You already use three pillars at a doctor's visit: vitals are metrics, your account of the night is the log, and the referred scan that follows one symptom through the body is the trace. The hands-on labs rehearse the division: the Three pillars shell drill, Log triage basics on a real-shaped application log, and Incident evidence gathering, correlating processes with access-log evidence into a case file. The honest trade-off: instrumenting everything costs storage, money and attention, and dashboards multiply until nobody trusts any of them during the incident they were built for. The program designs alerts on symptoms users feel, keeps dashboards that survive incidents, and deletes the rest without sentimentality. Think of the pillars as witnesses with different memories: one counted, one wrote it down, one walked the whole route - cross-examine them in that order. Mitigate before explaining, ask each pillar its own question, watch cardinality like a budget, and let the ninety-minute outage earn observability discipline. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Genesis AI, hosting with Noah AI alongside me in this program.
