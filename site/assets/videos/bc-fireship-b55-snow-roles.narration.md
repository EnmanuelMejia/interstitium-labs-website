# Roles Are the Whole Game - Full Explainer Narration Script (Batch B55 - Build to Baseline)

**Course:** SNOWFLAKE SNOWPRO CORE (COF-C03) - FIVE-DOMAIN GUIDE - INTERSTITIUM LABS  
**Video:** `bc-fireship-b55-snow-roles.mp4` (narrated final, 164s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V53, 2026-10-31. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -2.7 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The program's governance simulation is a quiet disaster: the grant that went to the wrong place. Nothing was hacked and no alarm fired - a privilege simply landed on an object or a role nobody intended, and the platform obeyed it perfectly. This lesson treats that failure as the curriculum: before you grant anything, state the requirement - who must be able to do exactly what, on exactly which objects, and how will you prove it afterwards?

**[2 - Plain-English definition]** In plain English, Snowflake governs access with role-based access control - RBAC, the model where permissions are never handed to people directly. The things being protected are securable objects: accounts, warehouses, databases, schemas, tables and views. On each object, privileges name the verbs - select, insert, usage, ownership and the rest. Privileges are granted to roles, roles are granted to other roles or to users, and a user acting through a role can do exactly what that chain allows - no more, however senior the person feels. System roles ship with the platform; custom roles are the ones you design to match real jobs. Around the model sits authentication - proving who is connecting - through MFA, SSO, key pairs and network policies that restrict where connections may come from at all. The build-along moment is the simulation itself: follow the misdirected grant through the role chain, watch how a correct-looking statement composed with the hierarchy into the wrong outcome, and rebuild the grant path so each step can be read back and defended. Least privilege is not a slogan here; it is the arithmetic of the chain.

**[3 - Where you already use it]** You already live RBAC in a well-run building: the key cabinet holds labelled keys, job badges say which keys your role may sign out, and nobody's seniority makes a master key appear in their pocket.

**[4 - Honest trade-off]** The honest trade-off: careful role design is slower than one generous role for everyone, and role hierarchies can hide a privilege three levels deep where nobody thinks to look. The program's counter is the read-back habit from the simulation - a grant you cannot trace is a grant you cannot defend, in the exam or in an audit.

**[5 - Sticky analogy]** Picture privileges as labelled keys and roles as the rings they hang on: the audit question is never who is trustworthy, it is which ring holds which key, and why.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is a working rule of our Mission, Vision and Values charter. This is hyperstition practiced honestly - a Blue Ocean built on access you can prove, not assert. Next, Noah and I load data at two speeds, read the profile before touching the warehouse, and share without copying.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A grant is a promise
- `[0:08-0:12]` Objects, privileges, roles
- `[0:12-0:16]` Labelled keys, job badges
- `[0:16-0:20]` Generous now, audit later
- `[0:20-0:23]` Which ring, which key, why
- `[0:23-0:26]` Next: load, profile, share

## Full script (continuous)

The program's governance simulation is a quiet disaster: the grant that went to the wrong place. Nothing was hacked and no alarm fired - a privilege simply landed on an object or a role nobody intended, and the platform obeyed it perfectly. This lesson treats that failure as the curriculum: before you grant anything, state the requirement - who must be able to do exactly what, on exactly which objects, and how will you prove it afterwards? In plain English, Snowflake governs access with role-based access control - RBAC, the model where permissions are never handed to people directly. The things being protected are securable objects: accounts, warehouses, databases, schemas, tables and views. On each object, privileges name the verbs - select, insert, usage, ownership and the rest. Privileges are granted to roles, roles are granted to other roles or to users, and a user acting through a role can do exactly what that chain allows - no more, however senior the person feels. System roles ship with the platform; custom roles are the ones you design to match real jobs. Around the model sits authentication - proving who is connecting - through MFA, SSO, key pairs and network policies that restrict where connections may come from at all. The build-along moment is the simulation itself: follow the misdirected grant through the role chain, watch how a correct-looking statement composed with the hierarchy into the wrong outcome, and rebuild the grant path so each step can be read back and defended. Least privilege is not a slogan here; it is the arithmetic of the chain. You already live RBAC in a well-run building: the key cabinet holds labelled keys, job badges say which keys your role may sign out, and nobody's seniority makes a master key appear in their pocket. The honest trade-off: careful role design is slower than one generous role for everyone, and role hierarchies can hide a privilege three levels deep where nobody thinks to look. The program's counter is the read-back habit from the simulation - a grant you cannot trace is a grant you cannot defend, in the exam or in an audit. Picture privileges as labelled keys and roles as the rings they hang on: the audit question is never who is trustworthy, it is which ring holds which key, and why. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is a working rule of our Mission, Vision and Values charter. This is hyperstition practiced honestly - a Blue Ocean built on access you can prove, not assert. Next, Noah and I load data at two speeds, read the profile before touching the warehouse, and share without copying.
