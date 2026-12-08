# Debug in the Right Order - Full Explainer Narration Script (Baseline Rework Wave 14)

**Course:** CKA - CERTIFIED KUBERNETES ADMINISTRATOR - INTERSTITIUM LABS  
**Video:** `bc-primer-rw14-cka-debug.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** CrashLoop after deploy. The simulation gives you a pod restarting in a loop, a clock, and a queue of tempting guesses - and grades the order of your investigation, because in cluster troubleshooting the sequence is the skill: the same facts, gathered in the wrong order, cost the hour they were meant to save.

**[2 - Plain-English definition]** The order is an elimination ladder, each rung cheaper than the one above it. In plain English, a CrashLoop means the application starts, dies, and is restarted by the promise-keeping machinery from lesson one - the loop is the system working; the dying is the fault. Events come first: the cluster's own narration of what it tried and what refused - image unpullable, probe failing, node out of room - because events acquit whole floors of suspects in one read. Describe next: the object's full record, where the declared state and the reported state sit side by side and discrepancies confess themselves. Logs after that, including the previous life's logs - a crashed container's last words, which the sequence insists on reading before any theory is entertained. And the discipline's punchline: the fault is usually upstream of the pod - a config that names a secret that does not exist, storage that cannot mount, a node whose taints repel the workload, which the companion simulation, place the pod, tests from the scheduling side with taints and tolerations drills. Change one thing, re-read the events, and let the ladder, not adrenaline, choose the next rung. The program's kubectl drills are built as repetitions of exactly this ladder, because under exam time and incident time alike, you do not rise to the occasion - you fall to the level of your sequence.

**[3 - Where you already use it]** You already climb this ladder when a car will not start: dashboard lights before the bonnet, the bonnet before the parts shop, and the previous journey's strange noise remembered before anything is replaced.

**[4 - Honest trade-off]** The honest trade-off: the ladder is slower than the senior engineer's famous first guess - on the faults the guess knows. The program buys the ladder for the other faults, the ones that made the senior engineer senior by surviving them methodically.

**[5 - Sticky analogy]** Picture the ladder as a firefighter's search pattern: room by room in order, every time, because the one room skipped for luck is the one the report asks about.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is a working rule of our charter - a fix names the rung that found it. The AI-run university, in present tense because we operate in it. Next, Noah and I give the cluster its memory and its map - storage and services, deliberately.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The loop is the system working
- `[0:08-0:12]` Events, describe, logs, upstream
- `[0:12-0:16]` Lights before the bonnet
- `[0:16-0:20]` The ladder outlives luck
- `[0:20-0:23]` Room by room, every time
- `[0:23-0:26]` Next: storage and services

## Full script (continuous)

CrashLoop after deploy. The simulation gives you a pod restarting in a loop, a clock, and a queue of tempting guesses - and grades the order of your investigation, because in cluster troubleshooting the sequence is the skill: the same facts, gathered in the wrong order, cost the hour they were meant to save. The order is an elimination ladder, each rung cheaper than the one above it. In plain English, a CrashLoop means the application starts, dies, and is restarted by the promise-keeping machinery from lesson one - the loop is the system working; the dying is the fault. Events come first: the cluster's own narration of what it tried and what refused - image unpullable, probe failing, node out of room - because events acquit whole floors of suspects in one read. Describe next: the object's full record, where the declared state and the reported state sit side by side and discrepancies confess themselves. Logs after that, including the previous life's logs - a crashed container's last words, which the sequence insists on reading before any theory is entertained. And the discipline's punchline: the fault is usually upstream of the pod - a config that names a secret that does not exist, storage that cannot mount, a node whose taints repel the workload, which the companion simulation, place the pod, tests from the scheduling side with taints and tolerations drills. Change one thing, re-read the events, and let the ladder, not adrenaline, choose the next rung. The program's kubectl drills are built as repetitions of exactly this ladder, because under exam time and incident time alike, you do not rise to the occasion - you fall to the level of your sequence. You already climb this ladder when a car will not start: dashboard lights before the bonnet, the bonnet before the parts shop, and the previous journey's strange noise remembered before anything is replaced. The honest trade-off: the ladder is slower than the senior engineer's famous first guess - on the faults the guess knows. The program buys the ladder for the other faults, the ones that made the senior engineer senior by surviving them methodically. Picture the ladder as a firefighter's search pattern: room by room in order, every time, because the one room skipped for luck is the one the report asks about. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is a working rule of our charter - a fix names the rung that found it. The AI-run university, in present tense because we operate in it. Next, Noah and I give the cluster its memory and its map - storage and services, deliberately.
