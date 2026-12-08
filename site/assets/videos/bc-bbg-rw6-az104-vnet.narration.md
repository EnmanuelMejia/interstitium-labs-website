# VNets: Streets Before Houses - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AZURE ADMINISTRATOR AZ-104 - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw6-az104-vnet.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A virtual network's address range is chosen in a quiet minute during setup - and defended in arguments for years afterward, when two networks that must connect discover they chose overlapping addresses and cannot. Network design is the exam topic where five early minutes of arithmetic save fifty later hours of apology.

**[2 - Plain-English definition]** In plain English, a virtual network - VNet - is your private address space in Azure, written in CIDR notation like 10.0.0.0/16, which simply means a fixed block of IP addresses reserved for you. Subnets carve that block into neighborhoods - web, application, data - each with its own security group: a network security group, or NSG, is a list of allow and deny rules for traffic in and out. VNet peering connects two networks so their resources talk privately, but peering refuses overlapping address spaces - which is why the first choice matters.

**[3 - Where you already use it]** You already plan this way in a spreadsheet or a kitchen: the total counter space is fixed on day one, and where the knives, stove, and sink land determines whether cooking flows or collides for a decade. Houses and kitchens forgive slowly; networks, not at all.

**[4 - Honest trade-off]** The honest trade-off: generous address space wastes nothing tangible but can sprawl into ungoverned corners, while tight space forces renumbering pain when the design succeeds and grows. NSGs at every subnet also multiply rules to audit. The AZ-104 pattern is deliberate sizing with documented headroom, subnets aligned to security boundaries rather than org charts, and rule reviews that prune the temporary allows everyone forgot.

**[5 - Sticky analogy]** Picture the VNet as a new town's plat map: streets and lot lines drawn once, utilities zoned, and the map filed at the county office. Every later building thanks or curses that single afternoon of surveying.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - an address plan is a claim about your future growth; survey it honestly. Next, Noah and I close the administrator's set with governance: rules that enforce themselves.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Overlapping ranges, years of argument
- `[0:08-0:12]` One block, carved with intent
- `[0:12-0:16]` Counter space decided once
- `[0:16-0:20]` Tight forces renumbering; loose sprawls
- `[0:20-0:23]` The town plat map
- `[0:23-0:26]` Next: rules that enforce themselves

## Full script (continuous)

A virtual network's address range is chosen in a quiet minute during setup - and defended in arguments for years afterward, when two networks that must connect discover they chose overlapping addresses and cannot. Network design is the exam topic where five early minutes of arithmetic save fifty later hours of apology. In plain English, a virtual network - VNet - is your private address space in Azure, written in CIDR notation like 10.0.0.0/16, which simply means a fixed block of IP addresses reserved for you. Subnets carve that block into neighborhoods - web, application, data - each with its own security group: a network security group, or NSG, is a list of allow and deny rules for traffic in and out. VNet peering connects two networks so their resources talk privately, but peering refuses overlapping address spaces - which is why the first choice matters. You already plan this way in a spreadsheet or a kitchen: the total counter space is fixed on day one, and where the knives, stove, and sink land determines whether cooking flows or collides for a decade. Houses and kitchens forgive slowly; networks, not at all. The honest trade-off: generous address space wastes nothing tangible but can sprawl into ungoverned corners, while tight space forces renumbering pain when the design succeeds and grows. NSGs at every subnet also multiply rules to audit. The AZ-104 pattern is deliberate sizing with documented headroom, subnets aligned to security boundaries rather than org charts, and rule reviews that prune the temporary allows everyone forgot. Picture the VNet as a new town's plat map: streets and lot lines drawn once, utilities zoned, and the map filed at the county office. Every later building thanks or curses that single afternoon of surveying. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - an address plan is a claim about your future growth; survey it honestly. Next, Noah and I close the administrator's set with governance: rules that enforce themselves.
