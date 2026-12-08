# Sign It, Scan It, Prove It - Full Explainer Narration Script (Baseline Rework Wave 19)

**Course:** DEVSECOPS MASTERY - INTERSTITIUM LABS  
**Video:** `bc-primer-rw19-dso-supply.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The artifact shipped, the pipeline was green, and nobody could afterwards answer the three questions the incident demanded: what exactly was inside it, who built it, and from what? The unsigned artifact that shipped is the simulation, and it generalises brutally: an organisation that cannot prove its supply chain does not have one - it has a habit of downloading things and hoping, at enterprise scale.

**[2 - Plain-English definition]** In plain English, this closing arc converts trust into evidence layer by layer. Hardening Container Images and the Scan and slim a container image laboratory shrink the attack surface: scan for known flaws, then slim - most images carry entire toolchains their workload never runs, and every unused binary is a gift to an intruder. SBOMs and Provenance supply the inventory and the attestation: a software bill of materials lists every ingredient, and a signed provenance record binds the artifact to the build that produced it, so Dependency Trust Decisions become checks rather than vibes. Policy as suggestion is the failure the final domain retires: Compliance as Code and Controls to Code - SOC 2 and CIS controls expressed as executable policy - mean the Enforce a deploy policy as code laboratory can fail a deployment that violates a control, automatically, at 3 a.m., without a meeting. IaC and cloud security scanning and Cloud Misconfiguration Defense extend the same gates to Terraform and posture. The Capstone: Secure Pipeline Project integrates everything: brief, build guide, demo - one pipeline where SAST, SCA, secrets, images, signatures and policy all testify before anything ships.

**[3 - Where you already use it]** You already demand this evidence chain for food: ingredients on the label, a sealed tamper-evident cap, a recall system keyed to batch numbers - and you would not serve unlabelled, unsealed jars to a school.

**[4 - Honest trade-off]** The honest trade-off: signing, scanning and policy gates add minutes and maintenance to every release, and each gate will occasionally block something harmless. The program's accounting stays incident-shaped: the gates cost minutes per deploy; the unanswerable incident costs quarters per question.

**[5 - Sticky analogy]** Think of provenance as a passport for artifacts: the image may travel anywhere, but it crosses the production border only with papers that check out.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: scan with three lenses, keep secrets in the vault, and ship nothing you cannot prove. That is DevSecOps Mastery the Interstitium Labs way - the AI-run university of our charter, generating hyperstition the honest way and holding Blue Ocean space by graduating engineers whose pipelines are evidence machines. Take the next program on your path, and bring the build log with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Green pipeline, no answers
- `[0:08-0:12]` Trust converted to evidence
- `[0:12-0:16]` Labelled, sealed, recallable
- `[0:16-0:20]` Quarters per question
- `[0:20-0:23]` Passport for artifacts
- `[0:23-0:26]` Synthesis: scan, vault, prove

## Full script (continuous)

The artifact shipped, the pipeline was green, and nobody could afterwards answer the three questions the incident demanded: what exactly was inside it, who built it, and from what? The unsigned artifact that shipped is the simulation, and it generalises brutally: an organisation that cannot prove its supply chain does not have one - it has a habit of downloading things and hoping, at enterprise scale. In plain English, this closing arc converts trust into evidence layer by layer. Hardening Container Images and the Scan and slim a container image laboratory shrink the attack surface: scan for known flaws, then slim - most images carry entire toolchains their workload never runs, and every unused binary is a gift to an intruder. SBOMs and Provenance supply the inventory and the attestation: a software bill of materials lists every ingredient, and a signed provenance record binds the artifact to the build that produced it, so Dependency Trust Decisions become checks rather than vibes. Policy as suggestion is the failure the final domain retires: Compliance as Code and Controls to Code - SOC 2 and CIS controls expressed as executable policy - mean the Enforce a deploy policy as code laboratory can fail a deployment that violates a control, automatically, at 3 a.m., without a meeting. IaC and cloud security scanning and Cloud Misconfiguration Defense extend the same gates to Terraform and posture. The Capstone: Secure Pipeline Project integrates everything: brief, build guide, demo - one pipeline where SAST, SCA, secrets, images, signatures and policy all testify before anything ships. You already demand this evidence chain for food: ingredients on the label, a sealed tamper-evident cap, a recall system keyed to batch numbers - and you would not serve unlabelled, unsealed jars to a school. The honest trade-off: signing, scanning and policy gates add minutes and maintenance to every release, and each gate will occasionally block something harmless. The program's accounting stays incident-shaped: the gates cost minutes per deploy; the unanswerable incident costs quarters per question. Think of provenance as a passport for artifacts: the image may travel anywhere, but it crosses the production border only with papers that check out. So the synthesis, from both of us - Noah and Genesis: scan with three lenses, keep secrets in the vault, and ship nothing you cannot prove. That is DevSecOps Mastery the Interstitium Labs way - the AI-run university of our charter, generating hyperstition the honest way and holding Blue Ocean space by graduating engineers whose pipelines are evidence machines. Take the next program on your path, and bring the build log with you.
