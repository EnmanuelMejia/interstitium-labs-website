# Systems Are Layers All the Way Down - Full Explainer Narration Script (Baseline Rework Wave 7)

**Course:** BS/BA COMPUTER SCIENCE (MIAMI UNIVERSITY) - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw7-bsbacs-systems.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** There is a law of software, coined by a networking pioneer, that all non-trivial abstractions leak: the tidy model hides the machinery until the machinery matters, usually at 3 a.m. Miami's shared CSE core is organized as a guided descent through those layers - algorithms, languages, operating systems, networks, architecture - so that when an abstraction leaks on a graduate, it leaks onto prepared ground.

**[2 - Plain-English definition]** In plain English, each layer is a promise with fine print. Data structures promise efficient storage and retrieval, priced in the mathematics of their operations. Programming languages promise a machine model - memory, types, concurrency - that the real machine honors approximately. Operating systems are the referees: they schedule processes, ration memory, and enforce the permissions that keep programs from each other's throats. Networks promise delivery across machines that fail independently. Architecture is the ground truth underneath: processors, caches, and the physical costs - a trip to main memory costs roughly a hundred times a trip to cache - that explain why two algorithms with identical theory perform like different species. The core teaches the layers in dependency order precisely so their leaks can be traced downward, course by course, to the layer actually responsible.

**[3 - Where you already use it]** You already debug across layers in a house: a cold room might be the thermostat (the app), the furnace (the service), the ductwork (the network), or the insulation (the architecture) - and the homeowner who knows the stack checks in an order, while the one who knows only the thermostat replaces it three times.

**[4 - Honest trade-off]** The honest trade-off: layers teaching is breadth with a depth tax - no single course in the core makes a specialist, and students itching for one layer must tolerate the tour of all. Senior design, the core's capstone, is where the tax is repaid: a real system, built in teams, where a symptom can live in any layer and the grade depends on finding the right one.

**[5 - Sticky analogy]** Picture the stack as a city's: zoning over plumbing over geology. The citizen lives in the zoning; the engineer the city calls at 3 a.m. is the one who knows the water table - and can prove which layer the flood is actually in.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - 'it's a network problem' is a claim until the layer is proven. Next, Noah and I draw the fork the two degrees are famous for: the BS's depth against the BA's paired breadth, both ending at senior design.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Abstractions leak at 3 a.m.
- `[0:08-0:12]` Plan, spellings, referees, ground truth
- `[0:12-0:16]` Thermostat, furnace, ducts, insulation
- `[0:16-0:20]` Breadth's depth tax; capstone repays
- `[0:20-0:23]` Zoning, plumbing, geology
- `[0:23-0:26]` Next: the fork

## Full script (continuous)

There is a law of software, coined by a networking pioneer, that all non-trivial abstractions leak: the tidy model hides the machinery until the machinery matters, usually at 3 a.m. Miami's shared CSE core is organized as a guided descent through those layers - algorithms, languages, operating systems, networks, architecture - so that when an abstraction leaks on a graduate, it leaks onto prepared ground. In plain English, each layer is a promise with fine print. Data structures promise efficient storage and retrieval, priced in the mathematics of their operations. Programming languages promise a machine model - memory, types, concurrency - that the real machine honors approximately. Operating systems are the referees: they schedule processes, ration memory, and enforce the permissions that keep programs from each other's throats. Networks promise delivery across machines that fail independently. Architecture is the ground truth underneath: processors, caches, and the physical costs - a trip to main memory costs roughly a hundred times a trip to cache - that explain why two algorithms with identical theory perform like different species. The core teaches the layers in dependency order precisely so their leaks can be traced downward, course by course, to the layer actually responsible. You already debug across layers in a house: a cold room might be the thermostat (the app), the furnace (the service), the ductwork (the network), or the insulation (the architecture) - and the homeowner who knows the stack checks in an order, while the one who knows only the thermostat replaces it three times. The honest trade-off: layers teaching is breadth with a depth tax - no single course in the core makes a specialist, and students itching for one layer must tolerate the tour of all. Senior design, the core's capstone, is where the tax is repaid: a real system, built in teams, where a symptom can live in any layer and the grade depends on finding the right one. Picture the stack as a city's: zoning over plumbing over geology. The citizen lives in the zoning; the engineer the city calls at 3 a.m. is the one who knows the water table - and can prove which layer the flood is actually in. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - 'it's a network problem' is a claim until the layer is proven. Next, Noah and I draw the fork the two degrees are famous for: the BS's depth against the BA's paired breadth, both ending at senior design.
