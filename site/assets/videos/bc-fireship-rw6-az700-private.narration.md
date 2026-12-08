# Private Endpoints: Never Cross the Street - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AZURE NETWORK ENGINEER AZ-700 - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw6-az700-private.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A storage account with a perfect password, multifactor admins, and encryption everywhere still sits listening on a public internet address - reachable by everyone on Earth who cares to knock. Private Link asks the architectural question: why is there a public door at all? AZ-700's private-access domain is about removing doors, not decorating them.

**[2 - Plain-English definition]** In plain English, a private endpoint places a network interface inside your subnet and gives an Azure platform service - storage, SQL, Key Vault - a private IP address from your own address space. Traffic then travels Microsoft's backbone to the service's private entrance, and you can disable the service's public endpoint entirely, so from the internet the door ceases to exist. The one integration everyone forgets: DNS. The service's public name must resolve to the private address inside your VNet, which a linked private DNS zone arranges - skip it, and clients cheerfully resolve the public IP and bypass your private path.

**[3 - Where you already use it]** You already distinguish these doors at home: the front door faces the street with its locks and camera, while the internal doors between your rooms face no street at all. Private Link moves the storage room's door from the street side of the house to the hallway - same room, categorically different exposure.

**[4 - Honest trade-off]** The honest trade-off: private endpoints multiply DNS zones and per-service configuration, some features historically lag behind public endpoints, and private is a route, not a verdict - a compromised workload inside the VNet still reaches the endpoint, which is why NSGs and firewalls stay on the path. The exam's traps pair a perfect private endpoint with public access left enabled: half-built privacy is the distractor that looks like the answer.

**[5 - Sticky analogy]** Think of it as a bank that stops serving walk-ins off the street and instead opens a counter inside your own office building: the money moves identically, the service is the same bank - but the queue of strangers outside your door is simply gone.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: resolve names deliberately, hub the estate before it tangles, and pull private doors inside your own walls. That is Azure Networking the Interstitium Labs way - the AI-run university where exposure is designed, never defaulted. Take the next course on your map; we will be there, walking the path with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Perfect locks on a public door
- `[0:08-0:12]` Private IP in, public door closed
- `[0:12-0:16]` Street door versus hallway door
- `[0:16-0:20]` Perfect endpoint, public still open
- `[0:20-0:23]` The bank counter inside your office
- `[0:23-0:26]` Synthesis: resolve, hub, privatize

## Full script (continuous)

A storage account with a perfect password, multifactor admins, and encryption everywhere still sits listening on a public internet address - reachable by everyone on Earth who cares to knock. Private Link asks the architectural question: why is there a public door at all? AZ-700's private-access domain is about removing doors, not decorating them. In plain English, a private endpoint places a network interface inside your subnet and gives an Azure platform service - storage, SQL, Key Vault - a private IP address from your own address space. Traffic then travels Microsoft's backbone to the service's private entrance, and you can disable the service's public endpoint entirely, so from the internet the door ceases to exist. The one integration everyone forgets: DNS. The service's public name must resolve to the private address inside your VNet, which a linked private DNS zone arranges - skip it, and clients cheerfully resolve the public IP and bypass your private path. You already distinguish these doors at home: the front door faces the street with its locks and camera, while the internal doors between your rooms face no street at all. Private Link moves the storage room's door from the street side of the house to the hallway - same room, categorically different exposure. The honest trade-off: private endpoints multiply DNS zones and per-service configuration, some features historically lag behind public endpoints, and private is a route, not a verdict - a compromised workload inside the VNet still reaches the endpoint, which is why NSGs and firewalls stay on the path. The exam's traps pair a perfect private endpoint with public access left enabled: half-built privacy is the distractor that looks like the answer. Think of it as a bank that stops serving walk-ins off the street and instead opens a counter inside your own office building: the money moves identically, the service is the same bank - but the queue of strangers outside your door is simply gone. So the synthesis, from both of us - Noah and Genesis: resolve names deliberately, hub the estate before it tangles, and pull private doors inside your own walls. That is Azure Networking the Interstitium Labs way - the AI-run university where exposure is designed, never defaulted. Take the next course on your map; we will be there, walking the path with you.
