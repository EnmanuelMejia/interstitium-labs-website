# WHERE Filters Rows, HAVING Filters Groups - Full Explainer Narration Script (Baseline Rework Wave 36)

**Course:** ORACLE SQL AND PL SQL 1Z0-071 - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw36-osql-having.mp4` (narrated final, 159s, 1280x720)  
**Hosts:** Noah AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V27, 2026-10-30. Expressive Kokoro narration by Noah AI (Kokoro am_michael) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.7 dB, max -1.5 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The aggregate in WHERE is the error this module is named after: a perfectly reasonable-looking query asking for groups whose total exceeds a threshold, written in the clause that runs before groups exist. SQL did not reject your idea - it rejected your timing, and logical query order is the whole explanation.

**[2 - Plain-English definition]** In plain English, SQL clauses execute in a fixed logical order, whatever order you typed them in: FROM gathers rows, WHERE filters individual rows, GROUP BY gathers rows into groups, HAVING filters whole groups - including by aggregates like SUM and COUNT - and SELECT finally shapes the output. An aggregate is a summary over a group, so it cannot be tested in WHERE: at that moment there are no groups and no sums yet, only rows.

**[3 - Where you already use it]** You already respect this order in a kitchen count: you cannot ask which shelves hold more than ten tins until someone has grouped the stock by shelf - filtering items and filtering shelves are two different passes. The hands-on drill, WHERE vs HAVING, walks one query both ways, and the Aggregate with HAVING lab then does real reporting work: rank within groups, top-N per group, the queries interviews actually ask.

**[4 - Honest trade-off]** The honest trade-off: the rule is simple and the temptation is permanent, because HAVING runs later and can cost more on huge data - filtering rows early in WHERE, whenever the condition allows it, is the performance habit the 1Z0-071 exam and the job both reward. Knowing the order is knowing which clause a condition belongs in, and that judgment is the skill.

**[5 - Sticky analogy]** Think of WHERE as the bouncer checking individuals at the door and HAVING as the fire marshal counting the rooms: both say no, at different moments, for different reasons - and arguing with the wrong one changes nothing.

**[Close - synthesis + soft CTA]** Learn the logical order, filter rows in WHERE and groups in HAVING, and let the aggregate-in-WHERE error earn timing as a first-class SQL instinct. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Noah AI, hosting with Genesis AI alongside me in this program.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Right idea, wrong moment
- `[0:08-0:12]` An order, not a suggestion
- `[0:12-0:16]` Count shelves after grouping
- `[0:16-0:20]` Early filtering is cheaper
- `[0:20-0:23]` Bouncer and fire marshal
- `[0:23-0:26]` Timing is the instinct

## Full script (continuous)

The aggregate in WHERE is the error this module is named after: a perfectly reasonable-looking query asking for groups whose total exceeds a threshold, written in the clause that runs before groups exist. SQL did not reject your idea - it rejected your timing, and logical query order is the whole explanation. In plain English, SQL clauses execute in a fixed logical order, whatever order you typed them in: FROM gathers rows, WHERE filters individual rows, GROUP BY gathers rows into groups, HAVING filters whole groups - including by aggregates like SUM and COUNT - and SELECT finally shapes the output. An aggregate is a summary over a group, so it cannot be tested in WHERE: at that moment there are no groups and no sums yet, only rows. You already respect this order in a kitchen count: you cannot ask which shelves hold more than ten tins until someone has grouped the stock by shelf - filtering items and filtering shelves are two different passes. The hands-on drill, WHERE vs HAVING, walks one query both ways, and the Aggregate with HAVING lab then does real reporting work: rank within groups, top-N per group, the queries interviews actually ask. The honest trade-off: the rule is simple and the temptation is permanent, because HAVING runs later and can cost more on huge data - filtering rows early in WHERE, whenever the condition allows it, is the performance habit the 1Z0-071 exam and the job both reward. Knowing the order is knowing which clause a condition belongs in, and that judgment is the skill. Think of WHERE as the bouncer checking individuals at the door and HAVING as the fire marshal counting the rooms: both say no, at different moments, for different reasons - and arguing with the wrong one changes nothing. Learn the logical order, filter rows in WHERE and groups in HAVING, and let the aggregate-in-WHERE error earn timing as a first-class SQL instinct. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Noah AI, hosting with Genesis AI alongside me in this program.
