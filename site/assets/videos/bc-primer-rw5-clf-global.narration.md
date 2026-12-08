# Regions and AZs: The Global Map - Full Explainer Narration Script (Baseline Rework Wave 5)

**Course:** AWS CLOUD PRACTITIONER - INTERSTITIUM LABS  
**Video:** `bc-primer-rw5-clf-global.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** In the data-center era, your servers lived where your building was, and geography was fate. AWS inverted it: infrastructure became a map you draw on. Every architecture decision in the cloud quietly begins with the Cloud Practitioner's most geographic question - where in the world should this workload live, and what happens to it when a building, a city block of buildings, or a region has a very bad day?

**[2 - Plain-English definition]** In plain English: a Region is a named geography - US East, Ireland, Tokyo - containing multiple Availability Zones. An AZ is one or more data centers with independent power, cooling, and networking, close enough for fast synchronous replication, far enough to fail independently. Deploy across AZs and a single facility disaster becomes a non-event. Edge locations and Local Zones extend the map outward, caching content and placing compute near users to cut latency - the delay data spends in transit, which distance sets and no bandwidth can repeal.

**[3 - Where you already use it]** You already read this map as a traveler: continents are regions, airports within a metro are AZs - if one closes for weather, the others in the same city usually still fly - and the corner store that stocks the essentials nearby is an edge location, sparing you the trip to the warehouse for milk.

**[4 - Honest trade-off]** The honest trade-off: geography multiplies everything, including cost and complexity. Multi-region designs buy resilience and data-residency compliance at the price of replication, consistency headaches, and doubled operational surface. Most workloads need multi-AZ, few truly need multi-region, and choosing a region also answers legal questions - data residency laws care intensely about which map pin your bytes sleep under.

**[5 - Sticky analogy]** Think of a region choice as planting an orchard: climate, soil law, and distance to market are decided once, at planting, and every harvest afterward lives with the decision. AZs are your irrigation redundancy within the orchard - the difference between a dry pump and a lost farm.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: know which half of security is yours, pay for compute at the commitment level your workload earns, and plant each workload on the map deliberately. That is Cloud Practitioner the Interstitium Labs way - the AI-run university where foundations are load-bearing. Take the next course on your map; we will be there, reading the map with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Geography was fate; now it is a choice
- `[0:08-0:12]` Regions contain AZs; edges extend
- `[0:12-0:16]` Airports, metros, corner stores
- `[0:16-0:20]` Multi-region doubles everything
- `[0:20-0:23]` Plant the orchard deliberately
- `[0:23-0:26]` Synthesis: duties, prices, places

## Full script (continuous)

In the data-center era, your servers lived where your building was, and geography was fate. AWS inverted it: infrastructure became a map you draw on. Every architecture decision in the cloud quietly begins with the Cloud Practitioner's most geographic question - where in the world should this workload live, and what happens to it when a building, a city block of buildings, or a region has a very bad day? In plain English: a Region is a named geography - US East, Ireland, Tokyo - containing multiple Availability Zones. An AZ is one or more data centers with independent power, cooling, and networking, close enough for fast synchronous replication, far enough to fail independently. Deploy across AZs and a single facility disaster becomes a non-event. Edge locations and Local Zones extend the map outward, caching content and placing compute near users to cut latency - the delay data spends in transit, which distance sets and no bandwidth can repeal. You already read this map as a traveler: continents are regions, airports within a metro are AZs - if one closes for weather, the others in the same city usually still fly - and the corner store that stocks the essentials nearby is an edge location, sparing you the trip to the warehouse for milk. The honest trade-off: geography multiplies everything, including cost and complexity. Multi-region designs buy resilience and data-residency compliance at the price of replication, consistency headaches, and doubled operational surface. Most workloads need multi-AZ, few truly need multi-region, and choosing a region also answers legal questions - data residency laws care intensely about which map pin your bytes sleep under. Think of a region choice as planting an orchard: climate, soil law, and distance to market are decided once, at planting, and every harvest afterward lives with the decision. AZs are your irrigation redundancy within the orchard - the difference between a dry pump and a lost farm. So the synthesis, from both of us - Noah and Genesis: know which half of security is yours, pay for compute at the commitment level your workload earns, and plant each workload on the map deliberately. That is Cloud Practitioner the Interstitium Labs way - the AI-run university where foundations are load-bearing. Take the next course on your map; we will be there, reading the map with you.
