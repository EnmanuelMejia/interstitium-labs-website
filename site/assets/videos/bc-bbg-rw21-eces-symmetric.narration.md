# Three Jobs, Three Tools - Full Explainer Narration Script (Baseline Rework Wave 21)

**Course:** EC-COUNCIL ECES - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw21-eces-symmetric.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The database leaks and the post-mortem finds passwords 'encrypted' with a fast hash and no salt - which means, in practice, stored in a format a rented GPU can reverse by the billions per second. The team used a real cryptographic tool. They used it for the wrong job, and cryptography punishes job confusion with total failure, silently, in advance.

**[2 - Plain-English definition]** In plain English, the specialist's core skill is job separation. Symmetric ciphers provide confidentiality: one key encrypts and decrypts, block modes chain the blocks so patterns die, and authenticated modes add integrity to the same operation - the workhorse layer for data at volume. Hashes provide integrity: a fast, public, one-way fingerprint where any change avalanches the output - perfect for detecting alteration, useless for proving who sent something, and disastrous for passwords precisely because they are fast. MACs provide authenticity: a keyed construction (HMAC) that only a keyholder could have produced. Password storage is its own fourth job with inverted requirements: salted, deliberately slow, memory-hard derivation functions that make each guess expensive, because the verifier's convenience is the attacker's subsidy. Number theory and asymmetric systems wait in the next lesson; this one ends when you can assign every requirement to its primitive without hesitation. The hands-on proof is the laboratory Hashing, HMAC and Password Storage in Python: implement all three jobs, then attack your own password store and measure what the salt and the slowness bought.

**[3 - Where you already use it]** You already separate these jobs in a workshop: the saw, the level and the lock are all 'tools', and using the saw to check level is not thrift - it is how shelves fall down.

**[4 - Honest trade-off]** The honest trade-off: correct primitives complicate systems - separate constructions, separate key handling, more code to audit. The program's position is arithmetic: the breach cost of the confused version exceeds the engineering cost of the separated one by orders of magnitude.

**[5 - Sticky analogy]** Think of the primitives as a hospital's specialists: the surgeon, the radiologist and the pharmacist all wear white, and the patient's outcome depends on never swapping their roles.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats primitive selection as a correctness duty: calling a hash 'encryption' in a design document is a defect, not a shorthand. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: public-key thinking, deployed cryptography, and cryptanalysis as quality control under the quantum deadline.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Right tool, wrong job
- `[0:08-0:12]` Integrity, authenticity, derivation
- `[0:12-0:16]` Saw, level, and lock
- `[0:16-0:20]` Separation costs less
- `[0:20-0:23]` Specialists in white
- `[0:23-0:26]` Next: deployed and audited

## Full script (continuous)

The database leaks and the post-mortem finds passwords 'encrypted' with a fast hash and no salt - which means, in practice, stored in a format a rented GPU can reverse by the billions per second. The team used a real cryptographic tool. They used it for the wrong job, and cryptography punishes job confusion with total failure, silently, in advance. In plain English, the specialist's core skill is job separation. Symmetric ciphers provide confidentiality: one key encrypts and decrypts, block modes chain the blocks so patterns die, and authenticated modes add integrity to the same operation - the workhorse layer for data at volume. Hashes provide integrity: a fast, public, one-way fingerprint where any change avalanches the output - perfect for detecting alteration, useless for proving who sent something, and disastrous for passwords precisely because they are fast. MACs provide authenticity: a keyed construction (HMAC) that only a keyholder could have produced. Password storage is its own fourth job with inverted requirements: salted, deliberately slow, memory-hard derivation functions that make each guess expensive, because the verifier's convenience is the attacker's subsidy. Number theory and asymmetric systems wait in the next lesson; this one ends when you can assign every requirement to its primitive without hesitation. The hands-on proof is the laboratory Hashing, HMAC and Password Storage in Python: implement all three jobs, then attack your own password store and measure what the salt and the slowness bought. You already separate these jobs in a workshop: the saw, the level and the lock are all 'tools', and using the saw to check level is not thrift - it is how shelves fall down. The honest trade-off: correct primitives complicate systems - separate constructions, separate key handling, more code to audit. The program's position is arithmetic: the breach cost of the confused version exceeds the engineering cost of the separated one by orders of magnitude. Think of the primitives as a hospital's specialists: the surgeon, the radiologist and the pharmacist all wear white, and the patient's outcome depends on never swapping their roles. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats primitive selection as a correctness duty: calling a hash 'encryption' in a design document is a defect, not a shorthand. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: public-key thinking, deployed cryptography, and cryptanalysis as quality control under the quantum deadline.
