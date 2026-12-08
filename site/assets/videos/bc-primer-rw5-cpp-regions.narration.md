# Regions and AZs, Read Strategically - Full Explainer Narration Script (Baseline Rework Wave 5)

**Course:** AWS CLOUD PRACTITIONER PLUS - MIGRATION & STRATEGY  
**Video:** `bc-primer-rw5-cpp-regions.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Beginners pick a region the way they pick a cloud icon - whichever is first, cheapest, or closest to headquarters. Strategists know the region choice is the one decision a migration makes that is nearly impossible to unmake: data has gravity, services accumulate around it, and a region picked in an afternoon is defended in meetings for a decade. The Plus track teaches the choice as the four-question audit it actually is.

**[2 - Plain-English definition]** In plain English: first, latency - users experience distance as delay, so workloads belong near their users or their data partners. Second, residency and compliance - regulations may pin data to a country or bloc, a legal constraint no discount overrides. Third, service availability - not every AWS service exists in every region on day one, so the architecture's shopping list must check the regional menu. Fourth, resilience and cost - every production deployment spans at least two Availability Zones, isolated facilities inside the region, and pricing varies by region enough to matter at scale.

**[3 - Where you already use it]** You already run this audit when a company opens an office: customers nearby, labor and data law acceptable, suppliers present, a building whose failure would not close the firm. Nobody signs a ten-year lease because the landlord was the first search result - the region decision deserves the same adult process, because it is one.

**[4 - Honest trade-off]** The honest trade-off: concentrating in one region simplifies operations and consistency, and paints a target on one geography; spreading across regions buys resilience and residency coverage with replication complexity and egress bills. The strategist's answer is workload-specific - a global user base and strict residency may force the spread for one system while the internal tool next door happily lives and dies in a single region.

**[5 - Sticky analogy]** Picture the four questions as a pilot's weather briefing before a long flight: destination conditions, legal airspace, alternates stocked and legal to use, fuel priced honestly. Skipping the briefing does not make the flight shorter; it makes the surprises lonelier at altitude.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - 'global scale' is a claim your region design either funds or exposes. Next, Noah and I tell the Plus track's favorite cautionary tale: the bill that ate the budget, and the controls that would have starved it.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Picked in an afternoon, defended for a decade
- `[0:08-0:12]` Users, law, services, resilience
- `[0:12-0:16]` The office nobody leases by accident
- `[0:16-0:20]` Concentration versus spread
- `[0:20-0:23]` The pilot's briefing
- `[0:23-0:26]` Next: the bill that ate the budget

## Full script (continuous)

Beginners pick a region the way they pick a cloud icon - whichever is first, cheapest, or closest to headquarters. Strategists know the region choice is the one decision a migration makes that is nearly impossible to unmake: data has gravity, services accumulate around it, and a region picked in an afternoon is defended in meetings for a decade. The Plus track teaches the choice as the four-question audit it actually is. In plain English: first, latency - users experience distance as delay, so workloads belong near their users or their data partners. Second, residency and compliance - regulations may pin data to a country or bloc, a legal constraint no discount overrides. Third, service availability - not every AWS service exists in every region on day one, so the architecture's shopping list must check the regional menu. Fourth, resilience and cost - every production deployment spans at least two Availability Zones, isolated facilities inside the region, and pricing varies by region enough to matter at scale. You already run this audit when a company opens an office: customers nearby, labor and data law acceptable, suppliers present, a building whose failure would not close the firm. Nobody signs a ten-year lease because the landlord was the first search result - the region decision deserves the same adult process, because it is one. The honest trade-off: concentrating in one region simplifies operations and consistency, and paints a target on one geography; spreading across regions buys resilience and residency coverage with replication complexity and egress bills. The strategist's answer is workload-specific - a global user base and strict residency may force the spread for one system while the internal tool next door happily lives and dies in a single region. Picture the four questions as a pilot's weather briefing before a long flight: destination conditions, legal airspace, alternates stocked and legal to use, fuel priced honestly. Skipping the briefing does not make the flight shorter; it makes the surprises lonelier at altitude. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - 'global scale' is a claim your region design either funds or exposes. Next, Noah and I tell the Plus track's favorite cautionary tale: the bill that ate the budget, and the controls that would have starved it.
