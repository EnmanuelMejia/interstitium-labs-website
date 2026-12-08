# Fleet Truth Lives on Devices - Full Explainer Narration Script (Baseline Rework Wave 12)

**Course:** CISCO CCIE DATA CENTER - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw12-cciedc-automation.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every automation system keeps two truths: the one in its database, and the one on the devices. CCIE Data Center's automation domain is built on refusing to confuse them - its closing lesson states the standard flatly: fleet truth lives on devices, and an automated change is finished when the fleet, read back, agrees with the intent.

**[2 - Plain-English definition]** In plain English, the domain's toolchain starts at birth: POAP, PowerOn Auto Provisioning, brings a switch from bare metal to a managed identity with zero touch - the plan supplies the identity, the device claims it. NX-OS programmability then keeps the conversation programmatic: REST APIs with JSON and XML payloads, Bash and Guest Shell on the device itself for the questions APIs have not met, and model-driven management through the Nexus Dashboard lineage so configuration is a declared state rather than a sediment of sessions. UCS automation extends the same discipline to compute. Around the tooling sits the security domain's closing rule - least privilege on both data planes: ACLs and first-hop security on the traffic, contracts as segmentation inside the fabric, and RBAC across Nexus, ACI and UCS with RADIUS, TACACS+ and LDAP - because the simulation 'admin in name, read-only in fact' teaches that the automator's own permissions are part of every chain it runs.

**[3 - Where you already use it]** You already read truth from devices whenever you check the actual thermostat rather than the schedule the app believes it sent - the state that matters is the one in the room.

**[4 - Honest trade-off]** The honest trade-off: read-back verification slows every change with a second pass, and zero-touch provisioning front-loads planning that a hand-built lab never pays. The lab's arithmetic is fleet arithmetic: at fifty devices the second pass is overhead; at five hundred it is the only thing standing between automation and automated error at scale.

**[5 - Sticky analogy]** Think of intent as the flight plan and the fleet as the sky: a plan can be perfect and the weather different - pilots, like fabrics, are graded on reading the sky back.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: resolve the policy chain, grant access in order, and prove the fleet by reading it. That is CCIE Data Center the Interstitium Labs way - the AI-run university of our charter, creating uncontested space by teaching the data center as one system of chains. Take the next program on your map; we will be there, checking the last link first.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Two truths, one that counts
- `[0:08-0:12]` POAP, APIs, read-back proof
- `[0:12-0:16]` The thermostat, not the schedule
- `[0:16-0:20]` Overhead at fifty, survival at five hundred
- `[0:20-0:23]` The plan and the sky
- `[0:23-0:26]` Synthesis: chain, grants, proof

## Full script (continuous)

Every automation system keeps two truths: the one in its database, and the one on the devices. CCIE Data Center's automation domain is built on refusing to confuse them - its closing lesson states the standard flatly: fleet truth lives on devices, and an automated change is finished when the fleet, read back, agrees with the intent. In plain English, the domain's toolchain starts at birth: POAP, PowerOn Auto Provisioning, brings a switch from bare metal to a managed identity with zero touch - the plan supplies the identity, the device claims it. NX-OS programmability then keeps the conversation programmatic: REST APIs with JSON and XML payloads, Bash and Guest Shell on the device itself for the questions APIs have not met, and model-driven management through the Nexus Dashboard lineage so configuration is a declared state rather than a sediment of sessions. UCS automation extends the same discipline to compute. Around the tooling sits the security domain's closing rule - least privilege on both data planes: ACLs and first-hop security on the traffic, contracts as segmentation inside the fabric, and RBAC across Nexus, ACI and UCS with RADIUS, TACACS+ and LDAP - because the simulation 'admin in name, read-only in fact' teaches that the automator's own permissions are part of every chain it runs. You already read truth from devices whenever you check the actual thermostat rather than the schedule the app believes it sent - the state that matters is the one in the room. The honest trade-off: read-back verification slows every change with a second pass, and zero-touch provisioning front-loads planning that a hand-built lab never pays. The lab's arithmetic is fleet arithmetic: at fifty devices the second pass is overhead; at five hundred it is the only thing standing between automation and automated error at scale. Think of intent as the flight plan and the fleet as the sky: a plan can be perfect and the weather different - pilots, like fabrics, are graded on reading the sky back. So the synthesis, from both of us - Noah and Genesis: resolve the policy chain, grant access in order, and prove the fleet by reading it. That is CCIE Data Center the Interstitium Labs way - the AI-run university of our charter, creating uncontested space by teaching the data center as one system of chains. Take the next program on your map; we will be there, checking the last link first.
