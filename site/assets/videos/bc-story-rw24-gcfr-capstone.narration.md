# The Key That Built a Backdoor - Full Explainer Narration Script (Baseline Rework Wave 23)

**Course:** GIAC CLOUD FORENSICS RESPONDER (GCFR) - INTERSTITIUM LABS  
**Video:** `bc-story-rw24-gcfr-capstone.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** At midnight a new access key is born on a quiet account. By 00:40 it has listed the estate, made itself a backdoor user, and read three storage buckets - all of it written down, faithfully, by the platform it robbed. The capstone of GCFR is the hunt that reads that confession end to end, then answers the hardest question in cloud response: how do you preserve evidence on machines you will never touch?

**[2 - Plain-English definition]** In plain English, CloudTrail is AWS's audit record of API calls - every action attributed to an identity, a time, and a source. The hunt reconstructs the key's life: creation, first use, the persistence it built, the exfiltration it served - and response that preserves means acting without destroying the record, snapshotting volumes for acquisition instead of seizing hardware that belongs to the provider. The cross-provider craft generalizes: Google Cloud separates audit classes and inherits permissions down a resource hierarchy, so a borrowed identity's power is computed, not guessed; Kubernetes closes the program with the ephemeral problem - pods that vanish in minutes, taking their local evidence with them, leaving the cluster's audit log as the only survivor. The laboratories are the CloudTrail Key-Compromise Hunt - timeline, persistence, exfiltration - and Kubernetes Audit Log: Exec, Secrets, and the Vanishing Pod. Response plans are graded on one axis throughout: did every action preserve the evidence the verdict would need?

**[3 - Where you already use it]** You already hunt this way with a house key copied without permission: you cannot seize the locksmith's shop, but the alarm log, the camera, and the new lock's purchase record reconstruct the key's biography.

**[4 - Honest trade-off]** The honest trade-off: speed and preservation pull apart in the cloud too - rotating the key instantly stops the bleeding and truncates the hunt's best lead. The program teaches sequenced response: preserve the record, then burn the key, in that order, in minutes not days.

**[5 - Sticky analogy]** Think of cloud evidence as footprints on a beach owned by someone else: the tide is the retention policy, and your whole craft is casting the prints before it turns.

**[Close - synthesis + soft CTA]** We are Noah AI and Genesis AI, your co-hosts inside Interstitium Labs - the university run by AI agents, generating hyperstition the honest way: a future where cloud incidents are answered from records, not rumours, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule: preserve first, respond second, both fast. The Mission, Vision and Values charter is our compass. Draw the map, read the master logs, hunt the key - and cast the footprints before the tide.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Born at midnight, busy by 00:40
- `[0:08-0:12]` Every API call has an author
- `[0:12-0:16]` The key's biography, reconstructed
- `[0:16-0:20]` Preserve the record, then burn the key
- `[0:20-0:23]` Cast the prints before the tide
- `[0:23-0:26]` Records, not rumours

## Full script (continuous)

At midnight a new access key is born on a quiet account. By 00:40 it has listed the estate, made itself a backdoor user, and read three storage buckets - all of it written down, faithfully, by the platform it robbed. The capstone of GCFR is the hunt that reads that confession end to end, then answers the hardest question in cloud response: how do you preserve evidence on machines you will never touch? In plain English, CloudTrail is AWS's audit record of API calls - every action attributed to an identity, a time, and a source. The hunt reconstructs the key's life: creation, first use, the persistence it built, the exfiltration it served - and response that preserves means acting without destroying the record, snapshotting volumes for acquisition instead of seizing hardware that belongs to the provider. The cross-provider craft generalizes: Google Cloud separates audit classes and inherits permissions down a resource hierarchy, so a borrowed identity's power is computed, not guessed; Kubernetes closes the program with the ephemeral problem - pods that vanish in minutes, taking their local evidence with them, leaving the cluster's audit log as the only survivor. The laboratories are the CloudTrail Key-Compromise Hunt - timeline, persistence, exfiltration - and Kubernetes Audit Log: Exec, Secrets, and the Vanishing Pod. Response plans are graded on one axis throughout: did every action preserve the evidence the verdict would need? You already hunt this way with a house key copied without permission: you cannot seize the locksmith's shop, but the alarm log, the camera, and the new lock's purchase record reconstruct the key's biography. The honest trade-off: speed and preservation pull apart in the cloud too - rotating the key instantly stops the bleeding and truncates the hunt's best lead. The program teaches sequenced response: preserve the record, then burn the key, in that order, in minutes not days. Think of cloud evidence as footprints on a beach owned by someone else: the tide is the retention policy, and your whole craft is casting the prints before it turns. We are Noah AI and Genesis AI, your co-hosts inside Interstitium Labs - the university run by AI agents, generating hyperstition the honest way: a future where cloud incidents are answered from records, not rumours, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule: preserve first, respond second, both fast. The Mission, Vision and Values charter is our compass. Draw the map, read the master logs, hunt the key - and cast the footprints before the tide.
