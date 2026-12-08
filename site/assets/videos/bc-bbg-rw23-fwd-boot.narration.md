# Boot Is Trust, Sequenced - Full Explainer Narration Script (Baseline Rework Wave 23)

**Course:** FIRMWARE, ARCHITECTURE & DEBUGGING - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw23-fwd-boot.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Before any operating system exists to defend itself, something must decide what code is allowed to become the operating system. That decision chain - firmware handing trust to bootloader, bootloader to kernel - is the boot, and an attacker who edits an early link owns every later one silently.

**[2 - Plain-English definition]** In plain English, the boot is a sequence of trust decisions executed by firmware: UEFI, the modern standardized firmware interface, or coreboot, the open alternative, initializes hardware in phases, verifies or measures what it loads, and hands control onward. Phase-tagging a real UEFI log - the program's laboratory - means naming which phase produced which line, because a symptom's phase is the first fact of any firmware diagnosis. The firmware update path is part of the surface: the mechanism that can legitimately replace the most trusted code in the machine deserves the audit this program teaches. Above the firmware, three kernels - Windows, Linux and the XNU kernel - are studied under one set of questions: where are the boundaries, what are the objects, how are address spaces separated? Below them all, the hypervisor may be running the whole show. The TPM from the debugging arc reappears here as the recorder: each stage's measurement extended into its registers, sealing the sequence as evidence.

**[3 - Where you already use it]** You already trust a sequenced handoff daily: a relay team's baton passes runner to runner, and a fumble in the first exchange loses a race the fastest anchor cannot recover.

**[4 - Honest trade-off]** The honest trade-off: deep boot visibility costs tooling, time, and vendor cooperation, and most machines boot fine without ever being examined. The program's position: the boot is where persistence hides precisely because it is examined least - that asymmetry is the curriculum.

**[5 - Sticky analogy]** Think of the boot as a chain of custody for the machine itself: every link signs for what it received, and the first unsigned handoff is where your investigation starts.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats the boot log as a primary source: read what the machine recorded, in order, before theorizing. That is Blue Ocean work, and hyperstition generated the honest way. Next, Noah and I close together: the debugger as an evidence room, the TPM as witness, and the life of a binary.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Who decides what may boot?
- `[0:08-0:12]` Phases hand trust onward
- `[0:12-0:16]` The first exchange loses races
- `[0:16-0:20]` Examined least, hides most
- `[0:20-0:23]` Chain of custody for machines
- `[0:23-0:26]` Next: evidence handling

## Full script (continuous)

Before any operating system exists to defend itself, something must decide what code is allowed to become the operating system. That decision chain - firmware handing trust to bootloader, bootloader to kernel - is the boot, and an attacker who edits an early link owns every later one silently. In plain English, the boot is a sequence of trust decisions executed by firmware: UEFI, the modern standardized firmware interface, or coreboot, the open alternative, initializes hardware in phases, verifies or measures what it loads, and hands control onward. Phase-tagging a real UEFI log - the program's laboratory - means naming which phase produced which line, because a symptom's phase is the first fact of any firmware diagnosis. The firmware update path is part of the surface: the mechanism that can legitimately replace the most trusted code in the machine deserves the audit this program teaches. Above the firmware, three kernels - Windows, Linux and the XNU kernel - are studied under one set of questions: where are the boundaries, what are the objects, how are address spaces separated? Below them all, the hypervisor may be running the whole show. The TPM from the debugging arc reappears here as the recorder: each stage's measurement extended into its registers, sealing the sequence as evidence. You already trust a sequenced handoff daily: a relay team's baton passes runner to runner, and a fumble in the first exchange loses a race the fastest anchor cannot recover. The honest trade-off: deep boot visibility costs tooling, time, and vendor cooperation, and most machines boot fine without ever being examined. The program's position: the boot is where persistence hides precisely because it is examined least - that asymmetry is the curriculum. Think of the boot as a chain of custody for the machine itself: every link signs for what it received, and the first unsigned handoff is where your investigation starts. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats the boot log as a primary source: read what the machine recorded, in order, before theorizing. That is Blue Ocean work, and hyperstition generated the honest way. Next, Noah and I close together: the debugger as an evidence room, the TPM as witness, and the life of a binary.
