# No Radio Fixes a Wired Fault - Full Explainer Narration Script (Baseline Rework Wave 13)

**Course:** CISCO CCIE WIRELESS (350-101 WLCOR) - INTERSTITIUM LABS  
**Video:** `bc-primer-rw13-cciewl-wired.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The ticket says wireless is down. The access points have joined the Catalyst 9800, the SSID is broadcasting, clients associate - and then sit there, addressless, going nowhere. This is the program's signature simulation, and its lesson is in the title: the fault was in the wired infrastructure wireless stands on, and no amount of radio tuning touches it.

**[2 - Plain-English definition]** Build it from the wire up, in the order a packet experiences it. First the join: the access point must find and join its controller, inheriting tags that decide which site profile it serves - the companion simulation, a replacement AP serving the wrong site, is a tags failure, not a hardware failure. Then addressing: DHCP must hand the client an address and DNS must resolve names, across VLANs and helpers that are wired configuration wearing a wireless symptom. Then power: PoE budgets decide whether the radio you designed is the radio that actually transmits. Then the path: switching, trunks and the controller's high availability, proved rather than assumed. The program's bring-up lab runs the whole stack as one exercise - 9800 bring-up with tags, HA proof, and a FlexConnect branch - because in the eight-hour practical, these layers are debugged as one system or not at all.

**[3 - Where you already use it]** You already debug in this order whenever the streaming box 'has Wi-Fi' but no picture and the fix turns out to be one unplugged cable behind the cabinet - the visible layer reported the fault; the invisible layer owned it.

**[4 - Honest trade-off]** The honest trade-off: mastering the wired substrate costs study hours a wireless specialist would rather spend on RF - and the program spends them anyway, because expert wireless work is mostly the discipline of not being fooled by the layer that complains loudest.

**[5 - Sticky analogy]** Picture the wireless network as theatre lighting: the audience watches the lit stage, but the show is run from cables, dimmers and power behind the wall - and the electrician, not the actor, fixes the blackout.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a layer claim names the layer that owns the fault. The AI-run university, in present tense because we operate in it. Next, Noah and I put identity where the perimeter actually is.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Joined, associated, addressless
- `[0:08-0:12]` Join, address, power, path
- `[0:12-0:16]` The cable behind the cabinet
- `[0:16-0:20]` Hours spent under the floor
- `[0:20-0:23]` Lighting run from behind the wall
- `[0:23-0:26]` Next: identity is the perimeter

## Full script (continuous)

The ticket says wireless is down. The access points have joined the Catalyst 9800, the SSID is broadcasting, clients associate - and then sit there, addressless, going nowhere. This is the program's signature simulation, and its lesson is in the title: the fault was in the wired infrastructure wireless stands on, and no amount of radio tuning touches it. Build it from the wire up, in the order a packet experiences it. First the join: the access point must find and join its controller, inheriting tags that decide which site profile it serves - the companion simulation, a replacement AP serving the wrong site, is a tags failure, not a hardware failure. Then addressing: DHCP must hand the client an address and DNS must resolve names, across VLANs and helpers that are wired configuration wearing a wireless symptom. Then power: PoE budgets decide whether the radio you designed is the radio that actually transmits. Then the path: switching, trunks and the controller's high availability, proved rather than assumed. The program's bring-up lab runs the whole stack as one exercise - 9800 bring-up with tags, HA proof, and a FlexConnect branch - because in the eight-hour practical, these layers are debugged as one system or not at all. You already debug in this order whenever the streaming box 'has Wi-Fi' but no picture and the fix turns out to be one unplugged cable behind the cabinet - the visible layer reported the fault; the invisible layer owned it. The honest trade-off: mastering the wired substrate costs study hours a wireless specialist would rather spend on RF - and the program spends them anyway, because expert wireless work is mostly the discipline of not being fooled by the layer that complains loudest. Picture the wireless network as theatre lighting: the audience watches the lit stage, but the show is run from cables, dimmers and power behind the wall - and the electrician, not the actor, fixes the blackout. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a layer claim names the layer that owns the fault. The AI-run university, in present tense because we operate in it. Next, Noah and I put identity where the perimeter actually is.
