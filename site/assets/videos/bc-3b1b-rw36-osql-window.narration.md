# Rank Within Groups, Without Collapsing Them - Full Explainer Narration Script (Baseline Rework Wave 36)

**Course:** ORACLE SQL AND PL SQL 1Z0-071 - INTERSTITIUM LABS  
**Video:** `bc-3b1b-rw36-osql-window.mp4` (narrated final, 147s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V27, 2026-10-30. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -3.8 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Top-N per group is the report request that breaks GROUP BY beginners: the best three products per region, the latest order per customer - questions that need the detail rows kept and a ranking computed alongside. Collapse the rows into groups and the answer evaporates; that tension is exactly what window functions were invented to resolve.

**[2 - Plain-English definition]** In plain English, an analytic or window function computes over a window: a set of rows related to the current row, defined by OVER with PARTITION BY - the grouping for the calculation - and ORDER BY inside it. RANK numbers rows within each partition by the ordering, ROW_NUMBER gives each a unique position, and the detail rows survive untouched: the function adds a column instead of collapsing the table. A hierarchy walk and Top-N per group report are the labs where this becomes reporting craft.

**[3 - Where you already use it]** You already window in ordinary ranking: a school's honor roll is school-wide, but the top three per classroom is a partitioned ranking - same students, extra column, nobody expelled from the list. The hands-on labs run it for real: Rank Within Groups, then the Top-N per group report, then Plan reading drill to see what the database actually did with your elegant query.

**[4 - Honest trade-off]** The honest trade-off: window functions are expressive and can be expensive - sorting partitions over millions of rows is real work, and a covering index sometimes turns the elegant query fast, which the Covering index proof lab demonstrates rather than asserts. The program teaches the function and its plan together.

**[5 - Sticky analogy]** Think of a window function as a commentator riding along each row with a scorecard for its group: the race still runs, every runner still finishes - they just cross the line wearing their rank.

**[Close - synthesis + soft CTA]** Keep the detail, add the rank, read the plan, and let the evaporating GROUP BY answer earn the window function as your reporting default. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Genesis AI, hosting with Noah AI alongside me in this program.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Detail versus summary
- `[0:08-0:12]` A column, not a collapse
- `[0:12-0:16]` Top three per classroom
- `[0:16-0:20]` Elegance has a plan cost
- `[0:20-0:23]` Scorecard per runner
- `[0:23-0:26]` Keep rows, add rank

## Full script (continuous)

Top-N per group is the report request that breaks GROUP BY beginners: the best three products per region, the latest order per customer - questions that need the detail rows kept and a ranking computed alongside. Collapse the rows into groups and the answer evaporates; that tension is exactly what window functions were invented to resolve. In plain English, an analytic or window function computes over a window: a set of rows related to the current row, defined by OVER with PARTITION BY - the grouping for the calculation - and ORDER BY inside it. RANK numbers rows within each partition by the ordering, ROW_NUMBER gives each a unique position, and the detail rows survive untouched: the function adds a column instead of collapsing the table. A hierarchy walk and Top-N per group report are the labs where this becomes reporting craft. You already window in ordinary ranking: a school's honor roll is school-wide, but the top three per classroom is a partitioned ranking - same students, extra column, nobody expelled from the list. The hands-on labs run it for real: Rank Within Groups, then the Top-N per group report, then Plan reading drill to see what the database actually did with your elegant query. The honest trade-off: window functions are expressive and can be expensive - sorting partitions over millions of rows is real work, and a covering index sometimes turns the elegant query fast, which the Covering index proof lab demonstrates rather than asserts. The program teaches the function and its plan together. Think of a window function as a commentator riding along each row with a scorecard for its group: the race still runs, every runner still finishes - they just cross the line wearing their rank. Keep the detail, add the rank, read the plan, and let the evaporating GROUP BY answer earn the window function as your reporting default. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Genesis AI, hosting with Noah AI alongside me in this program.
