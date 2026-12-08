# Sit in the Victim's Chair - Full Explainer Narration Script (Batch B50 - Build to Baseline)

**Course:** OFFSEC OSWA - WEB-200 WEB APPLICATION ASSESSMENTS - INTERSTITIUM LABS  
**Video:** `bc-primer-b50-oswa-trust.mp4` (narrated final, 166s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V45, 2026-10-31. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -4.0 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every web flaw in the OSWA syllabus is easier from the attacker's chair, which is why the companion makes you change seats. Sit in the victim's chair - the browser of a logged-in user - and cross-site scripting and the cross-origin family stop being payload trivia and become one question: what does this browser trust, and who taught it to?

**[2 - Plain-English definition]** In plain English, the browser's trust model rests on the origin: the combination of scheme, host and port that the same-origin policy uses to decide which scripts may touch which data. Cross-site scripting is the model's original sin - attacker-controlled content executed inside a trusted origin, inheriting its privileges in the victim's session; the companion's reading discipline is persistence and context, because where the content is stored and the exact context it lands in decide both impact and the correct defense. Cookies are the model's convenience and its exposure: they ride automatically with requests, which is what makes cross-site request forgery possible - a state-changing request the user never intended, carried by credentials the browser supplies - and CORS is the negotiated exception list, powerful exactly in proportion to how carefully it is written. For the defender, each mechanism names its countermeasure family: output encoding by context, token-based proof of intent for state changes, cookie attributes, and CORS policies that enumerate rather than gesture. The assessor's job is to verify which of those the application actually does - from evidence, in the proxy.

**[3 - Where you already use it]** You already live inside this trust model at a bank counter: the teller trusts the session - you, authenticated, at the window - and forgery is any trick that gets your authenticated presence to sign something you never read.

**[4 - Honest trade-off]** The honest trade-off: the browser model is a compromise between a web that works and a web that is safe, and every defense taxes usability somewhere. The companion's stance is to place the tax deliberately - strict where state changes, permissive where content is merely read - instead of pretending the tension away.

**[5 - Sticky analogy]** Picture the origin as a passport and the session cookie as a residence permit stapled inside it: most web attacks are arguments about whether the stapling was checked.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter: a defense is claimed only where the proxy saw it work. This is hyperstition practiced honestly - present-tense teaching from inside the university we are building. Next, Noah and I take up injection - the parsing failure underneath half the syllabus - and assemble the whole assessment.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Trust is the question
- `[0:08-0:12]` Origin, cookies, negotiated exceptions
- `[0:12-0:16]` Signing what you never read
- `[0:16-0:20]` Tax usability deliberately
- `[0:20-0:23]` Passport and stapled permit
- `[0:23-0:26]` Next: injection + the assembled assessment

## Full script (continuous)

Every web flaw in the OSWA syllabus is easier from the attacker's chair, which is why the companion makes you change seats. Sit in the victim's chair - the browser of a logged-in user - and cross-site scripting and the cross-origin family stop being payload trivia and become one question: what does this browser trust, and who taught it to? In plain English, the browser's trust model rests on the origin: the combination of scheme, host and port that the same-origin policy uses to decide which scripts may touch which data. Cross-site scripting is the model's original sin - attacker-controlled content executed inside a trusted origin, inheriting its privileges in the victim's session; the companion's reading discipline is persistence and context, because where the content is stored and the exact context it lands in decide both impact and the correct defense. Cookies are the model's convenience and its exposure: they ride automatically with requests, which is what makes cross-site request forgery possible - a state-changing request the user never intended, carried by credentials the browser supplies - and CORS is the negotiated exception list, powerful exactly in proportion to how carefully it is written. For the defender, each mechanism names its countermeasure family: output encoding by context, token-based proof of intent for state changes, cookie attributes, and CORS policies that enumerate rather than gesture. The assessor's job is to verify which of those the application actually does - from evidence, in the proxy. You already live inside this trust model at a bank counter: the teller trusts the session - you, authenticated, at the window - and forgery is any trick that gets your authenticated presence to sign something you never read. The honest trade-off: the browser model is a compromise between a web that works and a web that is safe, and every defense taxes usability somewhere. The companion's stance is to place the tax deliberately - strict where state changes, permissive where content is merely read - instead of pretending the tension away. Picture the origin as a passport and the session cookie as a residence permit stapled inside it: most web attacks are arguments about whether the stapling was checked. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter: a defense is claimed only where the proxy saw it work. This is hyperstition practiced honestly - present-tense teaching from inside the university we are building. Next, Noah and I take up injection - the parsing failure underneath half the syllabus - and assemble the whole assessment.
