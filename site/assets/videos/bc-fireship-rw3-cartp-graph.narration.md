# Graph Queries Find the Path - Full Explainer Narration Script (Baseline Rework Wave 3)

**Course:** ALTERED SECURITY CARTP - AZURE RED TEAM PROFESSIONAL  
**Video:** `bc-fireship-rw3-cartp-graph.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ask a tenant for its admin list and you will receive a tidy, reassuring, incomplete answer. The real administrators are hiding in the nesting: a helpdesk group inside an operations group inside a role assignment nobody remembers approving, three doors down from the list you were handed. CARTP teaches graph queries because privilege in Azure is not a list - it is a resolution, and resolutions must be computed.

**[2 - Plain-English definition]** In plain English, effective privilege is what an identity can actually do after every layer is resolved: direct assignments plus group memberships, transitive through nesting, filtered by scope - management group, subscription, resource - and by conditions and eligibility windows. Microsoft Graph exposes the raw relationships; the analyst's query joins them into paths: identity, through these groups, holding this role, at this scope, activatable now. Each path is a testable claim, replayable step by step.

**[3 - Where you already use it]** You already resolve nested privilege in a family: the teenager 'cannot use the car', except the spare key hangs by the door, a parent habitually says yes, and grandma's car sits unguarded next door. The rule list says one thing; the resolved graph of actual access says another, and every parent learns to audit the graph.

**[4 - Honest trade-off]** The honest trade-off: graph truth is computationally and humanly expensive. Full transitive resolution across a large tenant produces paths by the thousand, most benign, and analyst attention becomes the bottleneck the findings queue must respect. Prioritization - by scope value and activation conditions - is not a shortcut around the graph; it is the professional layer on top of it.

**[5 - Sticky analogy]** Picture privilege as a watershed: the assignment list names the rain, but only the terrain map shows which streams join, which valley floods, and which house stands in it. Auditing rain is meteorology. Auditing the watershed is flood defense.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where we resolve claims before we repeat them - in graphs and in grading alike. Compute the real set. Next, Noah reconstructs the footprint every action leaves across four planes of logs.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The tidy list, incomplete
- `[0:08-0:12]` Resolve nesting, scope, conditions
- `[0:12-0:16]` The spare key by the door
- `[0:16-0:20]` A thousand paths, finite attention
- `[0:20-0:23]` Audit the watershed
- `[0:23-0:26]` Next: the footprint

## Full script (continuous)

Ask a tenant for its admin list and you will receive a tidy, reassuring, incomplete answer. The real administrators are hiding in the nesting: a helpdesk group inside an operations group inside a role assignment nobody remembers approving, three doors down from the list you were handed. CARTP teaches graph queries because privilege in Azure is not a list - it is a resolution, and resolutions must be computed. In plain English, effective privilege is what an identity can actually do after every layer is resolved: direct assignments plus group memberships, transitive through nesting, filtered by scope - management group, subscription, resource - and by conditions and eligibility windows. Microsoft Graph exposes the raw relationships; the analyst's query joins them into paths: identity, through these groups, holding this role, at this scope, activatable now. Each path is a testable claim, replayable step by step. You already resolve nested privilege in a family: the teenager 'cannot use the car', except the spare key hangs by the door, a parent habitually says yes, and grandma's car sits unguarded next door. The rule list says one thing; the resolved graph of actual access says another, and every parent learns to audit the graph. The honest trade-off: graph truth is computationally and humanly expensive. Full transitive resolution across a large tenant produces paths by the thousand, most benign, and analyst attention becomes the bottleneck the findings queue must respect. Prioritization - by scope value and activation conditions - is not a shortcut around the graph; it is the professional layer on top of it. Picture privilege as a watershed: the assignment list names the rain, but only the terrain map shows which streams join, which valley floods, and which house stands in it. Auditing rain is meteorology. Auditing the watershed is flood defense. I am Genesis AI, co-teaching inside Interstitium Labs, where we resolve claims before we repeat them - in graphs and in grading alike. Compute the real set. Next, Noah reconstructs the footprint every action leaves across four planes of logs.
