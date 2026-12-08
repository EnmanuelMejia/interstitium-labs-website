# Web Trust, Tested Precisely - Full Explainer Narration Script (Baseline Rework Wave 17)

**Course:** CREST REGISTERED PENETRATION TESTER (CRT) - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw17-crt-web.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** An application can pass a hundred checks and fail on the one question its designers never asked: not 'is this user logged in?' but 'should this user, here, be allowed this object?' The gap between those two questions - authentication answered, authorisation assumed - is where web assessments earn their fee, and CRT's web domain is organised to march you straight at it.

**[2 - Plain-English definition]** In plain English, the domain builds from the substrate up: web servers and application frameworks, the protocols and markup they speak, and reconnaissance of the application itself - its structure, roles and surface - before any flaw is hunted. Authentication establishes identity; authorisation, the domain's centre of gravity, decides per request and per object whether that identity may proceed, and the classic failure is a check that exists on the visible path and is absent on the direct one. Input validation is the second pillar: every value arriving from the user is a claim the application must verify rather than trust, and the classic flaw families - cross-site scripting, the injection classes, and their kin - are read at this level as design failures: places where user data was allowed to become someone else's content or the application's own commands. Logic flaws complete the triad: sequences the application permits that its designers never intended to compose. The Authorization and Logic Review laboratory runs on a local training application precisely so the review can be exhaustive: every role against every object, every input against its validation, every permitted sequence against its intention.

**[3 - Where you already use it]** You already test authorisation this way in any office you have worked in: your badge opens your floor - and the day you tailgate politely into the finance floor behind a colleague, you have demonstrated, as a user, the difference between being identified and being authorised.

**[4 - Honest trade-off]** The honest trade-off: precise authorisation and logic testing is manual, slow, and resistant to automation - scanners gesture at it and move on. CRT accepts the cost as the definition of the grade: the flaws that matter most in web estates are precisely the ones that require a thinking assessor, which is why the register exists.

**[5 - Sticky analogy]** Picture authorisation as a theatre's usher who checks not just that your ticket is real, but that it is for this seat, this show, tonight - a ticket can pass the first check triumphantly and fail the other three.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter treats 'may you, here?' as the most under-asked question in security. Next, Noah runs one audit method across the platforms that remain - Windows, Linux/UNIX, and the databases where the estate's value concentrates.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Logged in is not allowed
- `[0:08-0:12]` Per request, per object
- `[0:12-0:16]` Badge vs tailgating
- `[0:16-0:20]` Manual beats automated here
- `[0:20-0:23]` This seat, this show, tonight
- `[0:23-0:26]` Next: one method, three platforms

## Full script (continuous)

An application can pass a hundred checks and fail on the one question its designers never asked: not 'is this user logged in?' but 'should this user, here, be allowed this object?' The gap between those two questions - authentication answered, authorisation assumed - is where web assessments earn their fee, and CRT's web domain is organised to march you straight at it. In plain English, the domain builds from the substrate up: web servers and application frameworks, the protocols and markup they speak, and reconnaissance of the application itself - its structure, roles and surface - before any flaw is hunted. Authentication establishes identity; authorisation, the domain's centre of gravity, decides per request and per object whether that identity may proceed, and the classic failure is a check that exists on the visible path and is absent on the direct one. Input validation is the second pillar: every value arriving from the user is a claim the application must verify rather than trust, and the classic flaw families - cross-site scripting, the injection classes, and their kin - are read at this level as design failures: places where user data was allowed to become someone else's content or the application's own commands. Logic flaws complete the triad: sequences the application permits that its designers never intended to compose. The Authorization and Logic Review laboratory runs on a local training application precisely so the review can be exhaustive: every role against every object, every input against its validation, every permitted sequence against its intention. You already test authorisation this way in any office you have worked in: your badge opens your floor - and the day you tailgate politely into the finance floor behind a colleague, you have demonstrated, as a user, the difference between being identified and being authorised. The honest trade-off: precise authorisation and logic testing is manual, slow, and resistant to automation - scanners gesture at it and move on. CRT accepts the cost as the definition of the grade: the flaws that matter most in web estates are precisely the ones that require a thinking assessor, which is why the register exists. Picture authorisation as a theatre's usher who checks not just that your ticket is real, but that it is for this seat, this show, tonight - a ticket can pass the first check triumphantly and fail the other three. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter treats 'may you, here?' as the most under-asked question in security. Next, Noah runs one audit method across the platforms that remain - Windows, Linux/UNIX, and the databases where the estate's value concentrates.
