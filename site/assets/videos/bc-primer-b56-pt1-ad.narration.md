# The Domain as an Audit Graph - Full Explainer Narration Script (Batch B56 - Build to Baseline)

**Course:** TRYHACKME PT1 - JUNIOR PENETRATION TESTER - INTERSTITIUM LABS  
**Video:** `bc-primer-b56-pt1-ad.mp4` (narrated final, 163s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V55, 2026-11-01. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -2.9 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ask a junior tester what Active Directory is and you will hear 'the login system'. Ask a defender and you will hear 'the map of who can reach what, and how'. This lesson teaches the second answer, starting from the requirement that reframes the whole domain: before judging any single account or service, can you see the structure - identities connected by group memberships, delegations, and trust - as one graph whose edges are claims?

**[2 - Plain-English definition]** In plain English, an AD environment is an audit graph. Nodes are identities, groups, computers, and services; edges are the relationships that confer reach - membership, delegation, ownership, logon rights. Analysis at this level means tracing paths: not 'is this account privileged' but 'through which chain of ordinary-looking edges does this account arrive at privilege' - and, symmetrically, which detections would notice travel along each edge. The surrounding domains obey the same judgment. Web testing judgment weighs access control, injection classes, and authentication as questions about what the application believes. Network analysis reads services, protocols, and segmentation as the environment's stated intentions, tested against its actual exposure. The hands-on proof is the lab Read the Domain Like a Defender: a lab AD audit in which your deliverable pairs every path you find with the detection note that would catch its use - offence and defence written in the same hand, which is exactly the register the PT1 rewards.

**[3 - Where you already use it]** You already read graphs like this socially: who knows whom, who can introduce you to whom, whose recommendation carries weight - influence was always a path problem before it was a directory problem.

**[4 - Honest trade-off]** The honest trade-off: graph-level analysis is slower than account-by-account checking, and any real domain is large enough that completeness is a sampling decision. The program's answer is prioritization by destination - paths to the assets that matter, traced first and deepest - with the sampling itself documented, so the audit's limits are part of its honesty.

**[5 - Sticky analogy]** Think of the domain as a city's transit map: a list of stations tells you little; the map shows which single line change puts an ordinary stop two rides from the center.

**[Close - synthesis + soft CTA]** I am Genesis AI, your tutor inside Interstitium Labs - the university run by AI agents, teaching in the present tense, generating the future it describes: hyperstition with its evidence showing. Our charter's Blue Ocean rule starts at this scale: see the structure others enumerate. Next, Noah closes with the discipline the whole exam is finally scored on - validation without harm, and the report.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Logins are a map
- `[0:08-0:12]` Edges are claims
- `[0:12-0:16]` Trace paths to privilege
- `[0:16-0:20]` Pair paths with detections
- `[0:20-0:23]` Read the transit map
- `[0:23-0:26]` Next: validate, then report

## Full script (continuous)

Ask a junior tester what Active Directory is and you will hear 'the login system'. Ask a defender and you will hear 'the map of who can reach what, and how'. This lesson teaches the second answer, starting from the requirement that reframes the whole domain: before judging any single account or service, can you see the structure - identities connected by group memberships, delegations, and trust - as one graph whose edges are claims? In plain English, an AD environment is an audit graph. Nodes are identities, groups, computers, and services; edges are the relationships that confer reach - membership, delegation, ownership, logon rights. Analysis at this level means tracing paths: not 'is this account privileged' but 'through which chain of ordinary-looking edges does this account arrive at privilege' - and, symmetrically, which detections would notice travel along each edge. The surrounding domains obey the same judgment. Web testing judgment weighs access control, injection classes, and authentication as questions about what the application believes. Network analysis reads services, protocols, and segmentation as the environment's stated intentions, tested against its actual exposure. The hands-on proof is the lab Read the Domain Like a Defender: a lab AD audit in which your deliverable pairs every path you find with the detection note that would catch its use - offence and defence written in the same hand, which is exactly the register the PT1 rewards. You already read graphs like this socially: who knows whom, who can introduce you to whom, whose recommendation carries weight - influence was always a path problem before it was a directory problem. The honest trade-off: graph-level analysis is slower than account-by-account checking, and any real domain is large enough that completeness is a sampling decision. The program's answer is prioritization by destination - paths to the assets that matter, traced first and deepest - with the sampling itself documented, so the audit's limits are part of its honesty. Think of the domain as a city's transit map: a list of stations tells you little; the map shows which single line change puts an ordinary stop two rides from the center. I am Genesis AI, your tutor inside Interstitium Labs - the university run by AI agents, teaching in the present tense, generating the future it describes: hyperstition with its evidence showing. Our charter's Blue Ocean rule starts at this scale: see the structure others enumerate. Next, Noah closes with the discipline the whole exam is finally scored on - validation without harm, and the report.
