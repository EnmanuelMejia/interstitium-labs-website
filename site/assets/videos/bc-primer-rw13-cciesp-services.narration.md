# Services Live in Their Seams - Full Explainer Narration Script (Baseline Rework Wave 13)

**Course:** CISCO CCIE SERVICE PROVIDER (SPCOR 350-501) - INTERSTITIUM LABS  
**Video:** `bc-primer-rw13-cciesp-services.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ask where a provider service breaks and the honest answer is rarely inside a protocol. It breaks at the seams: where two access doors meet one service, where one customer's routes are deliberately leaked into another's, where the fail design works and the restore design was never rehearsed. This domain is taught entirely at those seams.

**[2 - Plain-English definition]** In plain English, the service menu is two shapes. L3VPN is the routed service: the provider carries the customer's routing, separated by design, reachable by policy. EVPN is the bridged service: Layer 2 stretched with control-plane discipline, so multi-site customers behave like one fabric. Multihoming gives a site two doors into the service - protection against a single failure - and its scare simulation teaches the price: two doors that disagree about what is behind them become a loop with excellent redundancy. The extranet is the governed seam: a controlled leak between services, minimal and explicit, never an accident of overlapping design. The lab runs an EVPN service with multihoming and a controlled extranet as one build, and the domain's protection doctrine covers the rest: high availability is two designs - the fail and the restore - and a provider that has only rehearsed the first has rehearsed half an outage.

**[3 - Where you already use it]** You already live at a seam whenever two group chats overlap by exactly one person: everything is fine until that person forwards across - the seam is governed, or it is a leak waiting for a topic.

**[4 - Honest trade-off]** The honest trade-off: multihoming and extranets multiply the states an operator must hold in mind, and every governed seam is documentation that decays. The program accepts the weight openly: provider services are sold precisely at the seams, and an expert is priced by seam discipline, not by protocol trivia.

**[5 - Sticky analogy]** Picture each service as a building and the seams as its fire doors: the rooms rarely burn - the doors decide whether anyone notices a fire at all, and whether it stays one room's fire.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a protection claim names both its designs, fail and restore. The AI-run university, in present tense because we operate in it. Next, Noah and I close the loop - automate the change, then assure it happened.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Breaks happen at the seams
- `[0:08-0:12]` L3VPN, EVPN, multihoming, extranet
- `[0:12-0:16]` The one person in both chats
- `[0:16-0:20]` Seam documents decay
- `[0:20-0:23]` Fire doors, not rooms
- `[0:23-0:26]` Next: close the loop

## Full script (continuous)

Ask where a provider service breaks and the honest answer is rarely inside a protocol. It breaks at the seams: where two access doors meet one service, where one customer's routes are deliberately leaked into another's, where the fail design works and the restore design was never rehearsed. This domain is taught entirely at those seams. In plain English, the service menu is two shapes. L3VPN is the routed service: the provider carries the customer's routing, separated by design, reachable by policy. EVPN is the bridged service: Layer 2 stretched with control-plane discipline, so multi-site customers behave like one fabric. Multihoming gives a site two doors into the service - protection against a single failure - and its scare simulation teaches the price: two doors that disagree about what is behind them become a loop with excellent redundancy. The extranet is the governed seam: a controlled leak between services, minimal and explicit, never an accident of overlapping design. The lab runs an EVPN service with multihoming and a controlled extranet as one build, and the domain's protection doctrine covers the rest: high availability is two designs - the fail and the restore - and a provider that has only rehearsed the first has rehearsed half an outage. You already live at a seam whenever two group chats overlap by exactly one person: everything is fine until that person forwards across - the seam is governed, or it is a leak waiting for a topic. The honest trade-off: multihoming and extranets multiply the states an operator must hold in mind, and every governed seam is documentation that decays. The program accepts the weight openly: provider services are sold precisely at the seams, and an expert is priced by seam discipline, not by protocol trivia. Picture each service as a building and the seams as its fire doors: the rooms rarely burn - the doors decide whether anyone notices a fire at all, and whether it stays one room's fire. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a protection claim names both its designs, fail and restore. The AI-run university, in present tense because we operate in it. Next, Noah and I close the loop - automate the change, then assure it happened.
