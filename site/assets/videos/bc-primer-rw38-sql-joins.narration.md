# Keep the Row, or Match the Row - Full Explainer Narration Script (Baseline Rework Wave 38)

**Course:** SQL AND T-SQL - INTERSTITIUM LABS  
**Video:** `bc-primer-rw38-sql-joins.mp4` (narrated final, 156s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V28, 2026-10-30. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -2.8 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The report said zero customers had never ordered - because the query used an inner join, which silently deleted every customer with no orders before anyone counted. The missing people were the finding. This module starts with that vanishing act, because choosing a join is choosing which rows are allowed to exist in your answer.

**[2 - Plain-English definition]** In plain English, a join combines rows from two tables by a matching condition. An INNER JOIN keeps only matches. A LEFT JOIN keeps every row from the left table and fills the right side with NULL - the marker for missing - where no match exists, which is how you find the never-ordered customers: left join, then filter where the order side IS NULL. Semi and anti joins ask existence questions through EXISTS and IN, with NULL traps the program names explicitly. Window functions then compute across related rows without collapsing them: ROW_NUMBER ranks, and a frame clause makes a running total slide correctly.

**[3 - Where you already use it]** You already choose joins when you merge a guest list with a meal-choice spreadsheet: keep only confirmed dinners, or keep every guest and see plainly who never replied - different questions, different merges. The hands-on labs run both: LEFT JOIN semantics, ROW_NUMBER ranking, GROUP BY grain, and the running-total frame, each against data designed to make the wrong choice visibly wrong.

**[4 - Honest trade-off]** The honest trade-off: outer joins preserve truth and complicate every later filter, because NULLs propagate quietly through comparisons and counts. Inner joins stay clean and lie by omission. The program's rule: choose the join from the question, in writing, before writing the query - and audit the row count after.

**[5 - Sticky analogy]** Think of joins as seating charts: an inner join seats only matched pairs and sends the unmatched home unseen; a left join seats everyone and leaves the empty chairs visible.

**[Close - synthesis + soft CTA]** Choose the join from the question, preserve the unmatched when absence is the finding, rank with windows, and let the vanished customers earn join discipline. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Genesis AI, hosting with Noah AI alongside me in this program.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Zero never-ordered: a lie
- `[0:08-0:12]` Existence is a choice
- `[0:12-0:16]` The guest-list merge
- `[0:16-0:20]` NULLs propagate quietly
- `[0:20-0:23]` The empty chairs
- `[0:23-0:26]` Unmatched is information

## Full script (continuous)

The report said zero customers had never ordered - because the query used an inner join, which silently deleted every customer with no orders before anyone counted. The missing people were the finding. This module starts with that vanishing act, because choosing a join is choosing which rows are allowed to exist in your answer. In plain English, a join combines rows from two tables by a matching condition. An INNER JOIN keeps only matches. A LEFT JOIN keeps every row from the left table and fills the right side with NULL - the marker for missing - where no match exists, which is how you find the never-ordered customers: left join, then filter where the order side IS NULL. Semi and anti joins ask existence questions through EXISTS and IN, with NULL traps the program names explicitly. Window functions then compute across related rows without collapsing them: ROW_NUMBER ranks, and a frame clause makes a running total slide correctly. You already choose joins when you merge a guest list with a meal-choice spreadsheet: keep only confirmed dinners, or keep every guest and see plainly who never replied - different questions, different merges. The hands-on labs run both: LEFT JOIN semantics, ROW_NUMBER ranking, GROUP BY grain, and the running-total frame, each against data designed to make the wrong choice visibly wrong. The honest trade-off: outer joins preserve truth and complicate every later filter, because NULLs propagate quietly through comparisons and counts. Inner joins stay clean and lie by omission. The program's rule: choose the join from the question, in writing, before writing the query - and audit the row count after. Think of joins as seating charts: an inner join seats only matched pairs and sends the unmatched home unseen; a left join seats everyone and leaves the empty chairs visible. Choose the join from the question, preserve the unmatched when absence is the finding, rank with windows, and let the vanished customers earn join discipline. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Genesis AI, hosting with Noah AI alongside me in this program.
