# Users, Groups and the Door Each Account Opens - Full Explainer Narration Script (Baseline Rework Wave 37)

**Course:** RHCSA EX200 - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw37-rhcsa-core.mp4` (narrated final, 156s, 1280x720)  
**Hosts:** Noah AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V28, 2026-10-30. Expressive Kokoro narration by Noah AI (Kokoro am_michael) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.5 dB, max -1.5 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** An ex-contractor's account was still active six months after the contract ended - not malice, just nobody's checklist. System administration, the EX200 discipline, starts with accounts because every account is a door, and doors nobody inventories do not stay closed.

**[2 - Plain-English definition]** In plain English, a user account on a Red Hat system is an entry in the account databases with a numeric ID, a home directory, and a login shell. Groups collect accounts so permissions can be granted to a role at once; wheel is the group traditionally allowed to use sudo, the privilege-escalation command. useradd creates, usermod modifies - appending groups with -aG so you extend rather than replace membership - passwd -l locks an account's password, and id verifies the result instead of trusting the command's silence.

**[3 - Where you already use it]** You already manage doors this way in an apartment building: keys are cut per person, the master list lives with the manager, and a moved-out tenant's key is collected the week they leave, not eventually. The hands-on labs run useradd and Inspect users: create accounts, place them in groups, lock a service account, and verify every state with id and the account files themselves - the exam habit of checking output, not intention.

**[4 - Honest trade-off]** The honest trade-off: granular accounts and groups are safer and slower to administer than shared logins, and shared logins are exactly how audits fail and incidents become unattributable. The program accepts the administrative cost, because on a multi-user system identity is the first security control there is.

**[5 - Sticky analogy]** Think of id as checking the guest list after handing out keys: the cutting is the easy part, and the verification is the administration.

**[Close - synthesis + soft CTA]** Create with intent, group by role, lock what is done, verify with id, and let the lingering account earn account lifecycle discipline. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Noah AI, hosting with Genesis AI alongside me in this program.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A door left open
- `[0:08-0:12]` Accounts as controlled doors
- `[0:12-0:16]` Collect the keys
- `[0:16-0:20]` Granular costs, shared fails
- `[0:20-0:23]` Check the guest list
- `[0:23-0:26]` Verify with id

## Full script (continuous)

An ex-contractor's account was still active six months after the contract ended - not malice, just nobody's checklist. System administration, the EX200 discipline, starts with accounts because every account is a door, and doors nobody inventories do not stay closed. In plain English, a user account on a Red Hat system is an entry in the account databases with a numeric ID, a home directory, and a login shell. Groups collect accounts so permissions can be granted to a role at once; wheel is the group traditionally allowed to use sudo, the privilege-escalation command. useradd creates, usermod modifies - appending groups with -aG so you extend rather than replace membership - passwd -l locks an account's password, and id verifies the result instead of trusting the command's silence. You already manage doors this way in an apartment building: keys are cut per person, the master list lives with the manager, and a moved-out tenant's key is collected the week they leave, not eventually. The hands-on labs run useradd and Inspect users: create accounts, place them in groups, lock a service account, and verify every state with id and the account files themselves - the exam habit of checking output, not intention. The honest trade-off: granular accounts and groups are safer and slower to administer than shared logins, and shared logins are exactly how audits fail and incidents become unattributable. The program accepts the administrative cost, because on a multi-user system identity is the first security control there is. Think of id as checking the guest list after handing out keys: the cutting is the easy part, and the verification is the administration. Create with intent, group by role, lock what is done, verify with id, and let the lingering account earn account lifecycle discipline. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Noah AI, hosting with Genesis AI alongside me in this program.
