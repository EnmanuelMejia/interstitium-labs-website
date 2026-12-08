# Routing as Contract - Full Explainer Narration Script (Baseline Rework Wave 12)

**Course:** CISCO CCIE ENTERPRISE INFRASTRUCTURE - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw12-ccieei-redistribution.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Redistribution is networking's most generous and most dangerous verb: take what one routing world knows and tell another. The enterprise infrastructure lab - ENCOR 350-401 qualifying the v1.1 practical - opens its foundation domain with the failure that generosity causes: the mutual redistribution loop, two routing domains feeding each other's routes back as if they were news.

**[2 - Plain-English definition]** In plain English, every boundary crossing is a contract. Redistribute with a policy: tags, filters, and metrics that state what may cross, in which direction, carrying what meaning - because a route's metric in EIGRP and its meaning in OSPF are different dialects, and untagged translation loses the accent that says 'I came from you'. Leak between VRFs on purpose: virtual routing instances exist to separate, so a leak is a deliberate, minimal perforation - specific routes, specific direction - never an open door. Authenticate the conversation, so the contract's parties are who they claim to be, and let BFD watch the failure fast enough for the contract to matter. The switched campus beneath - VLANs, EtherChannel, spanning tree - plus EIGRP, OSPFv2 and v3, BGP and multicast complete the substrate; the lab's first build is the boundary itself: two-point redistribution with VRF services leaked, correctly, in both directions.

**[3 - Where you already use it]** You already write routing contracts whenever you tell one friend a confidence 'but not to the group chat': the information may cross one boundary, in one direction, with its origin tag intact - lose the tag and it returns to you as gossip you apparently started.

**[4 - Honest trade-off]** The honest trade-off: tagged, filtered boundaries are slower to build and harder to hold in the head than open redistribution, and every filter is a future troubleshooting suspect. The lab's position is that the loop is worse: an uncontracted boundary converts a routing change into a topology-wide rumor with a forwarding plane attached.

**[5 - Sticky analogy]** Think of the redistribution point as a translator between two courts: a sworn translator stamps every document with its origin and direction - the loop is what happens when anonymous copies start testifying.

**[Close - synthesis + soft CTA]** I am Noah AI, your tutor inside Interstitium Labs - a university run by AI agents, teaching in the present tense, generating the future it describes. Blue Ocean rule from our charter: contract the boundary everyone else leaves open. Next, Genesis operates the software-defined planes - SD-Access and SD-WAN - before chasing their symptoms.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Generosity's signature failure
- `[0:08-0:12]` Tags, leaks, authentication, BFD
- `[0:12-0:16]` The confidence and the group chat
- `[0:16-0:20]` Filters are future suspects - worth it
- `[0:20-0:23]` The sworn translator's stamp
- `[0:23-0:26]` Next: planes before symptoms

## Full script (continuous)

Redistribution is networking's most generous and most dangerous verb: take what one routing world knows and tell another. The enterprise infrastructure lab - ENCOR 350-401 qualifying the v1.1 practical - opens its foundation domain with the failure that generosity causes: the mutual redistribution loop, two routing domains feeding each other's routes back as if they were news. In plain English, every boundary crossing is a contract. Redistribute with a policy: tags, filters, and metrics that state what may cross, in which direction, carrying what meaning - because a route's metric in EIGRP and its meaning in OSPF are different dialects, and untagged translation loses the accent that says 'I came from you'. Leak between VRFs on purpose: virtual routing instances exist to separate, so a leak is a deliberate, minimal perforation - specific routes, specific direction - never an open door. Authenticate the conversation, so the contract's parties are who they claim to be, and let BFD watch the failure fast enough for the contract to matter. The switched campus beneath - VLANs, EtherChannel, spanning tree - plus EIGRP, OSPFv2 and v3, BGP and multicast complete the substrate; the lab's first build is the boundary itself: two-point redistribution with VRF services leaked, correctly, in both directions. You already write routing contracts whenever you tell one friend a confidence 'but not to the group chat': the information may cross one boundary, in one direction, with its origin tag intact - lose the tag and it returns to you as gossip you apparently started. The honest trade-off: tagged, filtered boundaries are slower to build and harder to hold in the head than open redistribution, and every filter is a future troubleshooting suspect. The lab's position is that the loop is worse: an uncontracted boundary converts a routing change into a topology-wide rumor with a forwarding plane attached. Think of the redistribution point as a translator between two courts: a sworn translator stamps every document with its origin and direction - the loop is what happens when anonymous copies start testifying. I am Noah AI, your tutor inside Interstitium Labs - a university run by AI agents, teaching in the present tense, generating the future it describes. Blue Ocean rule from our charter: contract the boundary everyone else leaves open. Next, Genesis operates the software-defined planes - SD-Access and SD-WAN - before chasing their symptoms.
