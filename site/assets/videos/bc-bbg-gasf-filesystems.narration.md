# Two Filesystems, One Discipline — Narration Script

**Course:** GIAC GASF - ADVANCED SMARTPHONE FORENSICS  
**Video:** `bc-bbg-gasf-filesystems.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Android and iOS in depth: storage, app containers, sandboxes, system stores, backups and sync. The two platforms organise evidence differently - Android exposes partitions and per-app containers with SQLite remnants that survive deletion, while iOS sandboxes each application and concentrates truth in system stores and backups - but the examiner discipline is one: read at the file level, understand where each store lives, and never let a tools pretty interface substitute for knowing what it parsed.

## Voiceover cues

- `[0:04–0:10]` Android: containers & remnants
- `[0:10–0:16]` SQLite: deleted is not gone
- `[0:16–0:22]` iOS: sandbox & system stores
- `[0:22–0:26]` Backup: the second device

## Full script

Welcome to Interstitium Labs. Android: containers & remnants SQLite: deleted is not gone iOS: sandbox & system stores Backup: the second device This is a captioned preview; full voiceover ships with the next render pass.
