# Job Control and Signals — Narration Script

**Course:** BASH / POSIX SHELL SCRIPTING  
**Video:** `bc-primer-bash-signals.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Job control and signals: the shell supervises processes - suspending, backgrounding, and resuming jobs - while signals negotiate endings: SIGTERM asks politely, SIGKILL decides, and trap turns a signal into scripted behavior. Operable scripts are written with the supervisor in mind.

## Voiceover cues

- `[0:04–0:10]` Suspend: Ctrl-Z pauses the foreground
- `[0:10–0:16]` Resume: fg and bg place the job
- `[0:16–0:22]` Ask: SIGTERM is a request
- `[0:22–0:26]` Trap: signals become script behavior

## Full script

Welcome to Interstitium Labs. Suspend: Ctrl-Z pauses the foreground Resume: fg and bg place the job Ask: SIGTERM is a request Trap: signals become script behavior This is a captioned preview; full voiceover ships with the next render pass.
