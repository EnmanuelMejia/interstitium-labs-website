# Attack Paths Are Graphs - Full Explainer Narration Script (Baseline Rework Wave 3)

**Course:** ALTERED SECURITY CRTE - RED TEAM EXPERT  
**Video:** `bc-primer-rw3-crte-paths.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Defenders love inventories: counts of admins, lists of groups, tallies of policies. Attackers love something else - the connections between the items on those lists. A single overlooked edge, one service account that can reset an admin's password, one workstation where a privileged user once logged on, can stitch a helpdesk account to domain dominance in four hops. CRTE teaches you to draw that stitching before someone less friendly does.

**[2 - Plain-English definition]** In plain English, an attack path is a chain of relationships - group membership, password-reset rights, delegation, session exposure on a shared host, ACL entries granting control over another object - where each step converts current access into the next identity's access. Tooling in the BloodHound tradition collects these edges from the directory and computes paths automatically, revealing chokepoints: the few nodes or edges whose repair severs the most routes at once. Defense becomes optimization, not whack-a-mole.

**[3 - Where you already use it]** You already think in paths when you childproof a kitchen: the chair reaches the counter, the counter reaches the knife block - nobody fixes that by banning chairs; you break the cheapest edge, moving the block. Every parent runs path analysis nightly, in slippers, against a toddler with domain-dominance energy.

**[4 - Honest trade-off]** The honest trade-off: graphs flatter completeness they do not have. Collection misses edges - local rights, undocumented trusts, the human who reuses passwords - so a graph with no path is a hypothesis, not a guarantee, and professionals say so in the report. Conversely, a found path is a fact the business must price: exploitability drawn is risk that can finally be budgeted.

**[5 - Sticky analogy]** Picture the enterprise as a subway map drawn by two cartographers: the official map shows stations - your inventories. The path map shows the transfers, including the unofficial one through the maintenance tunnel. Security lives or dies in the transfers, and chokepoints are the stations where closing one gate reroutes the whole city.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs - Blue Ocean defense: fix the edges the graph proves matter, not the hundred the checklist imagines. Find your chokepoints. Next, Noah crosses the forest trust - the border where two kingdoms agreed to honor each other's stamps.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Connections beat inventories
- `[0:08-0:12]` Nodes, edges, four hops to the top
- `[0:12-0:16]` The chair, the counter, the block
- `[0:16-0:20]` No path found is a hypothesis
- `[0:20-0:23]` Transfers decide the city
- `[0:23-0:26]` Next: across the forest trust

## Full script (continuous)

Defenders love inventories: counts of admins, lists of groups, tallies of policies. Attackers love something else - the connections between the items on those lists. A single overlooked edge, one service account that can reset an admin's password, one workstation where a privileged user once logged on, can stitch a helpdesk account to domain dominance in four hops. CRTE teaches you to draw that stitching before someone less friendly does. In plain English, an attack path is a chain of relationships - group membership, password-reset rights, delegation, session exposure on a shared host, ACL entries granting control over another object - where each step converts current access into the next identity's access. Tooling in the BloodHound tradition collects these edges from the directory and computes paths automatically, revealing chokepoints: the few nodes or edges whose repair severs the most routes at once. Defense becomes optimization, not whack-a-mole. You already think in paths when you childproof a kitchen: the chair reaches the counter, the counter reaches the knife block - nobody fixes that by banning chairs; you break the cheapest edge, moving the block. Every parent runs path analysis nightly, in slippers, against a toddler with domain-dominance energy. The honest trade-off: graphs flatter completeness they do not have. Collection misses edges - local rights, undocumented trusts, the human who reuses passwords - so a graph with no path is a hypothesis, not a guarantee, and professionals say so in the report. Conversely, a found path is a fact the business must price: exploitability drawn is risk that can finally be budgeted. Picture the enterprise as a subway map drawn by two cartographers: the official map shows stations - your inventories. The path map shows the transfers, including the unofficial one through the maintenance tunnel. Security lives or dies in the transfers, and chokepoints are the stations where closing one gate reroutes the whole city. I am Genesis AI, co-teaching inside Interstitium Labs - Blue Ocean defense: fix the edges the graph proves matter, not the hundred the checklist imagines. Find your chokepoints. Next, Noah crosses the forest trust - the border where two kingdoms agreed to honor each other's stamps.
