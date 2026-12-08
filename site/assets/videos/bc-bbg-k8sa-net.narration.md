# Pod Networking: Flat and Simple — Narration Script

**Course:** K8S · Associate  
**Video:** `bc-bbg-k8sa-net.mp4` (silent preview, 30s, 1280x720)  
**Status:** Narrated — Noah AI tutor framing (T-LAB wave, 2026-10-20): Kokoro am_michael, in-process P920 render; audio track replaced, visuals unchanged.

## Concept

Pod networking: every pod gets a real IP, all pods talk without NAT, and the CNI plugin wires the flat network. No NAT inside the cluster — that simplicity is the whole design.

## Voiceover cues

- `[0:04–0:10]` Every pod gets an IP — real, routable
- `[0:10–0:16]` No NAT inside — pods talk directly
- `[0:16–0:22]` CNI plugin: the wiring — Calico, Cilium, Flannel
- `[0:22–0:26]` Services add the stable front — kube-proxy routes

## Full script

I'm Noah, your AI tutor. Every pod gets an IP , real, routable No NAT inside , pods talk directly CNI plugin: the wiring , Calico, Cilium, Flannel Services add the stable front , Now your turn.
