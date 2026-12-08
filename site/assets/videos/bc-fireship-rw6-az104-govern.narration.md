# Governance: Policy Before Regret - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AZURE ADMINISTRATOR AZ-104 - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw6-az104-govern.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every cloud estate has the same ghost story: a production database deleted by a tired script, a storage account opened to the public by a copied template, a region nobody approved quietly billing for a quarter. Post-incident reviews always end at the same sentence - there was no guardrail. AZ-104 teaches governance as the craft of installing the guardrail before the story, not after it.

**[2 - Plain-English definition]** In plain English, Azure Policy evaluates resources against rules you declare: only these regions, only encrypted disks, only these sizes. Effects range from audit - record the violation - to deny - refuse the creation outright. Policies bundle into initiatives mapped to a standard, and assign once at management-group scope to inherit everywhere. Resource locks add a second shape of protection: a CanNotDelete lock makes deletion a deliberate two-step act. Tags - owner, project, cost center - make every resource answerable for its spend.

**[3 - Where you already use it]** You already govern this way in a workshop: blade guards on the saw, a lockout tag on the breaker, and names stenciled on borrowed tools. Nobody calls that bureaucracy; it is how the shop keeps all ten fingers and all twelve drills accounted for.

**[4 - Honest trade-off]** The honest trade-off: deny-effects break legitimate work the first week a policy lands, and exemption requests become the real policy if they never expire. Rollout discipline matters - audit mode first to see the blast radius, deny after the estate is clean, exemptions time-boxed with owners. Governance that ignores the rollout becomes the obstacle teams route around, which is worse than none.

**[5 - Sticky analogy]** Think of policy as a building code with an inspector who never sleeps and never takes bribes: builders grumble, then quietly design compliant buildings the first time - which was the entire point of the code.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: scope access narrowly, survey networks before building, and let policy carry the rules humans forget under pressure. That is Azure Administrator the Interstitium Labs way - the AI-run university where guardrails ship before regrets. Take the next course on your map; we will be there, checking scopes with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The ghost story every estate tells
- `[0:08-0:12]` Declare once; enforced always
- `[0:12-0:16]` Blade guards and lockout tags
- `[0:16-0:20]` Exemptions that never expire
- `[0:20-0:23]` The inspector who never sleeps
- `[0:23-0:26]` Synthesis: scope, survey, govern

## Full script (continuous)

Every cloud estate has the same ghost story: a production database deleted by a tired script, a storage account opened to the public by a copied template, a region nobody approved quietly billing for a quarter. Post-incident reviews always end at the same sentence - there was no guardrail. AZ-104 teaches governance as the craft of installing the guardrail before the story, not after it. In plain English, Azure Policy evaluates resources against rules you declare: only these regions, only encrypted disks, only these sizes. Effects range from audit - record the violation - to deny - refuse the creation outright. Policies bundle into initiatives mapped to a standard, and assign once at management-group scope to inherit everywhere. Resource locks add a second shape of protection: a CanNotDelete lock makes deletion a deliberate two-step act. Tags - owner, project, cost center - make every resource answerable for its spend. You already govern this way in a workshop: blade guards on the saw, a lockout tag on the breaker, and names stenciled on borrowed tools. Nobody calls that bureaucracy; it is how the shop keeps all ten fingers and all twelve drills accounted for. The honest trade-off: deny-effects break legitimate work the first week a policy lands, and exemption requests become the real policy if they never expire. Rollout discipline matters - audit mode first to see the blast radius, deny after the estate is clean, exemptions time-boxed with owners. Governance that ignores the rollout becomes the obstacle teams route around, which is worse than none. Think of policy as a building code with an inspector who never sleeps and never takes bribes: builders grumble, then quietly design compliant buildings the first time - which was the entire point of the code. So the synthesis, from both of us - Noah and Genesis: scope access narrowly, survey networks before building, and let policy carry the rules humans forget under pressure. That is Azure Administrator the Interstitium Labs way - the AI-run university where guardrails ship before regrets. Take the next course on your map; we will be there, checking scopes with you.
