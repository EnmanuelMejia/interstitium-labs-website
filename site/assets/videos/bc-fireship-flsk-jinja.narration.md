# Escaping Is the Default — Narration Script

**Course:** FLASK 3.1 - BUILD & RUN THE CURRENT WAY  
**Video:** `bc-fireship-flsk-jinja.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Jinja in Flask: escaping, inheritance and blueprint assets. Jinja2 autoescapes template output by default, and marking user input safe re-enables stored XSS - trusted rich text is sanitized with a library instead. Template inheritance mirrors the one-base-layout discipline: extends and block give every page the same skeleton, includes compose fixed partials, and static files are always referenced through url_for so prefixes and CDNs never break an asset path.

## Voiceover cues

- `[0:04–0:10]` Escape: on by default
- `[0:10–0:16]` Safe: never on user input
- `[0:16–0:22]` Inherit: one base layout
- `[0:22–0:26]` Static: always via url_for

## Full script

Welcome to Interstitium Labs. Escape: on by default Safe: never on user input Inherit: one base layout Static: always via url_for This is a captioned preview; full voiceover ships with the next render pass.
