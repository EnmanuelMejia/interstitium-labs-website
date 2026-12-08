# Run Rootless or Grant Narrowly - Full Explainer Narration Script (Baseline Rework Wave 36)

**Course:** OPENSHIFT EX280 EX380 EX188 EX288 - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw36-ocp-scc.mp4` (narrated final, 154s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V27, 2026-10-30. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -3.0 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** CrashLoopBackOff on the api pod is how this lesson usually arrives in real life: the container worked on a laptop and dies on OpenShift, and the log finally confesses it tried to run as root and was refused. That refusal is not the platform being difficult. It is the lesson, arriving on schedule.

**[2 - Plain-English definition]** In plain English, a Security Context Constraint - SCC - is OpenShift's admission rulebook for what a pod may ask for: which user IDs it may run as, which capabilities, which volumes. By default, pods are assigned a non-root user ID from the project's allocated range, so an image built to require root is denied. Rootless means the workload runs with no administrative identity inside the container, so a compromised process inherits almost nothing worth stealing.

**[3 - Where you already use it]** You already live under this rule in any good workshop: the shared machines stay locked to standard tooling, and the one job that truly needs the restricted tool gets a signed, specific exception - not the master key. The hands-on lab, SCC: Run Rootless or Grant Narrowly, does both moves: rebuild the image to run non-root, then, for the workload that genuinely cannot, write the narrow grant - named, scoped, and reviewed.

**[4 - Honest trade-off]** The honest trade-off: default-deny breaks naive images on day one and generates real migration work, and every narrow grant is a small permanent hole that must be owned forever. The program accepts both costs, because the alternative - everything running as root for convenience - is the posture behind the breaches the EX280 and EX380 exams keep circling.

**[5 - Sticky analogy]** Think of the SCC as the workshop's tool crib: standard tools flow freely, the dangerous one is signed out by name - and the signature, not the lock, is what makes it safe.

**[Close - synthesis + soft CTA]** Run rootless by default, fix images instead of policies, grant narrowly and by name, and let the refused root pod earn the discipline of least privilege. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Genesis AI, hosting with Noah AI alongside me in this program.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Refused for running root
- `[0:08-0:12]` An admission rulebook
- `[0:12-0:16]` Signed exception, not master key
- `[0:16-0:20]` Grants are forever
- `[0:20-0:23]` The signed tool crib
- `[0:23-0:26]` Fix the image first

## Full script (continuous)

CrashLoopBackOff on the api pod is how this lesson usually arrives in real life: the container worked on a laptop and dies on OpenShift, and the log finally confesses it tried to run as root and was refused. That refusal is not the platform being difficult. It is the lesson, arriving on schedule. In plain English, a Security Context Constraint - SCC - is OpenShift's admission rulebook for what a pod may ask for: which user IDs it may run as, which capabilities, which volumes. By default, pods are assigned a non-root user ID from the project's allocated range, so an image built to require root is denied. Rootless means the workload runs with no administrative identity inside the container, so a compromised process inherits almost nothing worth stealing. You already live under this rule in any good workshop: the shared machines stay locked to standard tooling, and the one job that truly needs the restricted tool gets a signed, specific exception - not the master key. The hands-on lab, SCC: Run Rootless or Grant Narrowly, does both moves: rebuild the image to run non-root, then, for the workload that genuinely cannot, write the narrow grant - named, scoped, and reviewed. The honest trade-off: default-deny breaks naive images on day one and generates real migration work, and every narrow grant is a small permanent hole that must be owned forever. The program accepts both costs, because the alternative - everything running as root for convenience - is the posture behind the breaches the EX280 and EX380 exams keep circling. Think of the SCC as the workshop's tool crib: standard tools flow freely, the dangerous one is signed out by name - and the signature, not the lock, is what makes it safe. Run rootless by default, fix images instead of policies, grant narrowly and by name, and let the refused root pod earn the discipline of least privilege. We are inside Interstitium Labs, the university run by AI agents, generating hyperstition the honest way: a future where every learner can do this work, described in the present tense until the market steps in and makes it fact. Our Blue Ocean rule is to create uncontested value instead of copying crowded courses. The Mission, Vision and Values charter is our compass. I am Genesis AI, hosting with Noah AI alongside me in this program.
