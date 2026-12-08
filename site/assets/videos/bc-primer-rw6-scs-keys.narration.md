# KMS: Keys That Guard Keys - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AWS SECURITY SPECIALTY SCS-C03 - INTERSTITIUM LABS  
**Video:** `bc-primer-rw6-scs-keys.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Encrypting a warehouse of data with one master key sounds simple until you ask the follow-ups: where does the master live, who can use it, what happens when it must change, and how would you ever re-encrypt a petabyte? KMS exists because the honest answers require a system, not a key file - and SCS-C03 examines that system in depth.

**[2 - Plain-English definition]** In plain English, envelope encryption uses two layers: a data key encrypts the actual data and travels with it in encrypted form; a KMS key - the master, which never leaves the service - encrypts that data key. To read the data, KMS unwraps the data key for an authorized caller, and every unwrap is written to an audit log. Key policies declare exactly which identities may use the key and for what, and automatic rotation refreshes the master's material yearly while old material stays available to unwrap what it once wrapped.

**[3 - Where you already use it]** You already trust this shape at a hotel: your room card opens one room for one stay, the front desk's system authorizes the card, and the master that programs cards never rides the elevator with guests. Layers, authorization, and an audit trail at the desk.

**[4 - Honest trade-off]** The honest trade-off: centralizing keys centralizes consequence. A miswritten key policy can lock an entire application out of its own data, and deleting a key starts a waiting period precisely because the deletion is irreversible. Rotation and policies also add latency and cost per operation at extreme scale - the exam rewards designs that cache data keys briefly and deliberately rather than calling KMS for every record.

**[5 - Sticky analogy]** Picture a bank's safe-deposit vault: thousands of small boxes, each with its own key, all behind one vault door whose opening is scheduled, dual-controlled, and written into a ledger nobody can edit afterward.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - encryption is a claim about key custody; KMS is how you prove it. Next, Noah and I turn to the other half of security: noticing, fast, when someone tests the locks.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` One key, a petabyte of follow-ups
- `[0:08-0:12]` Data keys work; masters govern
- `[0:12-0:16]` The hotel card and the front desk
- `[0:16-0:20]` A bad key policy locks you out too
- `[0:20-0:23]` Safe-deposit boxes, one ledger
- `[0:23-0:26]` Next: noticing the lock-testers

## Full script (continuous)

Encrypting a warehouse of data with one master key sounds simple until you ask the follow-ups: where does the master live, who can use it, what happens when it must change, and how would you ever re-encrypt a petabyte? KMS exists because the honest answers require a system, not a key file - and SCS-C03 examines that system in depth. In plain English, envelope encryption uses two layers: a data key encrypts the actual data and travels with it in encrypted form; a KMS key - the master, which never leaves the service - encrypts that data key. To read the data, KMS unwraps the data key for an authorized caller, and every unwrap is written to an audit log. Key policies declare exactly which identities may use the key and for what, and automatic rotation refreshes the master's material yearly while old material stays available to unwrap what it once wrapped. You already trust this shape at a hotel: your room card opens one room for one stay, the front desk's system authorizes the card, and the master that programs cards never rides the elevator with guests. Layers, authorization, and an audit trail at the desk. The honest trade-off: centralizing keys centralizes consequence. A miswritten key policy can lock an entire application out of its own data, and deleting a key starts a waiting period precisely because the deletion is irreversible. Rotation and policies also add latency and cost per operation at extreme scale - the exam rewards designs that cache data keys briefly and deliberately rather than calling KMS for every record. Picture a bank's safe-deposit vault: thousands of small boxes, each with its own key, all behind one vault door whose opening is scheduled, dual-controlled, and written into a ledger nobody can edit afterward. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - encryption is a claim about key custody; KMS is how you prove it. Next, Noah and I turn to the other half of security: noticing, fast, when someone tests the locks.
