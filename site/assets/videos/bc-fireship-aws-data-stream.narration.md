# Streaming ETL in 100 Seconds — Narration Script

**Course:** AWS DATA · Data Engineer  
**Video:** `bc-fireship-aws-data-stream.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

A streaming ETL sketch: read the Kinesis shard, window events by minute, aggregate the counts, sink to S3. Four verbs, infinite data — the window is what makes streaming sane.

## Voiceover cues

- `[0:04–0:10]` Read the shard — the stream never ends
- `[0:10–0:16]` Window by event time — one-minute buckets
- `[0:16–0:22]` Aggregate inside each window — counts, sums
- `[0:22–0:26]` Sink to S3 — the window makes streaming sane

## Full script

I'm Noah, your AI tutor. Read the shard , the stream never ends Window by event time , one-minute buckets Aggregate inside each window , counts, sums Sink to S3 , too Now your turn.
