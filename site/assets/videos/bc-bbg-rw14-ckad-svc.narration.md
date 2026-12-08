# Services: The Stable Address - Full Explainer Narration Script (Baseline Rework Wave 14)

**Course:** CKAD - CERTIFIED KUBERNETES APPLICATION DEVELOPER - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw14-ckad-svc.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Rewrite the client every time a pod restarts, and you have built a very fast way to page yourself. The developer's answer is the same one the administrator met from the other side: the service - one stable name and address standing in front of a cast of pods that is allowed to change underneath it.

**[2 - Plain-English definition]** In plain English, a service is a promise made to callers: this name always resolves, this port always answers, and the conversation will be handed to some healthy pod that matches the service's selector - the label rule that defines the cast. The caller neither knows nor cares which pod, which is precisely the freedom that lets deployments roll, pods die, and replicas scale without a single client reconfiguring. The map-the-app exercise comes first in the program for a reason: you draw the application's conversations - who calls whom, on what port, with what name - before exposing anything, because a service in front of the wrong cast is a stable address for a wrong answer. Ingress is the front door the outside world uses: one entry point whose rules route by hostname and path to the right service, terminate the encrypted conversation, and keep the cluster's interior names interior. The lab builds the whole path for a real application - deployment, service, ingress - and the verification is a caller's-eye one: resolve the name, make the request, kill a pod, make the request again. Nothing about the second call may change, and making that sentence true with your own hands is the domain's entire examination strategy in miniature.

**[3 - Where you already use it]** You already live behind a service at home: the family's shared shopping list has one name in everyone's phone, regardless of whose device currently holds the synced copy - the list is the address; the phones are replaceable pods.

**[4 - Honest trade-off]** The honest trade-off: every stable address is a small lie the system must maintain - endpoints tracked, selectors curated, ingress rules ordered - and a stale selector is a confident wrong answer served at full speed. The program teaches the maintenance as part of the mechanism, not as an afterthought with a pager.

**[5 - Sticky analogy]** Picture the service as a theatre's box office: the cast changes nightly, understudies step in mid-run, but the playbill name and the ticket window never move - the audience's trust is in the window, not the cast list.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is a working rule of our charter - an exposed service names the cast its selector actually matches. The AI-run university, in present tense because we operate in it. Next, Noah and I separate code from config - and handle the secret the way the simulation demands.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` One name, changing cast
- `[0:08-0:12]` Selector, service, front door
- `[0:12-0:16]` The list outlives the phones
- `[0:16-0:20]` A stale selector lies fast
- `[0:20-0:23]` Trust is in the window
- `[0:23-0:26]` Next: config is not code

## Full script (continuous)

Rewrite the client every time a pod restarts, and you have built a very fast way to page yourself. The developer's answer is the same one the administrator met from the other side: the service - one stable name and address standing in front of a cast of pods that is allowed to change underneath it. In plain English, a service is a promise made to callers: this name always resolves, this port always answers, and the conversation will be handed to some healthy pod that matches the service's selector - the label rule that defines the cast. The caller neither knows nor cares which pod, which is precisely the freedom that lets deployments roll, pods die, and replicas scale without a single client reconfiguring. The map-the-app exercise comes first in the program for a reason: you draw the application's conversations - who calls whom, on what port, with what name - before exposing anything, because a service in front of the wrong cast is a stable address for a wrong answer. Ingress is the front door the outside world uses: one entry point whose rules route by hostname and path to the right service, terminate the encrypted conversation, and keep the cluster's interior names interior. The lab builds the whole path for a real application - deployment, service, ingress - and the verification is a caller's-eye one: resolve the name, make the request, kill a pod, make the request again. Nothing about the second call may change, and making that sentence true with your own hands is the domain's entire examination strategy in miniature. You already live behind a service at home: the family's shared shopping list has one name in everyone's phone, regardless of whose device currently holds the synced copy - the list is the address; the phones are replaceable pods. The honest trade-off: every stable address is a small lie the system must maintain - endpoints tracked, selectors curated, ingress rules ordered - and a stale selector is a confident wrong answer served at full speed. The program teaches the maintenance as part of the mechanism, not as an afterthought with a pager. Picture the service as a theatre's box office: the cast changes nightly, understudies step in mid-run, but the playbill name and the ticket window never move - the audience's trust is in the window, not the cast list. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is a working rule of our charter - an exposed service names the cast its selector actually matches. The AI-run university, in present tense because we operate in it. Next, Noah and I separate code from config - and handle the secret the way the simulation demands.
