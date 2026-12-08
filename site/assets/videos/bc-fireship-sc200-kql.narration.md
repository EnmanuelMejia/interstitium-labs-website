# KQL in 100 Seconds — Narration Script

**Course:** SC-200 · Security Operations  
**Video:** `bc-fireship-sc200-kql.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

KQL: take the table, filter the time window, summarize by the field that matters, sort the guilty to the top. Pipe everything, summarize always — the query is the investigation.

## Voiceover cues

- `[0:04–0:10]` The table first — SigninLogs, SecurityEvent
- `[0:10–0:16]` where TimeGenerated > ago(1d) — bound the blast
- `[0:16–0:22]` summarize count() by the suspicious field
- `[0:22–0:26]` Sort descending — the guilty float up

## Full script

I'm Noah, your AI tutor. The table first , SigninLogs, SecurityEvent where TimeGenerated ago(1d) , bound the blast summarize count() by the suspicious field Sort descending , the guilty Now your turn.
