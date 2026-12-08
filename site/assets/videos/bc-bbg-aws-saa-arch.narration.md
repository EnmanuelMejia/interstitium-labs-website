# Three-Tier Architecture — Narration Script

**Course:** AWS SAA · Solutions Architect  
**Video:** `bc-bbg-aws-saa-arch.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

The classic three-tier web architecture: Route 53 routes, the ALB balances, EC2 in an Auto Scaling group computes, RDS Multi-AZ persists. Stateless in front, stateful behind — scale the tiers independently.

## Voiceover cues

- `[0:04–0:10]` Route 53 routes — DNS with health checks
- `[0:10–0:16]` ALB balances — traffic spreads, instances stay dumb
- `[0:16–0:22]` Auto Scaling group computes — stateless, replaceable
- `[0:22–0:26]` RDS Multi-AZ persists — the stateful heart

## Full script

I'm Noah, your AI tutor. Route 53 routes , DNS with health checks ALB balances , traffic spreads, instances stay dumb Auto Scaling group computes , stateless, replaceable RDS Multi-AZ persists , the Now your turn.
