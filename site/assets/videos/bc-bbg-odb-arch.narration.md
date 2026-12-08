# Oracle Architecture: SGA and Friends — Narration Script

**Course:** ORACLE DB · Database Admin  
**Video:** `bc-bbg-odb-arch.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

Oracle architecture: the SGA caches data and SQL, the PGA sorts per session, background processes do the writing. Memory structures plus processes — know which does what.

## Voiceover cues

- `[0:04–0:10]` SGA: shared memory — buffer cache, shared pool
- `[0:10–0:16]` PGA: per-session — sorts and hashes
- `[0:16–0:22]` DBWn writes dirty blocks — LGWR writes redo
- `[0:22–0:26]` Instance = SGA + processes — database = files

## Full script

I'm Noah, your AI tutor. SGA: shared memory , buffer cache, shared pool PGA: per-session , sorts and hashes DBWn writes dirty blocks , LGWR writes redo Instance equals SGA processes , database Now your turn.
