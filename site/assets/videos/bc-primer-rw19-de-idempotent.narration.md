# Run It Twice, Land It Once - Full Explainer Narration Script (Baseline Rework Wave 19)

**Course:** DATA ENGINEERING - INTERSTITIUM LABS  
**Video:** `bc-primer-rw19-de-idempotent.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A load runs, the network hiccups at the worst possible second, and the scheduler - doing exactly its job - runs it again. If the pipeline was built naively, every row now exists twice, revenue is doubled on paper, and the fix is a person with a DELETE statement and a prayer. Nothing failed except the design assumption that things run once. In production, everything runs at least twice; the only question is whether the second run changes the answer.

**[2 - Plain-English definition]** In plain English, an idempotent load produces the same final state no matter how many times it runs - re-runs overwrite or merge by key instead of blindly appending, so a retry is a repair, not a duplication. The program builds this from the failure outward: exactly-once turns out to be two different promises - delivering a record once, and applying its effect once - and only the second one is yours to engineer. Time is the second trap. Event time is when something actually happened; processing time is when your system noticed; late data is the gap between them arriving as a row that belongs to yesterday's window. The Late Data Simulation laboratory makes you live that gap and choose a policy for it. Schema evolution is the third: sources add columns overnight, and the strategies here - contracts, registries, versioned changes - make drift an audited event instead of a silent break. The hands-on proof is the Idempotency Test laboratory: run the load twice, diff the table, and watch it not change.

**[3 - Where you already use it]** You already demand idempotency from a bank transfer: if the app freezes after you press send, you expect one payment when it recovers - not two, and not zero with an apology.

**[4 - Honest trade-off]** The honest trade-off: idempotent designs need keys, merges and bookkeeping that append-only pipelines skip, and they run slower per load. The program prices the alternative honestly: the slowest load is the one a human repairs by hand at midnight.

**[5 - Sticky analogy]** Picture a turnstile that counts entries: idempotency is the turnstile remembering your ticket, so showing it twice still admits you exactly once.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts a silent duplicate as a small lie told at scale. Next, Noah closes the program: distribution, cost, and the capstone build you will narrate on Demo Day.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A DELETE and a prayer
- `[0:08-0:12]` Same state, any run count
- `[0:12-0:16]` One payment, not two
- `[0:16-0:20]` Repairs by hand at midnight
- `[0:20-0:23]` The turnstile remembers
- `[0:23-0:26]` Next: distribution and cost

## Full script (continuous)

A load runs, the network hiccups at the worst possible second, and the scheduler - doing exactly its job - runs it again. If the pipeline was built naively, every row now exists twice, revenue is doubled on paper, and the fix is a person with a DELETE statement and a prayer. Nothing failed except the design assumption that things run once. In production, everything runs at least twice; the only question is whether the second run changes the answer. In plain English, an idempotent load produces the same final state no matter how many times it runs - re-runs overwrite or merge by key instead of blindly appending, so a retry is a repair, not a duplication. The program builds this from the failure outward: exactly-once turns out to be two different promises - delivering a record once, and applying its effect once - and only the second one is yours to engineer. Time is the second trap. Event time is when something actually happened; processing time is when your system noticed; late data is the gap between them arriving as a row that belongs to yesterday's window. The Late Data Simulation laboratory makes you live that gap and choose a policy for it. Schema evolution is the third: sources add columns overnight, and the strategies here - contracts, registries, versioned changes - make drift an audited event instead of a silent break. The hands-on proof is the Idempotency Test laboratory: run the load twice, diff the table, and watch it not change. You already demand idempotency from a bank transfer: if the app freezes after you press send, you expect one payment when it recovers - not two, and not zero with an apology. The honest trade-off: idempotent designs need keys, merges and bookkeeping that append-only pipelines skip, and they run slower per load. The program prices the alternative honestly: the slowest load is the one a human repairs by hand at midnight. Picture a turnstile that counts entries: idempotency is the turnstile remembering your ticket, so showing it twice still admits you exactly once. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts a silent duplicate as a small lie told at scale. Next, Noah closes the program: distribution, cost, and the capstone build you will narrate on Demo Day.
