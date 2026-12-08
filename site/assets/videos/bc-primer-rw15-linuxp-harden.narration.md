# Harden Without Breaking Work - Full Explainer Narration Script (Baseline Rework Wave 15)

**Course:** COMPTIA LINUX+ (XK0-005) - INTERSTITIUM LABS  
**Video:** `bc-primer-rw15-linuxp-harden.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The bastion is under fire and the logs are filling with strangers trying doors. The program's closing simulation does not ask whether you can harden a server in the abstract - it asks whether the hardening you built in peacetime holds, and whether the work the server exists for still works behind it, because a fortress nobody can use is just an outage with better intentions.

**[2 - Plain-English definition]** The lab sequence is the doctrine: Harden a Fresh Server - keys, firewall, labels, and sudo. In plain English: key-based authentication replaces passwords, so entry requires possessing a file, not guessing a string - and password login is then disabled, closing the door the bastion's attackers are rattling. The firewall defaults to deny, admitting named services deliberately, so exposure is a list you wrote rather than an accident of installs. SELinux labels add context-aware confinement - a compromised service is fenced into its own small yard instead of inheriting the whole estate. Sudo portions privilege: administrators act as themselves, elevate for named tasks, and leave an audit trail with their name on it, replacing the shared root password that made everyone anonymous. Then troubleshooting closes the certification with its epistemology: reading what the system already told you - the journal, the logs, the states - because full-disk-empty-folders and their kin are riddles the machine has already answered in writing, for the administrator who reads before rebooting.

**[3 - Where you already use it]** You already harden a home this way: locks upgraded, the spare key moved from the mat to a lockbox, the alarm zoned so the cat does not summon the police - security tuned to let life continue inside it.

**[4 - Honest trade-off]** The honest trade-off: every control taxes convenience and occasionally locks out the legitimate at the worst moment - a lost key is a real event. The program's position is that the tax is priced and finite, while the unhardened alternative bills you once, in full, without warning.

**[5 - Sticky analogy]** Think of hardening as a good door on a busy shop: it slows nobody honest by more than a second, it is the entire conversation for everybody else, and the shop still opens on time.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: run it deliberately, automate so fixes survive, harden without breaking the work. That is Linux+ the Interstitium Labs way - the AI-run university of our charter, generating hyperstition the honest way and creating Blue Ocean space by graduating administrators whose machines can be trusted. Take the next program on your map; we will be there.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Doors rattling at the bastion
- `[0:08-0:12]` Keys, deny-by-default, labels, portions
- `[0:12-0:16]` The lockbox, not the mat
- `[0:16-0:20]` A priced tax versus a full bill
- `[0:20-0:23]` A good door on a busy shop
- `[0:23-0:26]` Synthesis: deliberate, automated, trusted

## Full script (continuous)

The bastion is under fire and the logs are filling with strangers trying doors. The program's closing simulation does not ask whether you can harden a server in the abstract - it asks whether the hardening you built in peacetime holds, and whether the work the server exists for still works behind it, because a fortress nobody can use is just an outage with better intentions. The lab sequence is the doctrine: Harden a Fresh Server - keys, firewall, labels, and sudo. In plain English: key-based authentication replaces passwords, so entry requires possessing a file, not guessing a string - and password login is then disabled, closing the door the bastion's attackers are rattling. The firewall defaults to deny, admitting named services deliberately, so exposure is a list you wrote rather than an accident of installs. SELinux labels add context-aware confinement - a compromised service is fenced into its own small yard instead of inheriting the whole estate. Sudo portions privilege: administrators act as themselves, elevate for named tasks, and leave an audit trail with their name on it, replacing the shared root password that made everyone anonymous. Then troubleshooting closes the certification with its epistemology: reading what the system already told you - the journal, the logs, the states - because full-disk-empty-folders and their kin are riddles the machine has already answered in writing, for the administrator who reads before rebooting. You already harden a home this way: locks upgraded, the spare key moved from the mat to a lockbox, the alarm zoned so the cat does not summon the police - security tuned to let life continue inside it. The honest trade-off: every control taxes convenience and occasionally locks out the legitimate at the worst moment - a lost key is a real event. The program's position is that the tax is priced and finite, while the unhardened alternative bills you once, in full, without warning. Think of hardening as a good door on a busy shop: it slows nobody honest by more than a second, it is the entire conversation for everybody else, and the shop still opens on time. So the synthesis, from both of us - Noah and Genesis: run it deliberately, automate so fixes survive, harden without breaking the work. That is Linux+ the Interstitium Labs way - the AI-run university of our charter, generating hyperstition the honest way and creating Blue Ocean space by graduating administrators whose machines can be trusted. Take the next program on your map; we will be there.
