# Charts as Contracts — Narration Script

**Course:** HELM & GITOPS - ARGO CD / FLUX  
**Video:** `bc-bbg-hgo-contracts.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

Charts as contracts: a Helm chart is a versioned package of Kubernetes templates plus the values that parameterize them, and Helm 4 - 4.3.0, server-side apply by default - is treated as a contract system. Chart.yaml and values.yaml state what can be configured, the Go-template rendering model with helpers keeps that configuration honest, and dependencies are pinned through subcharts and OCI repositories rather than left floating. Releases then have a lifecycle worth engineering: install, upgrade, roll back and recover, with hooks and chart testing guarding the transitions. A chart whose contract is vague breaks in production precisely where it was vague.

## Voiceover cues

- `[0:04–0:10]` Contract: Chart.yaml & values
- `[0:10–0:16]` Render: deterministic templates
- `[0:16–0:22]` Deps: pinned & versioned
- `[0:22–0:26]` Lifecycle: upgrade & rollback

## Full script

Welcome to Interstitium Labs. Contract: Chart.yaml & values Render: deterministic templates Deps: pinned & versioned Lifecycle: upgrade & rollback This is a captioned preview; full voiceover ships with the next render pass.
