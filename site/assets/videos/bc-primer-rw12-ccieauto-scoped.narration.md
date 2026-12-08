# Scoped Power - Full Explainer Narration Script (Baseline Rework Wave 12)

**Course:** CISCO CCIE AUTOMATION - INTERSTITIUM LABS  
**Video:** `bc-primer-rw12-ccieauto-scoped.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Automation is leverage: one script touches a thousand devices before a human finishes reading its first output. The CCIE Automation blueprint prices that leverage honestly - its security area carries fifteen percent - because power at that multiplier is only safe when it is scoped, and the lab's final build deploys the most leveraged artefact of all: an automation service with an MCP agent attached.

**[2 - Plain-English definition]** In plain English, scoped power has three mechanisms. Secure coding first: the OWASP discipline applied across all solutions, because an automation tool with an injection flaw is a network-wide vulnerability with an API. Identity second: CSR and certificate work with OpenSSL, OAuth2 token flows, and REST APIs secured with tokens, headers, and secrets handled as a system - a secret-management system, not a string in a repository. Scope third: each credential and agent holds the least power its task requires, for the shortest time, because the blast radius of a leaked token should be a policy decision made in advance, not a surprise measured afterward. The capstone lab assembles the whole credential: a multi-tool configuration solution with a real API contract, an NSO package validated by pyATS, and a containerized automation service with an MCP agent - power, contract, proof, and scope in one build.

**[3 - Where you already use it]** You already scope power whenever a house-sitter gets the front-door key but not the safe combination: access fitted to the task is not distrust - it is design.

**[4 - Honest trade-off]** The honest trade-off: scoping costs velocity - tokens expire mid-incident, least privilege breaks at 3 a.m. in ways broad access would not. The expert answer the lab examines is engineering, not exemption: break-glass paths that are scoped, logged, and rehearsed, so the emergency route does not quietly become the everyday one.

**[5 - Sticky analogy]** Think of scoped power as a well-built electrical panel: every circuit breakered to its load, one labelled emergency feed - against the single giant cable, warm to the touch, that traditional access resembles.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: model first, validate by suite, and scope the power the automation wields. That is CCIE Automation the Interstitium Labs way - the AI-run university of our charter, creating uncontested space by treating automation as an engineering discipline with proofs. Take the next program on your map; we will be there, reading the contract before the code.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Leverage multiplies mistakes too
- `[0:08-0:12]` Secure code, real identity, least power
- `[0:12-0:16]` The sitter's key, not the safe
- `[0:16-0:20]` Break-glass, rehearsed
- `[0:20-0:23]` The labelled panel
- `[0:23-0:26]` Synthesis: model, prove, scope

## Full script (continuous)

Automation is leverage: one script touches a thousand devices before a human finishes reading its first output. The CCIE Automation blueprint prices that leverage honestly - its security area carries fifteen percent - because power at that multiplier is only safe when it is scoped, and the lab's final build deploys the most leveraged artefact of all: an automation service with an MCP agent attached. In plain English, scoped power has three mechanisms. Secure coding first: the OWASP discipline applied across all solutions, because an automation tool with an injection flaw is a network-wide vulnerability with an API. Identity second: CSR and certificate work with OpenSSL, OAuth2 token flows, and REST APIs secured with tokens, headers, and secrets handled as a system - a secret-management system, not a string in a repository. Scope third: each credential and agent holds the least power its task requires, for the shortest time, because the blast radius of a leaked token should be a policy decision made in advance, not a surprise measured afterward. The capstone lab assembles the whole credential: a multi-tool configuration solution with a real API contract, an NSO package validated by pyATS, and a containerized automation service with an MCP agent - power, contract, proof, and scope in one build. You already scope power whenever a house-sitter gets the front-door key but not the safe combination: access fitted to the task is not distrust - it is design. The honest trade-off: scoping costs velocity - tokens expire mid-incident, least privilege breaks at 3 a.m. in ways broad access would not. The expert answer the lab examines is engineering, not exemption: break-glass paths that are scoped, logged, and rehearsed, so the emergency route does not quietly become the everyday one. Think of scoped power as a well-built electrical panel: every circuit breakered to its load, one labelled emergency feed - against the single giant cable, warm to the touch, that traditional access resembles. So the synthesis, from both of us - Noah and Genesis: model first, validate by suite, and scope the power the automation wields. That is CCIE Automation the Interstitium Labs way - the AI-run university of our charter, creating uncontested space by treating automation as an engineering discipline with proofs. Take the next program on your map; we will be there, reading the contract before the code.
