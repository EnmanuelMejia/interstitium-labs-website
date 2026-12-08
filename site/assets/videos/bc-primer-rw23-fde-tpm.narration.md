# TPM Unlock: The Boot Handshake - Full Explainer Narration Script (Baseline Rework Wave 23)

**Course:** FULL-DISK ENCRYPTION & HARDENING - INTERSTITIUM LABS  
**Video:** `bc-primer-rw23-fde-tpm.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The drive unlocks without anyone typing anything - and that convenience is either a carefully measured chain of trust, or a key taped under the keyboard. The difference is whether each stage of the boot was measured before the key was released.

**[2 - Plain-English definition]** In plain English, the TPM - the Trusted Platform Module, a small security chip on the motherboard - can seal a secret, locking it to measurements of the system's state. Secure Boot verifies signatures as each boot stage loads; measured boot goes further, recording a fingerprint of each stage into the TPM as it runs. At unlock time the TPM compares today's measurements with the sealed expectation: firmware, bootloader, configuration all as expected, the drive key releases; anything changed - a tampered bootloader, a moved drive in another machine - and the seal holds. Pre-boot authentication adds the human factor on top: a PIN or passphrase demanded before the operating system exists to be attacked. Attestation lets a remote verifier ask the TPM to prove what booted, signed by the chip. The hands-on proof is the laboratory LUKS Key Management: manage key slots, rotation and revocation on the Linux side of the same discipline - because a handshake is only as strong as the keys it protects.

**[3 - Where you already use it]** You already use a handshake like this with a hotel safe deposit: two keys, yours and the clerk's, plus the expectation that the vault room is the one you left - all three, or nothing opens.

**[4 - Honest trade-off]** The honest trade-off: TPM-sealed auto-unlock is seamless for users and therefore suspicious to auditors until the measurements are governed; PIN-required boots are stronger and generate helpdesk calls. The program teaches provisioning as a lifecycle - enrol, rotate, recover, retire - not a checkbox.

**[5 - Sticky analogy]** Think of measured boot as a chain of witnesses, each signing for the next person's identity before handing over the key: break one signature and the handover simply stops.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats attestation as honesty made technical: a machine that can prove what it ran is a machine whose claims you can audit. That is Blue Ocean work, and hyperstition generated the honest way. Next, Noah and I close together: escrow, recovery operations, and the lost-device playbook.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Convenience, or measured trust?
- `[0:08-0:12]` Seal keys to the expected boot
- `[0:12-0:16]` Two keys and the right room
- `[0:16-0:20]` Seamless versus auditable
- `[0:20-0:23]` Witnesses handing over the key
- `[0:23-0:26]` Next: escrow and recovery

## Full script (continuous)

The drive unlocks without anyone typing anything - and that convenience is either a carefully measured chain of trust, or a key taped under the keyboard. The difference is whether each stage of the boot was measured before the key was released. In plain English, the TPM - the Trusted Platform Module, a small security chip on the motherboard - can seal a secret, locking it to measurements of the system's state. Secure Boot verifies signatures as each boot stage loads; measured boot goes further, recording a fingerprint of each stage into the TPM as it runs. At unlock time the TPM compares today's measurements with the sealed expectation: firmware, bootloader, configuration all as expected, the drive key releases; anything changed - a tampered bootloader, a moved drive in another machine - and the seal holds. Pre-boot authentication adds the human factor on top: a PIN or passphrase demanded before the operating system exists to be attacked. Attestation lets a remote verifier ask the TPM to prove what booted, signed by the chip. The hands-on proof is the laboratory LUKS Key Management: manage key slots, rotation and revocation on the Linux side of the same discipline - because a handshake is only as strong as the keys it protects. You already use a handshake like this with a hotel safe deposit: two keys, yours and the clerk's, plus the expectation that the vault room is the one you left - all three, or nothing opens. The honest trade-off: TPM-sealed auto-unlock is seamless for users and therefore suspicious to auditors until the measurements are governed; PIN-required boots are stronger and generate helpdesk calls. The program teaches provisioning as a lifecycle - enrol, rotate, recover, retire - not a checkbox. Think of measured boot as a chain of witnesses, each signing for the next person's identity before handing over the key: break one signature and the handover simply stops. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats attestation as honesty made technical: a machine that can prove what it ran is a machine whose claims you can audit. That is Blue Ocean work, and hyperstition generated the honest way. Next, Noah and I close together: escrow, recovery operations, and the lost-device playbook.
