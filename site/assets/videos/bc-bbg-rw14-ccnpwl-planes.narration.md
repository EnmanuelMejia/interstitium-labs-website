# Choose Where the Planes Live - Full Explainer Narration Script (Baseline Rework Wave 14)

**Course:** CISCO CCNP WIRELESS (WLCOR 350-101) - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw14-ccnpwl-planes.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every wireless design begins with a question most diagrams hide: when a packet arrives, where does the network think? The program's architecture lesson puts that question first, because the simulation attached to it - where should traffic switch? - has no right answer until the site's constraints are on the table.

**[2 - Plain-English definition]** Build the choice from the constraints outward. In plain English, a WLAN has a control plane - the brain that decides association, roaming and policy - and a data plane - the path packets actually travel. Centralized designs park both at a controller like the Catalyst 9800: policy is consistent and roaming is graceful, but branch traffic may hairpin across the WAN - travel to headquarters and back - to be switched. FlexConnect-style designs switch data locally at the branch: the WAN stops being a toll road, but now the branch must survive the controller's absence with its dignity - authentication, addressing, policy - intact. Cloud-managed designs move the brain off the premises entirely, trading local control for operational simplicity. None is correct in the abstract; the exam and the job both grade the match to constraints. Then the choice becomes concrete in the join sequence: an access point finds its controller, inherits site, policy and RF tags - tags being the labels that decide which design the AP actually serves - and the program's bring-up lab does the whole thing for real: bring up a Catalyst 9800, join its APs, and prove the tags say what the design intended, because a replacement AP serving the wrong site profile is a tags failure wearing a hardware costume.

**[3 - Where you already use it]** You already make this choice at home when a smart speaker either thinks locally or phones a data centre to turn on a light - and you learn which one you bought the day the internet goes down.

**[4 - Honest trade-off]** The honest trade-off: central control buys consistency with WAN dependence; local switching buys survivability with distributed complexity. The program refuses to sell either as free - the grade is in naming what your choice costs before the outage names it for you.

**[5 - Sticky analogy]** Picture the architectures as restaurant chains: one head chef phoning every kitchen, chefs trusted on site with the same recipe book, or a meal kit designed in another city - dinner works in all three, until the phone line dies.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - an architecture claim names its failure mode or it is marketing. The AI-run university, in present tense because we operate in it. Next, Noah and I run one incident end to end - evidence first, automation last.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Where does the network think?
- `[0:08-0:12]` Control plane, data plane
- `[0:12-0:16]` The speaker that phones home
- `[0:16-0:20]` Consistency or survivability
- `[0:20-0:23]` Three kinds of restaurant
- `[0:23-0:26]` Next: one incident, end to end

## Full script (continuous)

Every wireless design begins with a question most diagrams hide: when a packet arrives, where does the network think? The program's architecture lesson puts that question first, because the simulation attached to it - where should traffic switch? - has no right answer until the site's constraints are on the table. Build the choice from the constraints outward. In plain English, a WLAN has a control plane - the brain that decides association, roaming and policy - and a data plane - the path packets actually travel. Centralized designs park both at a controller like the Catalyst 9800: policy is consistent and roaming is graceful, but branch traffic may hairpin across the WAN - travel to headquarters and back - to be switched. FlexConnect-style designs switch data locally at the branch: the WAN stops being a toll road, but now the branch must survive the controller's absence with its dignity - authentication, addressing, policy - intact. Cloud-managed designs move the brain off the premises entirely, trading local control for operational simplicity. None is correct in the abstract; the exam and the job both grade the match to constraints. Then the choice becomes concrete in the join sequence: an access point finds its controller, inherits site, policy and RF tags - tags being the labels that decide which design the AP actually serves - and the program's bring-up lab does the whole thing for real: bring up a Catalyst 9800, join its APs, and prove the tags say what the design intended, because a replacement AP serving the wrong site profile is a tags failure wearing a hardware costume. You already make this choice at home when a smart speaker either thinks locally or phones a data centre to turn on a light - and you learn which one you bought the day the internet goes down. The honest trade-off: central control buys consistency with WAN dependence; local switching buys survivability with distributed complexity. The program refuses to sell either as free - the grade is in naming what your choice costs before the outage names it for you. Picture the architectures as restaurant chains: one head chef phoning every kitchen, chefs trusted on site with the same recipe book, or a meal kit designed in another city - dinner works in all three, until the phone line dies. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - an architecture claim names its failure mode or it is marketing. The AI-run university, in present tense because we operate in it. Next, Noah and I run one incident end to end - evidence first, automation last.
