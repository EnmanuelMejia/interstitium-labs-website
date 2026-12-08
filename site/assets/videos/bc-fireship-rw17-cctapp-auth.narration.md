# Auth, Sessions, Boundaries - Full Explainer Narration Script (Baseline Rework Wave 17)

**Course:** CREST CERTIFIED TESTER - APPLICATION (CCT APP) - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw17-cctapp-auth.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every web application makes three promises, usually without noticing it made any of them. It promises to know who you are. It promises to let you do only what you may. And it promises to remember both decisions for exactly as long as your session lasts - and not one request longer. When web applications fail expensively, it is almost always one of those three promises, quietly broken.

**[2 - Plain-English definition]** In plain English, the trio separates cleanly. Authentication is identity: the application establishing who a user is, through passwords, factors, and federated sign-in. Authorisation is permission: given that identity, which objects and actions are allowed - and the discipline that the check must happen on every request, server-side, rather than trusting that the interface simply never offered the button. Sessions are state: the mechanism - typically a token the browser carries - by which the application remembers the first two decisions across requests, and whose theft, fixation, or endless lifetime silently converts into someone else's identity. The syllabus's method is to map before judging: understand the application's structure, its roles, and its trust boundaries - the lines where data passes from less trusted to more trusted hands - and only then test each promise at its boundary. The hands-on moment is the Session and Cookie Audit laboratory: a deliberately vulnerable training application whose cookies and session behaviour you audit attribute by attribute, learning what each flag and lifetime actually defends.

**[3 - Where you already use it]** You already live all three promises at a hotel: the front desk checks your identity once, your key card encodes which floors you may reach, and the card expires at checkout - and a card that opened every room until next year would horrify you in exactly the right way.

**[4 - Honest trade-off]** The honest trade-off: rigorous session discipline costs users convenience - re-authentication, shorter lifetimes, step-up checks at sensitive moments. Testers are taught to argue both sides honestly: security that users route around is a vulnerability with good documentation.

**[5 - Sticky analogy]** Picture the session token as a concert wristband: it proves you were checked at the door, it should tear when removed, and it must never be the kind that still works at next week's show.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter treats identity as the perimeter that actually exists. Next, Noah takes the syllabus's largest failure family - injection - and shows the single root cause hiding under its many interpreters.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Three promises, quietly kept
- `[0:08-0:12]` Identity, permission, state
- `[0:12-0:16]` The hotel key card
- `[0:16-0:20]` Convenience vs discipline
- `[0:20-0:23]` The wristband must expire
- `[0:23-0:26]` Next: one root cause

## Full script (continuous)

Every web application makes three promises, usually without noticing it made any of them. It promises to know who you are. It promises to let you do only what you may. And it promises to remember both decisions for exactly as long as your session lasts - and not one request longer. When web applications fail expensively, it is almost always one of those three promises, quietly broken. In plain English, the trio separates cleanly. Authentication is identity: the application establishing who a user is, through passwords, factors, and federated sign-in. Authorisation is permission: given that identity, which objects and actions are allowed - and the discipline that the check must happen on every request, server-side, rather than trusting that the interface simply never offered the button. Sessions are state: the mechanism - typically a token the browser carries - by which the application remembers the first two decisions across requests, and whose theft, fixation, or endless lifetime silently converts into someone else's identity. The syllabus's method is to map before judging: understand the application's structure, its roles, and its trust boundaries - the lines where data passes from less trusted to more trusted hands - and only then test each promise at its boundary. The hands-on moment is the Session and Cookie Audit laboratory: a deliberately vulnerable training application whose cookies and session behaviour you audit attribute by attribute, learning what each flag and lifetime actually defends. You already live all three promises at a hotel: the front desk checks your identity once, your key card encodes which floors you may reach, and the card expires at checkout - and a card that opened every room until next year would horrify you in exactly the right way. The honest trade-off: rigorous session discipline costs users convenience - re-authentication, shorter lifetimes, step-up checks at sensitive moments. Testers are taught to argue both sides honestly: security that users route around is a vulnerability with good documentation. Picture the session token as a concert wristband: it proves you were checked at the door, it should tear when removed, and it must never be the kind that still works at next week's show. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter treats identity as the perimeter that actually exists. Next, Noah takes the syllabus's largest failure family - injection - and shows the single root cause hiding under its many interpreters.
