# How Web Apps Fail by Design - Full Explainer Narration Script (Baseline Rework Wave 17)

**Course:** CREST PRACTITIONER SECURITY ANALYST (CPSA) - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw17-cpsa-web.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Show a novice a web application and they see a page. Show a practitioner the same address and they see a stack of cooperating machines, a conversation in a strict protocol, and a set of design decisions - some deliberate, some inherited - each quietly determining where the application can fail. CPSA's web domains teach the second sight, because most web flaws are not gremlins in the code; they are the design, working exactly as built, in a world its builders did not picture.

**[2 - Plain-English definition]** In plain English, the construction comes first: how web servers operate, what virtual hosting means - many sites sharing one machine, separated by name - and what proxies do standing between user and application. Tiered enterprise architectures separate browser, application and data into layers, and each boundary between tiers is a trust decision whether anyone wrote it down or not. HTTP and HTTPS are the conversation's rules: stateless requests, headers that carry identity and intent, encryption that protects the journey but not the destination's judgment. Markup and programming languages, application servers and their defaults, complete the picture of how these systems are actually assembled. Only then does methodology order the testing: understand the architecture, map the structure, and let the flaw families emerge from the design rather than hunting them as trivia. The laboratory runs the full arc on a training web application: discover its structure, grade what you find by impact, and fix the cause - because a practitioner who cannot name the design decision behind a flaw has found a symptom, not a finding.

**[3 - Where you already use it]** You already read buildings this way on a second viewing: the first visit shows you rooms; the second shows you load-bearing walls, the extension that was bolted on, and why the kitchen floods - the design explaining the defects.

**[4 - Honest trade-off]** The honest trade-off: architecture-first is slower to the first finding, and tool-driven hunting finds shallow flaws faster. The syllabus's wager is depth: design-level understanding finds the flaws tools walk past - the authorisation that exists on every page except the one that matters - and grades them by what they actually cost.

**[5 - Sticky analogy]** Picture the application as an iceberg's paperwork: the page is the tip's photograph, the architecture is the survey map - and nobody insures a ship from a photograph.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter teaches systems before symptoms as a house rule. Next, Noah puts the two great operating-system estates side by side - Windows and Unix - and finishes at the database, where web findings cash out.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A page? A stack
- `[0:08-0:12]` Tiers are trust decisions
- `[0:12-0:16]` Second-viewing the house
- `[0:16-0:20]` Depth over first findings
- `[0:20-0:23]` Survey map, not photo
- `[0:23-0:26]` Next: two estates, one audit

## Full script (continuous)

Show a novice a web application and they see a page. Show a practitioner the same address and they see a stack of cooperating machines, a conversation in a strict protocol, and a set of design decisions - some deliberate, some inherited - each quietly determining where the application can fail. CPSA's web domains teach the second sight, because most web flaws are not gremlins in the code; they are the design, working exactly as built, in a world its builders did not picture. In plain English, the construction comes first: how web servers operate, what virtual hosting means - many sites sharing one machine, separated by name - and what proxies do standing between user and application. Tiered enterprise architectures separate browser, application and data into layers, and each boundary between tiers is a trust decision whether anyone wrote it down or not. HTTP and HTTPS are the conversation's rules: stateless requests, headers that carry identity and intent, encryption that protects the journey but not the destination's judgment. Markup and programming languages, application servers and their defaults, complete the picture of how these systems are actually assembled. Only then does methodology order the testing: understand the architecture, map the structure, and let the flaw families emerge from the design rather than hunting them as trivia. The laboratory runs the full arc on a training web application: discover its structure, grade what you find by impact, and fix the cause - because a practitioner who cannot name the design decision behind a flaw has found a symptom, not a finding. You already read buildings this way on a second viewing: the first visit shows you rooms; the second shows you load-bearing walls, the extension that was bolted on, and why the kitchen floods - the design explaining the defects. The honest trade-off: architecture-first is slower to the first finding, and tool-driven hunting finds shallow flaws faster. The syllabus's wager is depth: design-level understanding finds the flaws tools walk past - the authorisation that exists on every page except the one that matters - and grades them by what they actually cost. Picture the application as an iceberg's paperwork: the page is the tip's photograph, the architecture is the survey map - and nobody insures a ship from a photograph. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter teaches systems before symptoms as a house rule. Next, Noah puts the two great operating-system estates side by side - Windows and Unix - and finishes at the database, where web findings cash out.
