# Variables, Facts, and the Vault - Full Explainer Narration Script (Baseline Rework Wave 1)

**Course:** ANSIBLE EX407 - AUTOMATION WITH ANSIBLE  
**Video:** `bc-bbg-rw4-ans-vars.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The first time a playbook deploys the staging password to production, a team learns the two lessons of this module in one incident: values come from many places, and the order in which they win is either documented knowledge or expensive surprise. EX407 examines both - variable precedence and the Vault - because production examines both, without warning.

**[2 - Plain-English definition]** In plain English: variables are named values - ports, versions, paths - referenced in playbooks so one playbook serves many environments. Facts are variables Ansible gathers from each machine itself: its operating system, addresses, memory. When several sources define the same name, precedence resolves it, from broad defaults up through group and host variables, with extra variables passed on the command line winning by design. Secrets join this system through Ansible Vault, which encrypts files or individual values so they can live in version control without being readable there.

**[3 - Where you already use it]** You already use precedence daily without naming it: your phone's do-not-disturb yields to your alarm, which yields to a call from your favorites - layered rules where the most specific, most intentional setting wins. Ansible's ladder is the same idea, written for fleets instead of phones.

**[4 - Honest trade-off]** The honest trade-off: a rich variable system is a debugging surface. When the wrong value lands, the answer hides somewhere in twenty-two levels of precedence, and teams that scatter variables everywhere trade one incident for a permanent fog. Discipline - few sources, named clearly, secrets only in the Vault - is what makes the power safe.

**[5 - Sticky analogy]** Picture the vault as the restaurant safe inside a transparent kitchen: everyone can see operations, the recipe book sits open on the counter, and the one thing that would ruin the business if copied lives behind a combination exactly three people hold.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - and a secret in a plaintext file is a claim your repository makes to the whole internet. Keep them vaulted. Next, Noah and I scale the pattern: roles, the reusable units that turn one team's playbook into everyone's library.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The staging password in production
- `[0:08-0:12]` Sources, facts, and a winning order
- `[0:12-0:16]` Do-not-disturb yields to the alarm
- `[0:16-0:20]` Twenty-two levels of fog, if undisciplined
- `[0:20-0:23]` The safe in the transparent kitchen
- `[0:23-0:26]` Next: roles, the reusable unit

## Full script (continuous)

The first time a playbook deploys the staging password to production, a team learns the two lessons of this module in one incident: values come from many places, and the order in which they win is either documented knowledge or expensive surprise. EX407 examines both - variable precedence and the Vault - because production examines both, without warning. In plain English: variables are named values - ports, versions, paths - referenced in playbooks so one playbook serves many environments. Facts are variables Ansible gathers from each machine itself: its operating system, addresses, memory. When several sources define the same name, precedence resolves it, from broad defaults up through group and host variables, with extra variables passed on the command line winning by design. Secrets join this system through Ansible Vault, which encrypts files or individual values so they can live in version control without being readable there. You already use precedence daily without naming it: your phone's do-not-disturb yields to your alarm, which yields to a call from your favorites - layered rules where the most specific, most intentional setting wins. Ansible's ladder is the same idea, written for fleets instead of phones. The honest trade-off: a rich variable system is a debugging surface. When the wrong value lands, the answer hides somewhere in twenty-two levels of precedence, and teams that scatter variables everywhere trade one incident for a permanent fog. Discipline - few sources, named clearly, secrets only in the Vault - is what makes the power safe. Picture the vault as the restaurant safe inside a transparent kitchen: everyone can see operations, the recipe book sits open on the counter, and the one thing that would ruin the business if copied lives behind a combination exactly three people hold. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - and a secret in a plaintext file is a claim your repository makes to the whole internet. Keep them vaulted. Next, Noah and I scale the pattern: roles, the reusable units that turn one team's playbook into everyone's library.
