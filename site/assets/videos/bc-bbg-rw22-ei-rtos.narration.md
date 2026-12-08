# Tasks That Block, Not Spin - Full Explainer Narration Script (Baseline Rework Wave 22)

**Course:** EMBEDDED INTERVIEW PREP - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw22-ei-rtos.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The scenario is a classic: a low-priority task holds a lock, a medium-priority task preempts it, and the high-priority task - the important one - waits behind both, effectively running at the lowest priority in the system. The interviewer watches for one thing: whether you can name what just happened. It is priority inversion, it once rebooted a spacecraft on Mars, and naming it is the interview's toll gate.

**[2 - Plain-English definition]** In plain English, RTOS judgment is a small set of decisions made correctly under questioning. Scheduling: a preemptive, priority-based scheduler runs the highest-priority ready task; tasks block on events instead of spinning, and tickless idle lets the processor sleep when nothing is ready. IPC is chosen by semantics, not habit: a queue carries data between tasks, a binary semaphore signals an event, a mutex owns a resource - and only the mutex carries priority inheritance, the remedy that lends the holder the waiter's priority until the lock is released, which is why the Mars Pathfinder fix worked. Stack sizing is evidence work: each task's stack sized from its call depth and proven by high-water marks, because an overflow corrupts a neighbor silently. Interrupts obey the discipline: short ISRs that defer work to tasks, critical sections kept surgical, shared state treated as guilty until proven atomic. The hands-on proof is the drill pair RTOS Scheduling and RTOS IPC - terminal drills that put the scenario in front of you at interview tempo until the naming is reflexive.

**[3 - Where you already use it]** You already use priority inheritance at an airport: when a delayed passenger will miss the last connection of the night, the desk lends them the front of the queue - temporarily, exactly until their problem clears.

**[4 - Honest trade-off]** The honest trade-off: pattern answers open doors, and one layer down every pattern has conditions - inheritance helps mutexes, not semaphores; preemption helps latency, not fairness. The program teaches the conditions with the pattern, because the senior interview is precisely the layer where conditions live.

**[5 - Sticky analogy]** Think of the RTOS as an air-traffic controller with a rulebook: the skill being interviewed is not memorizing the rules, it is hearing three transmissions at once and knowing which aircraft the rules protect first.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats judgment under pressure as trainable: name the phenomenon, state the remedy, cite the condition. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: the full loop, the dead board, and the sensor node you defend end to end.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Name what just happened
- `[0:08-0:12]` Schedule, choose IPC, inherit
- `[0:12-0:16]` The last connection gets the desk
- `[0:16-0:20]` Patterns carry conditions
- `[0:20-0:23]` The controller's rulebook
- `[0:23-0:26]` Next: the full loop

## Full script (continuous)

The scenario is a classic: a low-priority task holds a lock, a medium-priority task preempts it, and the high-priority task - the important one - waits behind both, effectively running at the lowest priority in the system. The interviewer watches for one thing: whether you can name what just happened. It is priority inversion, it once rebooted a spacecraft on Mars, and naming it is the interview's toll gate. In plain English, RTOS judgment is a small set of decisions made correctly under questioning. Scheduling: a preemptive, priority-based scheduler runs the highest-priority ready task; tasks block on events instead of spinning, and tickless idle lets the processor sleep when nothing is ready. IPC is chosen by semantics, not habit: a queue carries data between tasks, a binary semaphore signals an event, a mutex owns a resource - and only the mutex carries priority inheritance, the remedy that lends the holder the waiter's priority until the lock is released, which is why the Mars Pathfinder fix worked. Stack sizing is evidence work: each task's stack sized from its call depth and proven by high-water marks, because an overflow corrupts a neighbor silently. Interrupts obey the discipline: short ISRs that defer work to tasks, critical sections kept surgical, shared state treated as guilty until proven atomic. The hands-on proof is the drill pair RTOS Scheduling and RTOS IPC - terminal drills that put the scenario in front of you at interview tempo until the naming is reflexive. You already use priority inheritance at an airport: when a delayed passenger will miss the last connection of the night, the desk lends them the front of the queue - temporarily, exactly until their problem clears. The honest trade-off: pattern answers open doors, and one layer down every pattern has conditions - inheritance helps mutexes, not semaphores; preemption helps latency, not fairness. The program teaches the conditions with the pattern, because the senior interview is precisely the layer where conditions live. Think of the RTOS as an air-traffic controller with a rulebook: the skill being interviewed is not memorizing the rules, it is hearing three transmissions at once and knowing which aircraft the rules protect first. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats judgment under pressure as trainable: name the phenomenon, state the remedy, cite the condition. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: the full loop, the dead board, and the sensor node you defend end to end.
