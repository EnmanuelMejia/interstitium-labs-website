# From Session to Server — Narration Script

**Course:** FLASK 3.1 - BUILD & RUN THE CURRENT WAY  
**Video:** `bc-primer-flsk-scale.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Sessions are transactions, and the road from flask run to production is one discipline: db.session stages objects and nothing persists until commit, with rollback required after a failed commit; Flask-Migrate wraps Alembic so schema revisions are reviewed before they run. Identity is built, not shipped - signed-cookie sessions are readable by design, Werkzeug hashing is the only acceptable password storage, and Flask-Login supplies the loader and protection. Blueprints then structure the growing app, and tests, error handling and logging carry it to a real server.

## Voiceover cues

- `[0:04–0:10]` Session: commit or roll back
- `[0:10–0:16]` Migrate: review the revision
- `[0:16–0:22]` Login: identity, built honestly
- `[0:22–0:26]` Deploy: tested, logged, real

## Full script

Welcome to Interstitium Labs. Session: commit or roll back Migrate: review the revision Login: identity, built honestly Deploy: tested, logged, real This is a captioned preview; full voiceover ships with the next render pass.
