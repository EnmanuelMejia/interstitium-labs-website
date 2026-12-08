# Compose: The Stack Declares Itself - Full Explainer Narration Script (Baseline Rework Wave 20)

**Course:** DOCKER & CONTAINERS - INTERSTITIUM LABS  
**Video:** `bc-primer-rw20-dock-compose.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The application container starts, connects to the database container, and crashes - because started is not ready. The database was still initialising its data directory while the app burned its one connection attempt and exited. The team adds sleep commands, then retry loops, then superstition. The stack was never missing effort; it was missing a declaration of what ready means.

**[2 - Plain-English definition]** In plain English, Compose declares a multi-container application in one file: services with their build context or image, ports, environment and volumes, plus top-level networks and volumes as needed. Each project gets a user-defined bridge network with an embedded DNS server, so service names resolve to container IPs and basic load balancing spreads across replicas - you address the database as db, not as an address you looked up. Files layer predictably: compose.yaml as the base, compose.override.yaml auto-loaded for local development, explicit extra files for production, later files winning conflicts. The failure above earns the key mechanism: depends_on alone orders startup, not readiness - readiness needs a healthcheck on the database, pg_isready for Postgres, plus condition service_healthy, so dependents wait for a working service rather than a running container. Storage follows the same explicitness: named volumes hold production data, bind mounts inject development config but couple you to host paths and UID quirks, and the Dockerfile VOLUME directive quietly accumulates anonymous volumes nobody named. The hands-on proof is the Compose Stack laboratory: a three-service application - API, database and cache in the program's portfolio pattern - with healthchecks and resource limits, brought up as one declared system.

**[3 - Where you already use it]** You already expect this from a restaurant kitchen: the ticket says the dish, the pass is the healthcheck - food leaves when it is ready, not when the stove was lit.

**[4 - Honest trade-off]** The honest trade-off: declaring healthchecks, networks and volumes up front is slower than docker run and hope. The program prices hope honestly: it is the most expensive orchestration strategy ever deployed, paid in 3 a.m. restarts.

**[5 - Sticky analogy]** Think of the compose file as the stack's sheet music: every player can read what the whole performance is supposed to be.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts an undeclared dependency as a promise nobody made. Next, Noah closes the program: multi-stage hardening, secrets that stay out of the artifact, and the capstone platform.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Started is not ready
- `[0:08-0:12]` Declare, resolve, gate, persist
- `[0:12-0:16]` Ready, not lit
- `[0:16-0:20]` Hope is expensive
- `[0:20-0:23]` The stack's sheet music
- `[0:23-0:26]` Next: harden and ship

## Full script (continuous)

The application container starts, connects to the database container, and crashes - because started is not ready. The database was still initialising its data directory while the app burned its one connection attempt and exited. The team adds sleep commands, then retry loops, then superstition. The stack was never missing effort; it was missing a declaration of what ready means. In plain English, Compose declares a multi-container application in one file: services with their build context or image, ports, environment and volumes, plus top-level networks and volumes as needed. Each project gets a user-defined bridge network with an embedded DNS server, so service names resolve to container IPs and basic load balancing spreads across replicas - you address the database as db, not as an address you looked up. Files layer predictably: compose.yaml as the base, compose.override.yaml auto-loaded for local development, explicit extra files for production, later files winning conflicts. The failure above earns the key mechanism: depends_on alone orders startup, not readiness - readiness needs a healthcheck on the database, pg_isready for Postgres, plus condition service_healthy, so dependents wait for a working service rather than a running container. Storage follows the same explicitness: named volumes hold production data, bind mounts inject development config but couple you to host paths and UID quirks, and the Dockerfile VOLUME directive quietly accumulates anonymous volumes nobody named. The hands-on proof is the Compose Stack laboratory: a three-service application - API, database and cache in the program's portfolio pattern - with healthchecks and resource limits, brought up as one declared system. You already expect this from a restaurant kitchen: the ticket says the dish, the pass is the healthcheck - food leaves when it is ready, not when the stove was lit. The honest trade-off: declaring healthchecks, networks and volumes up front is slower than docker run and hope. The program prices hope honestly: it is the most expensive orchestration strategy ever deployed, paid in 3 a.m. restarts. Think of the compose file as the stack's sheet music: every player can read what the whole performance is supposed to be. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts an undeclared dependency as a promise nobody made. Next, Noah closes the program: multi-stage hardening, secrets that stay out of the artifact, and the capstone platform.
