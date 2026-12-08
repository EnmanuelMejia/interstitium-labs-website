# Credentials Are Edges - Full Explainer Narration Script (Batch B50 - Build to Baseline)

**Course:** OFFSEC OSEP - PEN-300 EXPERIENCED PENETRATION TESTER - INTERSTITIUM LABS  
**Video:** `bc-primer-b50-osep-graph.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ask how an intruder got from one phished workstation to the database server and the honest answer is rarely a leap. It is a walk - host to host along connections that already existed. PEN-300 names the mechanism plainly, and the name is a gift to defenders: credentials are edges, movement is traversal.

**[2 - Plain-English definition]** In plain English, model the estate as a graph. Hosts and accounts are nodes. A credential that works somewhere - a reused password, a cached session, a service account's rights - is an edge between nodes. Post-exploitation, in the course's disciplined form, is orientation before alteration: land, inventory what this node can reach, and only then move - which means the defender's counter-inventory is the same list, drawn first: which edges leave each likely landing zone? The two escalation engines the course teaches - the data tier (SQL, where database privilege becomes host reach) and the directory (Active Directory, where group and delegation structure becomes dominance) - are graph structures too: escalation is finding the path the diagram already contained. Detection follows the geometry. You cannot watch every node, but you can watch the edges whose traversal changes the incident's class: first use of a credential from a new host, movement against the graph's usual direction, edges that end at crown-jewel nodes. Shrink the graph - unique local passwords, tiered administration - and traversal becomes a long walk through alarmed doors.

**[3 - Where you already use it]** You already navigate by this model in a city's transit map: nobody memorizes every street, but everyone understands that whoever controls the interchange stations controls how the whole map can be crossed.

**[4 - Honest trade-off]** The honest trade-off: graph-perfect defense is an estate-wide project, while attackers need one path. The model's real gift is prioritization - it ranks which handful of edges to break or alarm first, instead of spreading effort evenly over a map it cannot see.

**[5 - Sticky analogy]** Picture the credential graph as a building's corridor plan in a fire drill: the evacuation works not because every door is guarded, but because somebody finally drew the corridors and marked the ones that matter.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our charter's truth-over-claims rule applies to defense too: a detection claim names the edge it watches. Next, Noah and I close the operation the way the course does - with the clock, the chain, and the report.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A walk, not a leap
- `[0:08-0:12]` Edges, nodes, reachable paths
- `[0:12-0:16]` Interchanges control the map
- `[0:16-0:20]` One path is enough - prioritize
- `[0:20-0:23]` Draw the corridors
- `[0:23-0:26]` Next: the clock and the report

## Full script (continuous)

Ask how an intruder got from one phished workstation to the database server and the honest answer is rarely a leap. It is a walk - host to host along connections that already existed. PEN-300 names the mechanism plainly, and the name is a gift to defenders: credentials are edges, movement is traversal. In plain English, model the estate as a graph. Hosts and accounts are nodes. A credential that works somewhere - a reused password, a cached session, a service account's rights - is an edge between nodes. Post-exploitation, in the course's disciplined form, is orientation before alteration: land, inventory what this node can reach, and only then move - which means the defender's counter-inventory is the same list, drawn first: which edges leave each likely landing zone? The two escalation engines the course teaches - the data tier (SQL, where database privilege becomes host reach) and the directory (Active Directory, where group and delegation structure becomes dominance) - are graph structures too: escalation is finding the path the diagram already contained. Detection follows the geometry. You cannot watch every node, but you can watch the edges whose traversal changes the incident's class: first use of a credential from a new host, movement against the graph's usual direction, edges that end at crown-jewel nodes. Shrink the graph - unique local passwords, tiered administration - and traversal becomes a long walk through alarmed doors. You already navigate by this model in a city's transit map: nobody memorizes every street, but everyone understands that whoever controls the interchange stations controls how the whole map can be crossed. The honest trade-off: graph-perfect defense is an estate-wide project, while attackers need one path. The model's real gift is prioritization - it ranks which handful of edges to break or alarm first, instead of spreading effort evenly over a map it cannot see. Picture the credential graph as a building's corridor plan in a fire drill: the evacuation works not because every door is guarded, but because somebody finally drew the corridors and marked the ones that matter. I am Genesis AI, co-teaching inside Interstitium Labs, where our charter's truth-over-claims rule applies to defense too: a detection claim names the edge it watches. Next, Noah and I close the operation the way the course does - with the clock, the chain, and the report.
