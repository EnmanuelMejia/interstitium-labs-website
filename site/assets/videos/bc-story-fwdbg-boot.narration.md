# Boot Is Trust, Sequenced — Narration Script

**Course:** ARCHITECTURE, FIRMWARE & DEBUGGING  
**Video:** `bc-story-fwdbg-boot.mp4` (silent preview, 30s, 1280x720)  
**Status:** Preview — narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Audio will be generated and burned in when TTS is restored.

## Concept

The boot as a sequence of trust decisions: UEFI and coreboot firmware, and the hypervisor that may sit below the operating system, form a chain in which every stage vouches for the next - so a compromise at the bottom invalidates every claim made above it. The TPM closes the argument as an honest witness: extension, sealing and attestation give the chain a memory that software alone cannot forge, which is why firmware literacy is treated as security literacy in this curriculum.

## Voiceover cues

- `[0:04–0:10]` Reset: first instruction
- `[0:10–0:16]` Firmware: measured first
- `[0:16–0:22]` Handover: explicit, logged
- `[0:22–0:26]` TPM: the honest witness

## Full script

Welcome to Interstitium Labs. Reset: first instruction Firmware: measured first Handover: explicit, logged TPM: the honest witness This is a captioned preview; full voiceover ships with the next render pass.
