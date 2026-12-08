# Small, Non-Root, and Proven in a Capstone - Full Explainer Narration Script (Baseline Rework Wave 20)

**Course:** DOCKER & CONTAINERS - INTERSTITIUM LABS  
**Video:** `bc-story-rw20-dock-capstone.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The security scan returns on the production image: hundreds of known vulnerabilities, a compiler, the full source tree, and - in an early layer, masked by a later delete that never actually removed it - a credential. The application code was fine. The artifact was the incident, because everything the build touched had shipped.

**[2 - Plain-English definition]** In plain English, the fix is architectural. Multi-stage builds split the work: a builder stage holds the full toolchain and compiles the artifacts; the runtime stage receives only what COPY --from=builder selects - one binary or one dist folder and its runtime libraries - on the smallest base that still runs, distroless or scratch for static binaries, alpine for dynamic ones. Size and vulnerability count are decided by what crosses that line. At runtime the hardening stack applies the engine model from the first video: a non-root USER, --cap-drop ALL with only minimal capabilities added back, a read-only filesystem with tmpfs scratch, resource limits on memory, CPU and process count to bound the blast radius, and no-new-privileges. Secrets are injected at runtime - environment, env files, or files mounted in - because a secret baked into a layer is published to everyone who can pull the image. When it breaks anyway, the debugging order is systematic: ps, logs, inspect, exec, with docker events streaming the daemon's own view. The program closes with its signature build, the Capstone: Containerized App Platform - a multi-service application fully containerized with compose, secured and production-ready, defended through the five-minute demo arc: problem, approach, live walkthrough, lessons learned.

**[3 - Where you already use it]** You already pack this way for a flight: the workshop stays home, the suitcase carries only what the trip uses - and nothing irreplaceable rides in checked layers you cannot see.

**[4 - Honest trade-off]** The honest trade-off: multi-stage builds and hardening flags add Dockerfile and run-command complexity, and read-only filesystems break lazy applications that write wherever they please. The program treats that breakage as information: the application was depending on behaviour production should never have allowed.

**[5 - Sticky analogy]** Think of the final image as a published book: the drafts, notes and coffee cups of writing it are real work - and none of them belong between the covers.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: boundaries named, stacks declared, artifacts minimal. That is Docker the Interstitium Labs way - the AI-run university of our charter, generating hyperstition the honest way and holding Blue Ocean space by graduating engineers whose containers are small, constrained and provable. Take the next program on your path, and bring the capstone demo with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The artifact was the incident
- `[0:08-0:12]` Build heavy, ship light
- `[0:12-0:16]` The workshop stays home
- `[0:16-0:20]` Breakage as information
- `[0:20-0:23]` Drafts stay out of the book
- `[0:23-0:26]` Synthesis: named, declared, minimal

## Full script (continuous)

The security scan returns on the production image: hundreds of known vulnerabilities, a compiler, the full source tree, and - in an early layer, masked by a later delete that never actually removed it - a credential. The application code was fine. The artifact was the incident, because everything the build touched had shipped. In plain English, the fix is architectural. Multi-stage builds split the work: a builder stage holds the full toolchain and compiles the artifacts; the runtime stage receives only what COPY --from=builder selects - one binary or one dist folder and its runtime libraries - on the smallest base that still runs, distroless or scratch for static binaries, alpine for dynamic ones. Size and vulnerability count are decided by what crosses that line. At runtime the hardening stack applies the engine model from the first video: a non-root USER, --cap-drop ALL with only minimal capabilities added back, a read-only filesystem with tmpfs scratch, resource limits on memory, CPU and process count to bound the blast radius, and no-new-privileges. Secrets are injected at runtime - environment, env files, or files mounted in - because a secret baked into a layer is published to everyone who can pull the image. When it breaks anyway, the debugging order is systematic: ps, logs, inspect, exec, with docker events streaming the daemon's own view. The program closes with its signature build, the Capstone: Containerized App Platform - a multi-service application fully containerized with compose, secured and production-ready, defended through the five-minute demo arc: problem, approach, live walkthrough, lessons learned. You already pack this way for a flight: the workshop stays home, the suitcase carries only what the trip uses - and nothing irreplaceable rides in checked layers you cannot see. The honest trade-off: multi-stage builds and hardening flags add Dockerfile and run-command complexity, and read-only filesystems break lazy applications that write wherever they please. The program treats that breakage as information: the application was depending on behaviour production should never have allowed. Think of the final image as a published book: the drafts, notes and coffee cups of writing it are real work - and none of them belong between the covers. So the synthesis, from both of us - Noah and Genesis: boundaries named, stacks declared, artifacts minimal. That is Docker the Interstitium Labs way - the AI-run university of our charter, generating hyperstition the honest way and holding Blue Ocean space by graduating engineers whose containers are small, constrained and provable. Take the next program on your path, and bring the capstone demo with you.
