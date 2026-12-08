# Queues That Keep Promises - Full Explainer Narration Script (Baseline Rework Wave 20)

**Course:** .NET ENGINEERING ACADEMY - INTERSTITIUM LABS  
**Video:** `bc-primer-rw20-dne-queue.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Two reviewers open the same evidence item at 9:00, both spend the hour, and at 10:00 the system accepts both reviews - an hour of expert time burned and, worse, two verdicts where the record wants one. The queue offered the item twice because claiming was a read followed by a write, and in the gap between them, a second claim walked in. Concurrency bugs in legal software do not corrupt data; they corrupt confidence in the record.

**[2 - Plain-English definition]** In plain English, a review queue keeps three promises. First, claiming is atomic: taking an item is a single indivisible operation - compare-and-swap, a conditional update, the database's guarantee - so exactly one reviewer owns an item at any moment; the laboratory Review Queue: Atomic Claims, Tenant Walls, Leases makes you build the claim so it cannot be taken twice, then attack it. Second, tenancy is a wall, not a filter: items belong to cases, cases belong to tenants, and every query runs inside a tenant boundary enforced by construction, because a cross-case leak in legal software is a confidentiality breach, not a display bug. Third, leases respect the human clock: claimed work carries an expiry, so an item abandoned by lunch returns to the queue by policy instead of waiting for its reviewer to return from leave - the lease is the system's admission that humans get interrupted. The companion project faces outward: Living With a Feed You Don't Control - court updates arrive by ingestion from a source whose timing, duplicates and corrections you do not command, so the system reconciles rather than trusts, and treats legal time - deadlines computed by rules, not by vibes - as data with consequences.

**[3 - Where you already use it]** You already run atomic claims at a coat check: one ticket, one coat, and the ticket is surrendered on return - nobody else can claim your coat with a similar number and a confident manner.

**[4 - Honest trade-off]** The honest trade-off: atomic claims, tenant enforcement and lease management are real machinery for what looks like a list of documents. The program prices the list honestly: it is a list that courts, clients and opposing counsel will eventually read.

**[5 - Sticky analogy]** Think of the queue as a evidence locker with a sign-out ledger in ink: the formality is not bureaucracy - it is what makes the word 'the' item mean something.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts a double-claimed review as a promise the system made twice. Next, Noah closes the academy: the hold-notices capstone, composed, deployed and defended at professional standard.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Offered twice, worked twice
- `[0:08-0:12]` Claim, wall, lease, reconcile
- `[0:12-0:16]` One ticket, one coat
- `[0:16-0:20]` A list courts will read
- `[0:20-0:23]` The sign-out ledger
- `[0:23-0:26]` Next: the capstone defence

## Full script (continuous)

Two reviewers open the same evidence item at 9:00, both spend the hour, and at 10:00 the system accepts both reviews - an hour of expert time burned and, worse, two verdicts where the record wants one. The queue offered the item twice because claiming was a read followed by a write, and in the gap between them, a second claim walked in. Concurrency bugs in legal software do not corrupt data; they corrupt confidence in the record. In plain English, a review queue keeps three promises. First, claiming is atomic: taking an item is a single indivisible operation - compare-and-swap, a conditional update, the database's guarantee - so exactly one reviewer owns an item at any moment; the laboratory Review Queue: Atomic Claims, Tenant Walls, Leases makes you build the claim so it cannot be taken twice, then attack it. Second, tenancy is a wall, not a filter: items belong to cases, cases belong to tenants, and every query runs inside a tenant boundary enforced by construction, because a cross-case leak in legal software is a confidentiality breach, not a display bug. Third, leases respect the human clock: claimed work carries an expiry, so an item abandoned by lunch returns to the queue by policy instead of waiting for its reviewer to return from leave - the lease is the system's admission that humans get interrupted. The companion project faces outward: Living With a Feed You Don't Control - court updates arrive by ingestion from a source whose timing, duplicates and corrections you do not command, so the system reconciles rather than trusts, and treats legal time - deadlines computed by rules, not by vibes - as data with consequences. You already run atomic claims at a coat check: one ticket, one coat, and the ticket is surrendered on return - nobody else can claim your coat with a similar number and a confident manner. The honest trade-off: atomic claims, tenant enforcement and lease management are real machinery for what looks like a list of documents. The program prices the list honestly: it is a list that courts, clients and opposing counsel will eventually read. Think of the queue as a evidence locker with a sign-out ledger in ink: the formality is not bureaucracy - it is what makes the word 'the' item mean something. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts a double-claimed review as a promise the system made twice. Next, Noah closes the academy: the hold-notices capstone, composed, deployed and defended at professional standard.
