# IAM Policy Evaluation: The Gauntlet — Narration Script

**Course:** AWS SCS · Security Specialty  
**Video:** `bc-bbg-aws-scs-iam.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

IAM evaluation order: explicit deny wins over everything, then explicit allow, then default deny. SCPs, identity policies, and resource policies all vote — one deny anywhere kills the request.

## Voiceover cues

- `[0:04–0:10]` Explicit deny — wins over everything, always
- `[0:10–0:16]` Explicit allow — needed from identity OR resource
- `[0:16–0:22]` Default deny — silence means no
- `[0:22–0:26]` One deny anywhere — SCP, identity, or resource — kills it

## Full script

I'm Noah, your AI tutor. Explicit deny , wins over everything, always Explicit allow , needed from identity OR resource Default deny , silence means no One deny anywhere , SCP, identity, or resource , Now your turn.
