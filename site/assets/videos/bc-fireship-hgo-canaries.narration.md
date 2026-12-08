# Canaries Earn Their Traffic — Narration Script

**Course:** HELM & GITOPS - ARGO CD / FLUX  
**Video:** `bc-fireship-hgo-canaries.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Canaries earn their traffic: the sharp edges of GitOps are secrets, policy and release risk. Secrets live in Git only encrypted - SOPS or sealed secrets - because the repository is now the control plane; policy engines like Kyverno guard the contract so a bad manifest is refused before reconciliation. Progressive delivery then stages the release itself: Argo Rollouts or Flagger shift traffic to the canary in steps, watch the metrics that define health, and promote or roll back on evidence. A canary without metric gates is just a slower full deploy; with them, release risk becomes a measured quantity.

## Voiceover cues

- `[0:04–0:10]` Secrets: encrypted in Git
- `[0:10–0:16]` Policy: refused when wrong
- `[0:16–0:22]` Canary: staged traffic
- `[0:22–0:26]` Gates: metrics decide

## Full script

Welcome to Interstitium Labs. Secrets: encrypted in Git Policy: refused when wrong Canary: staged traffic Gates: metrics decide This is a captioned preview; full voiceover ships with the next render pass.
