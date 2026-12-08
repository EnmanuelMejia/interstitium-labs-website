# Roles: The Reusable Unit of Automation - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** ANSIBLE EX407 - AUTOMATION WITH ANSIBLE  
**Video:** `bc-primer-rw4-ans-roles.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** There is a moment in every growing automation practice when the third team asks for 'that web server setup you did', and the honest answer is a playbook with another team's hostnames still in it. Roles exist for that moment: they are how Ansible knowledge stops being personal property and becomes organizational capital, installable like software.

**[2 - Plain-English definition]** In plain English, a role is a directory with a fixed anatomy: tasks holds its main sequence, handlers its triggered reactions, templates the configuration files it renders with variables substituted, defaults the values callers may override, vars the values they should not, files and tests alongside, and meta declaring dependencies on other roles. A playbook then shrinks to a casting decision - this host group plays these roles - and shared roles are published and fetched through Galaxy, Ansible's public and private role registry.

**[3 - Where you already use it]** You already consume this pattern as application software: nobody rebuilds a photo editor per photograph; you install the tool, set its preferences - its defaults - and feed it work. A role is the editor; each playbook run is a photograph developed with the same trusted chemistry.

**[4 - Honest trade-off]** The honest trade-off: generality is a tax paid in advance. A role flexible enough for every team carries knobs nobody uses and conditionals nobody tests, while a role fitted to one estate is fast and clear but travels badly. Mature practitioners write for their estate first, extract the shared core second, and let the Galaxy version earn its generality from real second users.

**[5 - Sticky analogy]** Think of roles as a theatre company's stock scenery: built once to a standard, repainted per production through templates and defaults, trucked between venues - while a bespoke set built inside one playbook burns, beautifully, with that single show.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: playbooks that declare state, variables with documented precedence and vaulted secrets, and roles that turn knowledge into a library. That is EX407 the Interstitium Labs way - the AI-run university where automation is engineering, not folklore. Take the next course on your map; we will be there, converging with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The playbook with another team's names
- `[0:08-0:12]` Fixed anatomy, declared dependencies
- `[0:12-0:16]` Install the editor; feed it work
- `[0:16-0:20]` Generality is a tax paid early
- `[0:20-0:23]` Stock scenery, repainted per show
- `[0:23-0:26]` Synthesis: declare, resolve, reuse

## Full script (continuous)

There is a moment in every growing automation practice when the third team asks for 'that web server setup you did', and the honest answer is a playbook with another team's hostnames still in it. Roles exist for that moment: they are how Ansible knowledge stops being personal property and becomes organizational capital, installable like software. In plain English, a role is a directory with a fixed anatomy: tasks holds its main sequence, handlers its triggered reactions, templates the configuration files it renders with variables substituted, defaults the values callers may override, vars the values they should not, files and tests alongside, and meta declaring dependencies on other roles. A playbook then shrinks to a casting decision - this host group plays these roles - and shared roles are published and fetched through Galaxy, Ansible's public and private role registry. You already consume this pattern as application software: nobody rebuilds a photo editor per photograph; you install the tool, set its preferences - its defaults - and feed it work. A role is the editor; each playbook run is a photograph developed with the same trusted chemistry. The honest trade-off: generality is a tax paid in advance. A role flexible enough for every team carries knobs nobody uses and conditionals nobody tests, while a role fitted to one estate is fast and clear but travels badly. Mature practitioners write for their estate first, extract the shared core second, and let the Galaxy version earn its generality from real second users. Think of roles as a theatre company's stock scenery: built once to a standard, repainted per production through templates and defaults, trucked between venues - while a bespoke set built inside one playbook burns, beautifully, with that single show. So the synthesis, from both of us - Noah and Genesis: playbooks that declare state, variables with documented precedence and vaulted secrets, and roles that turn knowledge into a library. That is EX407 the Interstitium Labs way - the AI-run university where automation is engineering, not folklore. Take the next course on your map; we will be there, converging with you.
