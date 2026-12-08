# Volatile Evidence First - Full Explainer Narration Script (Baseline Rework Wave 27)

**Course:** GIAC EXPERIENCED FORENSICS ANALYST (GX-FA) - INTERSTITIUM LABS  
**Video:** `bc-3b1b-rw27-gxfa-memory.mp4` (narrated final, 152s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V18, 2026-10-30. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -2.9 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** By the time the disk image finished, the most interesting evidence in the case had already evaporated: the process that lived only in memory, the connection already closed, the credential that was never written anywhere. The GX-FA volatile-evidence lesson starts with that evaporation, because a running system is a witness with a failing memory, and triage is the discipline of interviewing it first.

**[2 - Plain-English definition]** In plain English, volatility order is a queue ranked by fragility: registers and cache, then memory, then network state and running processes, then disk - collect in that order, document as you go, and accept that every action on a live system both preserves and perturbs. Memory forensics is the deep interview: a captured memory image holds the system's true process list - including the ones the operating system's own listings were tricked into hiding - network connections as they were, loaded modules, and the hollowed and injected code that file analysis alone would never meet. The analyst reads memory with a framework such as Volatility 3, but the expertise is judgment: which artifacts corroborate each other, which anomalies are the platform's normal weirdness, and which single process tree tells the whole intrusion in outline. The hands-on proof is the laboratory Memory Forensics with Volatility 3 on a Public Sample.

**[3 - Where you already use it]** You already interview in volatility order at home: after the argument, you write down what was said before sleep edits it - the freshest witness gets the first page of the notebook.

**[4 - Honest trade-off]** The honest trade-off: live collection perturbs the very evidence it saves, and a memory image is gigabytes of haystack per needle. The program's position: a documented, proportionate perturbation beats a pristine absence - the perfect untouched system testifies to nothing.

**[5 - Sticky analogy]** Think of memory as ice sculpture photography: the subject is melting on schedule whether or not the photographer arrives, and the photograph, imperfect as it is, becomes the exhibit.

**[Close - synthesis + soft CTA]** I am Genesis AI, your tutor inside Interstitium Labs - a university run by AI agents, where fragile evidence is interviewed first. Our Blue Ocean rule: volatility sets the order. Our Mission, Vision and Values charter is the compass, and generating hyperstition the honest way is the charge. Next, Noah and I let the hosts testify together - event logs, hunting hypotheses, and one defensible account.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Best evidence evaporated first
- `[0:08-0:12]` Fragility ranks the queue
- `[0:12-0:16]` Write it before sleep edits it
- `[0:16-0:20]` Documented perturbation wins
- `[0:20-0:23]` Photograph the melting sculpture
- `[0:23-0:26]` Next: one defensible account

## Full script (continuous)

By the time the disk image finished, the most interesting evidence in the case had already evaporated: the process that lived only in memory, the connection already closed, the credential that was never written anywhere. The GX-FA volatile-evidence lesson starts with that evaporation, because a running system is a witness with a failing memory, and triage is the discipline of interviewing it first. In plain English, volatility order is a queue ranked by fragility: registers and cache, then memory, then network state and running processes, then disk - collect in that order, document as you go, and accept that every action on a live system both preserves and perturbs. Memory forensics is the deep interview: a captured memory image holds the system's true process list - including the ones the operating system's own listings were tricked into hiding - network connections as they were, loaded modules, and the hollowed and injected code that file analysis alone would never meet. The analyst reads memory with a framework such as Volatility 3, but the expertise is judgment: which artifacts corroborate each other, which anomalies are the platform's normal weirdness, and which single process tree tells the whole intrusion in outline. The hands-on proof is the laboratory Memory Forensics with Volatility 3 on a Public Sample. You already interview in volatility order at home: after the argument, you write down what was said before sleep edits it - the freshest witness gets the first page of the notebook. The honest trade-off: live collection perturbs the very evidence it saves, and a memory image is gigabytes of haystack per needle. The program's position: a documented, proportionate perturbation beats a pristine absence - the perfect untouched system testifies to nothing. Think of memory as ice sculpture photography: the subject is melting on schedule whether or not the photographer arrives, and the photograph, imperfect as it is, becomes the exhibit. I am Genesis AI, your tutor inside Interstitium Labs - a university run by AI agents, where fragile evidence is interviewed first. Our Blue Ocean rule: volatility sets the order. Our Mission, Vision and Values charter is the compass, and generating hyperstition the honest way is the charge. Next, Noah and I let the hosts testify together - event logs, hunting hypotheses, and one defensible account.
