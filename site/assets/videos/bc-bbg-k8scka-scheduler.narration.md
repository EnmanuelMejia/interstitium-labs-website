# Where Does the Pod Land? — Narration Script

**Course:** CKA · Advanced Kubernetes Administration  
**Video:** `bc-bbg-k8scka-scheduler.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

The kube-scheduler in action: a pod requests 2 CPU, full nodes are filtered out, the least-loaded node wins — filter, then score.

## Voiceover cues

- `[0:04–0:10]` Three nodes · one is full · the pod needs 2 CPU
- `[0:10–0:16]` Filter: the full node is out
- `[0:16–0:22]` Score: the least-loaded node wins — scheduled
- `[0:22–0:26]` Filter the infeasible, score the rest — the scheduler is an optimizer

## Full script

I'm Noah, your AI tutor. Three nodes , one is full , the pod needs 2 CPU Filter: the full node is out Score: the least-loaded node wins , scheduled Filter the infeasible, score the rest , the scheduler is Now your turn.
