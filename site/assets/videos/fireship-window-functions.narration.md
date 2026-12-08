# SQL Window Functions — Narration Script

**Course:** IL-15 · Data Engineering & Analytics Interview Prep  
**Video:** `fireship-window-functions.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

RANK() OVER (PARTITION BY dept ORDER BY salary DESC): every department gets its own leaderboard without collapsing a single row.

## Voiceover cues

- `[0:04–0:10]` PARTITION BY splits the table into independent groups
- `[0:10–0:16]` ORDER BY ranks inside each group
- `[0:16–0:22]` RANK() assigns the leaderboard position
- `[0:22–0:26]` Aggregation — without losing a single row

## Full script

I'm Noah, your AI tutor. PARTITION BY splits the table into independent groups ORDER BY ranks inside each group RANK() assigns the leaderboard position Aggregation, without losing Now your turn.
